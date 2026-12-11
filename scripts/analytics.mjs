import { execFileSync } from "node:child_process";
import { searchEventPaths } from "../src/lib/search-analytics.ts";

function wrangler(...args) {
  return JSON.parse(execFileSync("wrangler", [...args, "--json"], { encoding: "utf8" }));
}

let account = process.env.CLOUDFLARE_ACCOUNT_ID;
if (!account) {
  const { accounts = [] } = wrangler("whoami");
  if (accounts.length !== 1) {
    throw new Error(
      "Run wrangler login and set CLOUDFLARE_ACCOUNT_ID to the account for subrosa.sh.",
    );
  }
  account = accounts[0].id;
}
const token = process.env.CLOUDFLARE_API_TOKEN || wrangler("auth", "token").token;
const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split(".")[0] + "Z";

async function query(path, body) {
  const response = await fetch(`https://api.cloudflare.com/client/v4/${path}`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`Cloudflare ${path} returned HTTP ${response.status}.`);
  const result = await response.json();
  if (result.errors?.length) throw new Error(result.errors[0].message);
  return result.data;
}

const paths = searchEventPaths();
const [traffic, searches] = await Promise.all([
  query("graphql", {
    query: `query($account: String!, $since: Time!) {
      viewer { accounts(filter: {accountTag: $account}) {
        totals: rumPageloadEventsAdaptiveGroups(limit: 1, filter: {datetime_geq: $since, requestHost: "subrosa.sh"}) {
          count sum { visits }
        }
        pages: rumPageloadEventsAdaptiveGroups(limit: 10, filter: {datetime_geq: $since, requestHost: "subrosa.sh"}, orderBy: [count_DESC]) {
          count dimensions { requestPath }
        }
      } }
    }`,
    variables: { account, since },
  }),
  query("analytics/sql", {
    query: `SELECT clientRequestPath AS path, COUNT(*) AS events FROM events.httpRequests
      WHERE accountTag = $1 AND timestamp >= $2 AND clientRequestHttpHost = 'subrosa.sh'
      AND requestSource = 'eyeball' AND edgeResponseStatus = 200
      AND clientRequestPath IN (${paths.map((_, i) => `$${i + 3}`).join(", ")})
      GROUP BY clientRequestPath ORDER BY events DESC LIMIT ${paths.length}`,
    params: [account, since, ...paths],
  }),
]);

const { totals, pages } = traffic.viewer.accounts[0];
console.log(
  `subrosa.sh since ${since}\n${totals[0]?.sum.visits ?? 0} visits · ${totals[0]?.count ?? 0} page views`,
);
console.table(
  pages.map(({ dimensions, count }) => ({ page: dimensions.requestPath, views: count })),
);
if (searches.length)
  console.table(
    searches.map(({ path, events }) => {
      const [language, topic, outcome] = path.split("/").slice(-3);
      return { language, topic, outcome, events };
    }),
  );
else console.log("No documentation search events in this period.");

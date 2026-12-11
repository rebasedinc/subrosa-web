import { createFileRoute, Link } from "@tanstack/react-router";
import { TextPage } from "@/components/site/page";
import { pageHead } from "@/lib/metadata";
import { legal } from "@/lib/site";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageHead({
      path: "/privacy",
      title: "Privacy Policy",
      description:
        "How Rebased measures website visits and documentation searches, and how the sr command-line tool handles your data.",
      index: false,
    }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <TextPage title="Privacy Policy" updated="December 11, 2026">
      <p>
        This policy explains what information Rebased, Inc. (“Rebased”, “we”) collects when you
        visit subrosa.sh or use the <code>sr</code> command-line tool, and what we do with it. In
        short: the website has no accounts, cookies, or ads, and <code>sr</code> sends us no
        telemetry.
      </p>

      <h2>The website</h2>
      <p>
        Cloudflare hosts subrosa.sh and provides the website analytics described below. The site
        serves its own fonts.
      </p>
      <h3>Server logs</h3>
      <p>
        To deliver pages and protect the site from abuse, Cloudflare processes the technical details
        of each request: your IP address, the page you asked for, the time, your browser’s user
        agent, and the page that linked you. Cloudflare handles this information under the{" "}
        <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare Privacy Policy</a>.
      </p>
      <h3>Analytics</h3>
      <p>
        We use Cloudflare Web Analytics to count visits and measure how fast pages load. It does not
        use cookies or local storage and does not fingerprint visitors or follow them across other
        websites. We see only totals, such as page views, referring websites, countries, and browser
        types.
      </p>
      <p>
        Documentation search runs in your browser. To improve the docs, we count searches that
        return matches, searches with no matches, and result selections. Your browser sends
        Cloudflare the site language and a topic from a fixed list, such as installation or caching.
        Unrecognized topics are grouped under “other.” The words you type stay on your device. We
        attach no visitor identifier to these counts.
      </p>
      <h3>Your browser</h3>
      <p>
        The site keeps a few technical values in your browser’s session storage, such as your scroll
        position, so that pages behave as you expect. They stay on your device, and your browser
        deletes them when you close the tab.
      </p>

      <h2>Downloads</h2>
      <p>
        The installers and release archives are hosted on GitHub. When you download them, including
        through an install command, GitHub receives the request under the{" "}
        <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement">
          GitHub General Privacy Statement
        </a>
        . GitHub shows us download counts, not who downloaded.
      </p>

      <h2>The sr command-line tool</h2>
      <p>
        <code>sr</code> sends no telemetry, usage data, or crash reports to Rebased. It uses the
        network only to reach sources that your project or configuration names: the Rust
        distribution server (static.rust-lang.org by default), package registries such as crates.io,
        git repositories, a remote store you set up, and GitHub when you install or update{" "}
        <code>sr</code>. Each of those services receives your IP address and the request under its
        own privacy policy.
      </p>
      <p>
        <code>sr report</code> writes a problem report on your machine. Nothing leaves your machine
        until you open the link it prints, which fills in a GitHub form that you can read before you
        submit it.
      </p>

      <h2>When you contact us</h2>
      <p>
        If you email us or open an issue, we receive what you send, such as your name, email
        address, and message. We use it only to reply and to fix the problem, and we keep it while
        we need it for that. Anyone who can see the repository can read the issues you open on
        GitHub.
      </p>

      <h2>What we don’t do</h2>
      <p>
        We don’t sell or rent personal information, show ads, or share information with advertisers
        or data brokers. We disclose information only when the law requires it.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask what personal information we hold about you, or ask us to correct or delete it,
        by emailing <a href={`mailto:${legal.email}`}>{legal.email}</a>. If the law where you live
        gives you more rights, such as the GDPR in the EU and UK or the CCPA in California, we will
        honor them. Cloudflare and GitHub may process information in the United States and other
        countries.
      </p>
      <p>
        subrosa.sh is not directed at children under 13, and we don’t knowingly collect their
        information.
      </p>

      <h2>Changes</h2>
      <p>When our practices change, we update this page and the date at the top.</p>

      <h2>Contact</h2>
      <p>
        Rebased, Inc. · <a href={`mailto:${legal.email}`}>{legal.email}</a> · See also{" "}
        <Link to="/contact">Contact</Link>.
      </p>
    </TextPage>
  );
}

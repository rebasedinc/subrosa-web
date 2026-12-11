# subrosa-web

The homepage and documentation for the subrosa Rust project at `subrosa.sh`. The site uses TanStack Start, Fumadocs MDX, and Tailwind CSS. [Project repository](https://github.com/rebasedinc/subrosa) · [Subrosa Action](https://github.com/rebasedinc/subrosa-action) · [GitHub Marketplace](https://github.com/marketplace/actions/subrosa-action)

Use the Node version in `.node-version` and the Bun version in `package.json`.

```sh
bun install --frozen-lockfile
bun run dev
```

## Edit the documentation

Write website introductions, workflow guides, and benchmark explanations in `content/docs/`. Give each page a title and a description. For example, `(docs)/install.mdx` serves `/docs/install`, and `guides/ci.mdx` serves `/docs/guides/ci`.
Edit portable guides in the product repository under `docs/guides/`. The [route map](src/lib/release-guides.ts) connects them to the site. The release executable generates command, diagnostic, configuration, environment, and manifest reference pages.
The [workflow index](content/docs/guides/index.mdx) links to verified source builds for features added after the signed release.
Use folder `meta.json` files for the Fumadocs tree and [the documentation sidebar](src/components/site/docs-sidebar.tsx) for its task groups.

Readers start at `/docs`. Coding agents start at `/llms.txt`. Every English article has a `/docs-text/<path>.md` copy. The full English corpus is available at `/llms-full.txt`.
When an MDX component carries facts or executable examples, give it a Markdown representation in [the article renderer](src/lib/markdown-pages.ts). Read the rendered text after building.

`bun run check` runs lint, formatting, and TypeScript checks. `bun run build` prerenders the site into `dist/client/`. Run `bun run check:links` after the build to check internal links and anchors. Serve that directory locally with `bun run preview`.

The shared navbar and footer live in `src/components/site/chrome.tsx`. Route metadata uses `src/lib/metadata.ts`, with dark and light share images in `public/social/`. The dark card is the default link preview.

For Cloudflare Pages, use the project name `subrosa-web`, build command `bun run build`, output directory `dist/client`, and custom domain `subrosa.sh`. Set `BUN_VERSION` to the version in `package.json`.

## Site styles

The shared styles and locally hosted fonts are configured in [site.css](src/styles/site.css).
Fumadocs styles the documentation and highlights code examples at build time.

## Simplified Chinese publishing

English MDX in `content/docs/` is the source. The initial Chinese pages in `content/docs-zh/` have corresponding English source hashes in `content/translation-manifest.json`. The translator refreshes changed editorial pages, including new guides and benchmark reports. Generated command and diagnostic reference pages are available in English through labeled links and command search.

`bun run translations:sync --plan` lists pages needing translation. With `OPENAI_API_KEY` in the environment, `bun run translations:sync` translates prose, preserves code and links, and keeps English heading anchors. `OPENAI_TRANSLATION_MODEL` can override the default. If a page update fails, its previous Chinese copy stays available with a link to the current English page. Benchmark charts and tables read the same data in both languages.

For automatic publishing:

1. Push this repository to GitHub with `main` as the source branch. Add the translation API credential as the GitHub Actions secret `OPENAI_API_KEY`.
2. The [Publish site workflow](.github/workflows/publish.yml) runs on `main` pushes and retries deferred translations daily. It merges `main` into the automated `publish` branch, syncs translations, and builds and advances the branch only when the production tree has changed.
3. In the Git-connected Cloudflare Pages project, set the production branch to `publish` after the first run creates it. Keep `bun run build` and `dist/client` as the build command and output directory. If the repository requires a separate credential to advance the publication branch, set `PAGES_PUBLISH_TOKEN` to a repository-scoped token with contents write access.

Open `/zh/docs` to preview Simplified Chinese. The localized search asset is `/zh/search-index.json`.

## Analytics

Open [Cloudflare Web Analytics](https://dash.cloudflare.com/?to=/:account/web-analytics) and choose `subrosa.sh` for visits, page views, top pages, referrers, and load times. Cloudflare adds the beacon at the edge.

Documentation search records a lookup when results stay on screen for 800 ms, or when a reader selects a result or dismisses a completed search sooner. The browser sends a `HEAD` request to a static file using a path such as `/api/search-event/zh/install/empty`. The language, topic, and outcome come from fixed lists. Free-text queries stay in the browser. Cloudflare counts these requests in its existing HTTP traffic analytics. Counts can be estimated when Cloudflare samples traffic.

Run `bun run analytics` after signing in with Wrangler for a seven-day report of visits, top pages, searches by topic, empty results, and selections. Add the `results` and `empty` counts to get total searches. A `selected` event counts a result choice. With an API token, set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in your shell. The token needs Account Analytics Read for the site's account.

## Product releases

The publish workflow reads the public GitHub release without credentials. Both install pages stay pending until GitHub serves a stable release with six archives, their checksums and signatures, and both installers. The commands select that release and its exact commit. Each installer verifies its archive.

The release sync validates the public tag, commit, and 21 distribution assets. For v0.1 it uses the reviewed benchmark report when its release tag and measured commit both match.
The report includes all 91 completed timing pairs and separately identifies earlier compatibility studies. Both languages link the [raw release measurements](public/benchmark-evidence/v0.1/measurements.jsonl.gz).

The benchmark overview writes its numbers from the report in English and Chinese ([`summary.tsx`](src/components/benchmarks/summary.tsx)). It reads the planned workflows and the completed ones from `public/benchmark-evidence/<version>/coverage.json`, where the version is the one that the report names. For a new release, add its evidence directory with `coverage.json`, `measurements.jsonl.gz`, and `archives.json`. The overview needs no hand edit of its numbers.

The guide sync uses the release tag for public links. The executable is frozen at the release commit, so guides and benchmark reports are often written after it. After you check that later documentation against the released binary, tag its commit `<release tag>-docs`, such as `subrosa-v0.2.0-docs`, and push the tag. The release sync then reads the guides and the benchmark reports from that commit. It refuses a docs tag that does not contain the release commit. Without a docs tag, it reads them from the release commit.

A guide with a matching `reviewedFor` revision retains its reviewed text when the publisher reads the frozen product tree. Set this field only after checking the revised guide against that binary. The publisher reads the next release’s guide when the revision changes. v0.1 uses these fields because it has no docs tag.
The release workflow still fetches product sources and verifies installers by their immutable revision.

The [benchmark campaign](content/benchmark-campaign.json) keeps historical multi-tool measurements.
The [Bun migration records](content/bun-workspace.json) describe a separate pre-release study. The v0.1 run includes no timed Bevy CI job.

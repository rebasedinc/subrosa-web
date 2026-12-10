# subrosa-web

The homepage and documentation for the subrosa Rust project at `subrosa.sh`. The site uses TanStack Start, Fumadocs MDX, and Tailwind CSS. [Project repository](https://github.com/rebasedinc/subrosa)

Use the Node version in `.node-version` and the Bun version in `package.json`.

```sh
bun install --frozen-lockfile
bun run dev
```

Edit the homepage in `src/routes/index.tsx`. Write docs in `content/docs/`, which has sections for Docs, Guides, and Benchmarks. Pages in `(docs)/` serve `/docs/...` (the parentheses keep the folder out of the URL), so `(docs)/install.mdx` serves `/docs/install`. Pages in `guides/` serve `/docs/guides/...`. Each page needs a `title` in its frontmatter, and each folder's `meta.json` sets its sidebar order.

`bun run check` runs lint, formatting, and TypeScript checks. `bun run build` prerenders the site into `dist/client/`. Run `bun run check:links` after the build to check internal links and anchors. Serve that directory locally with `bun run preview`.

The shared navbar and footer live in `src/components/site/chrome.tsx`. Route metadata uses `src/lib/metadata.ts`, with dark and light share images in `public/social/`. The dark card is the default link preview.

For Cloudflare Pages, use the project name `subrosa-web`, build command `bun run build`, output directory `dist/client`, and custom domain `subrosa.sh`. Set `BUN_VERSION` to the version in `package.json`.

## Simplified Chinese publishing

English MDX in `content/docs/` is the source. The initial Chinese pages in `content/docs-zh/` have corresponding English source hashes in `content/translation-manifest.json`. The translator refreshes changed editorial pages, including new guides and benchmark reports. Generated command and diagnostic reference pages are available in English through labeled links and command search.

`bun run translations:sync --plan` lists pages needing translation. With `OPENAI_API_KEY` in the environment, `bun run translations:sync` translates prose, preserves code and links, and keeps English heading anchors. `OPENAI_TRANSLATION_MODEL` can override the default. If a page update fails, its previous Chinese copy stays available with a link to the current English page. Benchmark charts and tables read the same data in both languages.

For automatic publishing:

1. Push this repository to GitHub with `main` as the source branch. Add the translation API credential as the GitHub Actions secret `OPENAI_API_KEY`.
2. The [Publish site workflow](.github/workflows/publish.yml) runs on `main` pushes and retries deferred translations daily. It merges `main` into the automated `publish` branch, syncs translations, and builds and advances the branch only when the production tree has changed.
3. In the Git-connected Cloudflare Pages project, set the production branch to `publish` after the first run creates it. Keep `bun run build` and `dist/client` as the build command and output directory. If the repository requires a separate credential to advance the publication branch, set `PAGES_PUBLISH_TOKEN` to a repository-scoped token with contents write access.

Open `/zh/docs` to preview Simplified Chinese. The localized search asset is `/zh/search-index.json`.

## Analytics

Cloudflare Web Analytics uses automatic setup for the `subrosa.sh` hostname. Cloudflare injects the beacon at the edge.

## Product releases

The publish workflow reads the public GitHub release without credentials. Both install pages stay pending until GitHub serves a stable release with six archives, their checksums and signatures, and both installers. The commands select that release and its exact commit. Each installer verifies its archive.

The same run reads the guide index and benchmark tables from the release commit. It installs the signed Linux executable and runs `sr debug reference --site` for commands, diagnostics, configuration, environment variables, and manifest keys. It replaces the generated files and removes entries that the release retired. Website-authored onboarding and workflow guides are maintained here. Release sync updates the installation details, Cargo command mapping, full support reference, and other upstream-authored guides. The English and Chinese pages share the measurements. Each table retains its measured revision. To preview a reviewed candidate report locally, run `bun scripts/release-data.mjs ../subrosa/benchmarks/README.md`.

The tagged source supplies the text of the install, quickstart, migration, and contributor guides. Both site footers show the public version.
The operator's `cargo xtask dist publish <tag>` command requests the website update after the signed release becomes public.
To repeat the update, run `gh workflow run publish.yml --repo rebasedinc/subrosa-web --ref main -f tag=<tag>`.
The final workflow step reports any editorial translations that still need an update. The daily scheduled run also picks up public releases. The product repository needs no write credential for the website.

The [December 10 benchmark methods](content/docs/benchmarks/methodology.mdx#december-10) identify the measured revision and the commands for the worktree and parallel results.

The [native cold-build table](content/docs/benchmarks/index.mdx#native-cold-builds) counts completed comparisons and the 10% band. The [follow-up records](public/benchmark-evidence/2026-12-10/follow-up.jsonl.gz) include compiler versions and executable digests.

The homepage accepts optional qualified results from the `hero.json` asset of the published Subrosa release. The asset stays outside the release commit, because that commit cannot contain its own SHA. This file is an array with one record per measured workflow and platform. The workflow, project revision, platform, and configuration keys are defined in `src/lib/hero-benchmark-results.ts`. A record includes `workflow`, `platform`, `projectRevision`, `subrosaRevision`, `trials`, `verified`, `reproduce` (a repository-relative Markdown path with an optional anchor), and `mediansMs` (a positive median for each setup of that workflow). CI values use total runner time in milliseconds. The optional `supporting` object maps the workflow’s supporting metric IDs to measurements for Subrosa. The harness sets `verified` for Subrosa. Keep the comparator checks in `raw.invalid` or the top-level `invalid` array, including an empty array when all checks pass. A timed setup that failed its output check is excluded. A summary with no comparator verdicts leaves the previous evidence on screen.

To assemble a compact asset from the harness records, keep the measurements alongside the verdicts. For each workflow and host, select the final run from files supplied in chronological order.

```sh
jq -sc 'group_by(.workflow + "/" + .platform) | map(last | select(.verified) | .raw |= {invalid, samples, unix_seconds} | .raw |= with_entries(select(.value != null)))' local-runs.jsonl ci.jsonl > hero.json
```

The card derives matched resource comparisons and first edits from single-trial samples. Summary-only assets can carry the comparator verdicts and Subrosa's supporting metrics. The dated runs in `content/benchmark-campaign.json` are archived evidence. Each names its measured commit and the source path in the pinned evidence tree. The public `/benchmark-data.json` includes their samples and correctness checks. The fifth tab uses the independent Bun contributor and Cargo migration trials in `content/bun-workspace.json`. Update it from named Cargo and Subrosa results on the same pinned Bun revision. Each mark corresponds to the test at the same index in `caseNames`. The methodology links both original migration downloads in `public/benchmark-evidence/`.

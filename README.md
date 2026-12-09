# Workshop

A guided codelab platform with lessons authored in Whiz.

**Next.js · MIT · Runs without an account · Whiz REST / CLI / MCP compatible**

A course catalog, ordered lessons, prerequisite links, and browser-local completion tracking.

[Live preview](https://whizblog.github.io/workshop/) · [All starters](https://whizblog.github.io/)

## Run locally

Use Node **22.23.4 or newer** (see `.nvmrc`).

```bash
git clone https://github.com/whizblog/workshop.git
cd workshop
npm ci
cp .env.example .env
npm run dev
```

Open `http://localhost:3000`. Fixture mode uses original sample content from `content/fixtures.json`. No API key or signup is needed. [Try the live preview](https://whizblog.github.io/workshop/) or [browse the gallery](https://whizblog.github.io/).

## Connect Whiz

1. Create or sign in to an account at [app.whiz.pub](https://app.whiz.pub).
2. Get an API key from **Settings → Developer** and put it in `.env` as `WHIZ_API_KEY`.
3. Inspect sample writes with `npm run seed -- --dry-run`.
4. Run `npm run seed` to create sample **drafts**. Existing slugs cause an error before any writes; unrelated entries are never overwritten. A network failure can leave a partial seed; inspect content before rerunning.
5. Review the drafts in Whiz. To replace those sample drafts and publish the fixtures, run `npm run seed -- --publish --update`. `--update` replaces all fields of this starter's existing sample entries. It is intended for disposable sample content.
6. Set `WHIZ_SOURCE=api` in `.env`, restart development, and reload the app.

The public reader only receives published entries tagged `starter-workshop` with `metadata.starter` equal to `workshop`. Publish your own entries with those fields to include them. The API key stays on the server; never put it in a `PUBLIC_` or `NEXT_PUBLIC_` variable.

To disable Whiz's own public blog, explicitly enable headless mode in **Settings → Advanced**, or run `whiz headless enable` after CLI authentication. This is optional for using the API. Headless mode and a custom domain configured in Whiz are mutually exclusive. Your frontend's domain is configured at its own hosting provider.

## How it works

- `lib/whiz.mjs`: authenticated reads, offset pagination, body retrieval, scope checks, timeouts, and explicit errors. API failures never fall back to fixture content. A 429 fails the read; obey `Retry-After` before retrying. Writes are not blindly retried.
- `lib/markdown.mjs`: Markdown rendering with executable HTML and unsafe URLs removed.
- `content/fixtures.json`: portable content and the metadata contract.
- `scripts/seed.mjs`: explicit, collision-aware sample writes. It does not enable headless mode, change account settings, or delete content.
- `test/integration.test.mjs`: account-free tests of API pagination, draft exclusion, transport, sanitization, and fixtures.

`starter`, `course` (stable ID), `course_title`, `order` (positive integer), `minutes` (positive integer), and `prerequisites` (array of published lesson slugs). Courses and prerequisites are application conventions, not native Whiz collections.

Whiz has posts/pages plus arbitrary JSON metadata (up to 16 KB per entry). This starter models its own relationships in that metadata; it does not require new Whiz API features.

## Publishing workflows

Use the web editor, [REST API](https://docs.whiz.pub/api.html), [CLI](https://docs.whiz.pub/cli.html), or [MCP](https://docs.whiz.pub/mcp.html). Keep the starter tag and metadata when updating entries. API publishing is an upsert; provide the complete fields you intend to keep.

For an AI-assisted workflow, configure the authenticated Whiz MCP endpoint in your client, then ask it to create a **draft** with the same tag and metadata as a fixture. Review the draft before publishing. The frontend still reads through the REST API.

## Deploy

Deploy to a host that supports Next.js server rendering, or run `npm run build` followed by `npm start` on a Node server. Configure `WHIZ_SOURCE=api`, `WHIZ_API_KEY`, and an absolute HTTPS `SITE_URL` as server environment variables. Pages read fresh content per request; this example does not implement a persistent content cache. A static-only host cannot run API mode.

Progress and decision history are stored in this browser only. There are no learner accounts, grading, shared progress, or code execution. Whiz manages content; you supply frontend hosting. No Whiz production code or private repository history is included.

## Verify and contribute

```bash
npm test
npm run build
```

See [CONTRIBUTING.md](CONTRIBUTING.md). Code and original fixtures are covered by the [MIT licence](LICENSE). [Browse all Whiz starters](https://github.com/whizblog).

## GitHub Pages preview

The included `pages.yml` workflow publishes the fixture demo after Pages is enabled with **GitHub Actions** as its source. It needs no Whiz API key. Links and assets support the repository subpath through `BASE_PATH`.

For a local static preview build:

```bash
WHIZ_SOURCE=fixtures WHIZ_STATIC_EXPORT=1 BASE_PATH=/workshop npm run build
```

Serve `out/` below the same path. Static previews retain browser-local progress and choices. API mode uses request-time server rendering; it is intentionally unavailable in the public fixture export.

## Appearance

Use the visible **Light** and **Dark** controls. The first visit follows the operating system; an explicit choice is saved for this starter and retained across pages and reloads. Theme controls work even when browser storage is unavailable. A `?theme=light` or `?theme=dark` URL temporarily selects a theme without overwriting a saved choice, which also lets gallery previews match their surrounding theme.

## Reader workspace

A learning dashboard that recommends the next lesson from prerequisites, progress, and available time.

- Time-budget planner
- Prerequisite-aware next lesson
- Device-local progress

Whiz supplies the published Markdown and structured metadata. Reader preferences, notes, and progress are local to this device; exports download files without uploading them. No new API credentials or backend writes are introduced by these controls.

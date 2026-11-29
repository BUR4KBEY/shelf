---
name: shelf-publish
description: Use when the user wants a shareable link for a document, plan, report, mock or file, or asks to publish or share something with shelf.
---

# Publish with shelf

`shelf` publishes a file or folder to the user's own server and prints a link.
Everyone runs their own server, so never guess its address.

**Find the server and key.** Look for `SHELF_URL` (the server, e.g.
`https://shelf.example.com`) and `SHELF_KEY` (the API key) in the environment
first, then in a `.env` file at the root of the project you're working in.
Check that they are set without printing the key. Ask the user only for what
neither place has. To keep a key they give you, offer to export both in their
shell profile (every project and MCP client reads it) and write it only once
they approve. Never put the key in a page you publish.

**Pick a way to publish.** Run `shelf` if it is on PATH; it reads `SHELF_URL`
and `SHELF_KEY` from the environment, so export them first when they come
from `.env`. If it is not on PATH, don't ask the user to install it: use the
server's `shelf` MCP tools if you have them, or else fetch `$SHELF_URL/llms.txt`
and publish with curl as it describes.

## Steps

1. **Write the document.** For HTML, follow the page rules below. Markdown,
   PDFs, images and other files can be published as they are.
2. **Publish:** `shelf push <path> --json`. Check the exit code. The link is
   published only when you have a JSON receipt with a `url`.
   - Readable link: `--name q3-plan` gives `/view/q3-plan-<id>`. It needs no
     password, because the random id stays in the link. Prefer it to `--slug`.
   - Lock it for other people: `--password-stdin`, with the password on stdin.
     A fully custom link (`--slug q3-plan`) always needs a password.
   - Make the link expire: `--expires 7d` (`m`, `h`, `d`, `w`, up to the owner's limit, 30d by default;
     `0` or `never` for never). The owner may set a default expiry; pass
     `--expires never` when the link must last.
   - Describe the change: `-m "what changed"`.
   - Group it with the rest of the work: `--project billing-poc`, one name per
     thing you build. Reuse a name `shelf ls` already shows instead of
     inventing a variant. New versions keep the doc's project.
3. **Report** the `url`, plus the `versionUrl` when the reader should see
   exactly this version. With `"created": false` the content was identical and
   no new version was made.

To update the page later, push the same path again from the same machine, and
leave out `--name`: the doc keeps its name, and a longer one is refused because
it would break the link the user already shared. Rename only when the user asks,
with `shelf set <ref> --name`. From another machine, use the same `--slug`, or
run `shelf set`/`shelf push` with the doc id. Use `--new` only when the user
wants a separate link.

## Page rules (the server enforces these)

Pages are served in a sandbox with no origin:

- Inline `<script>` and `<style>` work. External scripts don't.
- `fetch`, XHR, WebSockets, `localStorage`, cookies, forms and iframes are all
  blocked. Keep state in memory or in `location.hash`, and put data in a
  `<script type="application/json">` block.
- Images, fonts, video and stylesheets can load from https URLs or `data:`.
- A folder can hold its own assets. Push the folder: it needs an `index.html`,
  and pages link to each other with relative paths (`href="details.html"`,
  `src="img/chart.png"`).
- Links with `target="_blank"` work; add `rel="noopener noreferrer"`.
- No secrets, tokens or local file paths in the page. A password protects
  readers' access, not what the server stores.

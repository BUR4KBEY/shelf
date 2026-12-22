# CLI

Download a binary from [Releases](https://github.com/BUR4KBEY/shelf/releases), or install it with one of:

```sh
go install github.com/BUR4KBEY/shelf/cli/cmd/shelf@latest
nix profile install github:BUR4KBEY/shelf   # or try it: nix run github:BUR4KBEY/shelf -- version
yay -S shelf-cli-bin                         # Arch (AUR); shelf-bin is a different tool
```

Nix and the AUR install the release's prebuilt binary for Linux (x86_64, aarch64, armv7) and, with Nix, macOS (x86_64, aarch64). Only the latest stable release updates them; a pre-release or a patch to an older line doesn't. Each such release commits the new `nix/package.nix` to `main` through the `NIX_DEPLOY_KEY` secret, a write deploy key that `main`'s ruleset lets bypass PRs, so the flake installs nothing until the first release. It also publishes `shelf-cli-bin` to the AUR when the repo has an `AUR_KEY` secret: the private SSH key of the AUR account that owns the package.

```sh
shelf login                                  # server URL + API key, saved to ~/.config/shelf (0600)
shelf push plan.html                         # prints the link; pushing the same path again adds a version
shelf push ./report/ --project billing-poc   # a folder with an index.html, grouped with the rest of billing-poc
shelf push notes.md --name q3-notes          # /view/q3-notes-<id>: readable, no password needed
echo "$PW" | shelf push plan.md --slug q3-plan --password-stdin --expires 7d
shelf push plan.html --ref q3-notes-<id>     # adds a version to that doc from any machine; fails if it doesn't exist
shelf push plan.html --name q3-plan --by-name # updates the doc named q3-plan from any machine, or publishes it the first time
shelf ls                                     # ★ favorites first, 🔒 locked; --project billing-poc for one project
shelf set q3-plan --fav --expires never
shelf get https://your-domain/view/q3-plan --password-stdin
shelf rm q3-plan
```

`--name` puts readable words in front of the doc's random part. The random part alone picks the doc, so the link needs no password, and `shelf set <ref> --name new-words` keeps old links working while the words fit beside it; longer words get a new random part (`--no-name` removes the words). `shelf push` to an existing doc renames it only while the words fit, and otherwise refuses, so a new version never breaks a shared link; leave `--name` out when you push a new version. `shelf set <ref> --reroll` gives the doc a new random part, so every old link stops working; pushing the same path still updates the doc. A `--slug` replaces the whole link with words you choose, so it needs a password.

`shelf push` remembers on this machine which doc a path belongs to. Anywhere else, such as a CI runner, pass `--ref` with the doc's id, slug or name link, or `--name` with `--by-name` to update the doc that has that name and publish it if there is none. `--by-name` looks at the docs your key can reach, and refuses when two share the name. To publish from GitHub Actions, use the [action](github-action.md).

`SHELF_URL` and `SHELF_KEY` override the saved login; a `SHELF_URL` for another server needs its `SHELF_KEY` too, so the saved key is never sent elsewhere. `--json` on `push`, `ls` and `set` prints machine-readable output. `shelf get` saves under the doc's file name, but refuses a dotfile such as `.npmrc` unless you name it with `-o`.

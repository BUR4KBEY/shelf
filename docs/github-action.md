# GitHub Action

Publishes a doc from a repo and keeps it up to date: the first run publishes it, and every change after that adds a version under the same link. Unchanged content adds no version.

1. In the dashboard, create an API key. A space of its own keeps the key away from your other docs.
2. In the repo's Settings → Secrets and variables → Actions, save the key as the secret `SHELF_KEY`.
3. Add a workflow:

```yaml
# .github/workflows/shelf.yml
name: shelf
on:
  push:
    branches: [main]
    paths: [docs/plan.md]
  workflow_dispatch:   # a button to publish it now

permissions:
  contents: read

# One run at a time, so an older commit can't publish after a newer one.
concurrency: shelf-plan

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: BUR4KBEY/shelf@v0.6.0   # the first release with the action
        with:
          url: https://shelf.example.com
          key: ${{ secrets.SHELF_KEY }}
          name: q3-plan
          path: docs/plan.md
```

The doc's link is in the dashboard and in the action's `url` output. The log leaves it out, because whoever has the link can open the doc and a public repo's logs are public.

|Input| |
|---|---|
|`url`|Your shelf server. The runner must be able to reach it.|
|`key`|The API key|
|`path`|A file, or a folder with an `index.html`|
|`name`|The doc's link name: `q3-plan` publishes at `/view/q3-plan-<random>`. The action updates the doc that has this name, or publishes it if there is none. Renaming or deleting the doc in the dashboard therefore makes the next run publish a new one.|
|`ref`|Instead of `name`: the id, slug or name link of a doc you published already. The run fails if it doesn't exist.|
|`expires`|`never`, or a duration such as `30d` (`m`, `h`, `d`, `w`, up to the longest expiry the dashboard's Settings allow). Every run sets it again, counted from that run, even when the content didn't change, so it replaces an expiry you set in the dashboard. Left out, a new doc gets the default expiry and updates keep what the doc has.|
|`message`|The version's note in the history. Default: `owner/repo@sha`|

The outputs are `url`, `version-url` (pinned to this version), `version`, and `created` (`false` when nothing changed).

An expired doc is deleted, and the next run then publishes a new one under another link. If your Settings have a default expiry, set `expires: never` for a link that should last.

A new doc has no password. Change its password, title or project in the dashboard: new versions keep them. If two docs your key can reach have the same name, the run fails; use `ref` then.

To publish something the workflow builds, such as an HTML report, run the build in an earlier step and point `path` at its output.

## Runners

It works on GitHub's Linux and macOS runners and on your own (x64 and ARM64, and 32-bit ARM on Linux), including one that reaches a shelf only your network can. A self-hosted runner needs `bash`, `curl` and `tar`, and access to github.com. Windows runners aren't supported.

The action downloads the prebuilt CLI of the release you name (`@v0.6.0`). Any other ref, such as a branch or a commit SHA, gets the latest release's CLI.

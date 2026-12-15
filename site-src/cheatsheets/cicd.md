# CI/CD cheatsheet

**Continuous integration (CI):** every change is built and tested automatically, so problems appear within minutes. **Continuous delivery:** every good build can be released with one click. **Continuous deployment:** every good build is released automatically.

## A typical pipeline

| Stage | Question it answers | Examples |
|---|---|---|
| Checkout | Get the code at this commit | `actions/checkout` |
| Build | Does it compile or package? | `npm run build`, `docker build` |
| Test | Does it behave? | unit and integration tests |
| Lint and scan | Is it clean and safe? | linters, dependency and secret scanning |
| Publish | Store the artifact | push an image to a registry |
| Deploy | Run it somewhere | to staging, then production |
| Verify | Is it healthy? | smoke test, rollback on failure |

Build **once** and promote the same artifact through environments, instead of rebuilding for each.

## GitHub Actions: the shape

Workflows are YAML files in `.github/workflows/`.

```yaml
name: ci
on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
          cache: pip
      - run: pip install -r requirements.txt
      - run: pytest -q

  build:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          push: true
          tags: ghcr.io/${{ github.repository }}:${{ github.sha }}
```

| Keyword | Meaning |
|---|---|
| `on` | Triggers: `push`, `pull_request`, `schedule` (cron), `workflow_dispatch` (manual). |
| `jobs` | Run in parallel unless one `needs` another. |
| `runs-on` | The machine: `ubuntu-latest` and others. |
| `steps` | Run in order. `uses` runs a prebuilt action, `run` runs a shell command. |
| `env`, `with` | Environment variables, and inputs to an action. |
| `secrets.NAME` | Encrypted values set in the repo settings. |
| `${{ ... }}` | Expressions and context (`github.sha`, `github.ref`, `matrix.x`). |
| `if:` | Run a step or job conditionally. |
| `strategy.matrix` | Run the same job across several versions or systems. |
| `permissions` | Limit what the job's token may do. Default to the minimum. |
| `concurrency` | Cancel older runs of the same workflow. |
| `environment: production` | Attach protection rules such as required approvals. |
| `actions/cache`, `actions/upload-artifact` | Reuse downloads, and keep build outputs. |

## Secrets and safety

- Put secrets in **Settings, Secrets and variables**, never in the YAML or the repo.
- Prefer **OIDC** to AWS (short-lived credentials from a role) over storing long-lived access keys as secrets.
- Pin third-party actions to a full commit SHA for sensitive pipelines, because a tag can be moved.
- Pull requests from forks do not receive secrets, by design.
- Never `echo` a secret. Logs are visible to anyone with read access.

## Common tasks

| Goal | Approach |
|---|---|
| Run only when certain files change | `on.push.paths: ["src/**"]` |
| Nightly job | `on.schedule: - cron: "0 20 * * *"` (UTC) |
| Manual deploy button | `on: workflow_dispatch` |
| Deploy over SSH | Store the private key as a secret and use a deploy-only user. |
| Block merging on a failing test | Branch protection: require status checks. |
| Debug a run | `gh run list`, `gh run view ID --log-failed`, `gh run watch`. |

## Deployment strategies

| Strategy | How it works | Trade-off |
|---|---|---|
| Rolling | Replace instances a few at a time | Default and simple, brief mixed versions |
| Blue/green | Run a full new copy, switch traffic | Instant rollback, double the cost while switching |
| Canary | Send a small share of traffic first | Safest, needs good monitoring |
| Recreate | Stop old, start new | Simple, has downtime |

Always know your **rollback**: the previous image tag or revision, and the command that redeploys it.

## Equivalents

| Idea | GitHub Actions | GitLab CI | Jenkins |
|---|---|---|---|
| Pipeline file | `.github/workflows/*.yml` | `.gitlab-ci.yml` | `Jenkinsfile` |
| Unit of work | job and steps | job and script | stage and steps |
| Secrets | repo secrets | CI/CD variables | credentials |

# Git and GitHub cheatsheet

## Mental model

Files move through three places: the **working tree** (your files), the **staging area** (what the next commit will contain), and the **repository** (history). `git add` moves changes to staging and `git commit` records them.

## Setup

| Command | What it does |
|---|---|
| `git config --global user.name "Name"` | Name on your commits. |
| `git config --global user.email "you@example.com"` | Email on your commits. |
| `git config --global init.defaultBranch main` | New repos start on `main`. |
| `git config --list` | Show the settings in effect. |
| `git init` | Start a repo here. |
| `git clone URL` | Copy a remote repo. |

## Daily workflow

| Command | What it does |
|---|---|
| `git status` | What changed. Run it constantly. |
| `git diff` | Unstaged changes. `--staged` for staged ones. |
| `git add FILE`, `git add -p` | Stage a file, or pick pieces interactively. |
| `git commit -m "message"` | Record the staged changes. |
| `git log --oneline --graph --all` | A compact picture of history. |
| `git show COMMIT` | One commit's changes. |
| `git pull` | Fetch and merge from the remote. |
| `git push` | Send commits. First time on a branch: `git push -u origin BRANCH`. |
| `git fetch` | Download new commits without changing your files. |

## Branches

| Command | What it does |
|---|---|
| `git branch`, `git branch -a` | List local, or all, branches. |
| `git switch -c NAME` | Create and move to a new branch. |
| `git switch NAME` | Move to a branch. |
| `git merge NAME` | Bring that branch into the current one. |
| `git rebase main` | Replay my commits on top of the latest `main`. Only on branches nobody else uses. |
| `git branch -d NAME` | Delete a merged branch. `-D` forces it. |
| `git push origin --delete NAME` | Delete a remote branch. |

## Undoing things

| Situation | Command |
|---|---|
| Discard changes to a file | `git restore FILE` |
| Unstage a file | `git restore --staged FILE` |
| Fix the last commit message or add a forgotten file | `git commit --amend` (only before pushing) |
| Undo a commit **safely**, by adding an opposite commit | `git revert COMMIT` |
| Move the branch back, keep the changes staged | `git reset --soft HEAD~1` |
| Move the branch back, keep the changes unstaged | `git reset HEAD~1` |
| Move back and **throw the changes away** | `git reset --hard HEAD~1` |
| Park work temporarily | `git stash`, then `git stash pop` |
| Find a "lost" commit | `git reflog`, then `git switch -c rescue COMMIT` |
| Copy one commit onto this branch | `git cherry-pick COMMIT` |
| Delete untracked files | `git clean -n` to preview, `-fd` to do it |

!!! warning "Destructive commands"
    `git reset --hard`, `git clean -fd` and `git push --force` can destroy work that is not backed up. Use `git push --force-with-lease` instead of plain `--force`: it refuses if someone else pushed in the meantime. Never rewrite history on a shared branch such as `main`.

## Remotes and tags

| Command | What it does |
|---|---|
| `git remote -v` | Show where `origin` points. |
| `git remote add origin URL` | Add a remote. |
| `git tag v1.0.0`, `git tag -a v1.0.0 -m "msg"` | Mark a release. |
| `git push origin --tags` | Send tags. |

## .gitignore

```text
*.pem
*.key
.env
*.tfstate
*.tfvars
.terraform/
node_modules/
__pycache__/
```

Add it **before** the first commit. If a secret was committed, ignoring it later does not remove it from history: rotate the secret, because it is already exposed.

## Merge conflicts

1. `git status` lists the conflicted files.
2. Open each one and find `<<<<<<<`, `=======`, `>>>>>>>`. Keep the right lines and delete the markers.
3. `git add FILE`, then `git commit` (or `git rebase --continue`).
4. To give up: `git merge --abort` or `git rebase --abort`.

## Good commits

- One logical change per commit, with a message that says **why**.
- Short branches, small pull requests, review before merging.
- Never commit secrets, `.pem` files, `.env` files or Terraform state.

## GitHub CLI (`gh`)

| Command | What it does |
|---|---|
| `gh auth login` | Sign in. |
| `gh repo clone OWNER/REPO` | Clone. |
| `gh pr create --fill` | Open a pull request from the current branch. |
| `gh pr list`, `gh pr view 3 --web` | List and open pull requests. |
| `gh pr merge 3 --squash` | Merge with one combined commit. |
| `gh run list`, `gh run watch` | See and follow GitHub Actions runs. |
| `gh issue create` | File an issue. |
| `gh api repos/OWNER/REPO/pulls` | Call any REST endpoint directly. |

## Merge styles

| Style | Result | Use when |
|---|---|---|
| Merge commit | Keeps every commit plus a merge commit | You want full history |
| Squash | One commit per pull request | You want a clean `main` |
| Rebase | Linear history, commits replayed | Small, tidy branches |

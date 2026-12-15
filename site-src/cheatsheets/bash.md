# Bash scripting cheatsheet

## A safe script template

```bash
#!/usr/bin/env bash
set -euo pipefail            # stop on errors, unset variables, failed pipe stages
IFS=$'\n\t'                  # safer word splitting

usage() { echo "Usage: $0 <name>" >&2; exit 2; }
[[ $# -ge 1 ]] || usage

NAME="$1"
LOG=/var/log/myjob.log

cleanup() { rm -f "${TMP:-}"; }
trap cleanup EXIT            # always runs, even on error

TMP=$(mktemp)
echo "$(date -Is) hello $NAME" | tee -a "$LOG"
```

| Line | Why |
|---|---|
| `set -e` | Exit when any command fails. |
| `set -u` | Using an unset variable is an error, which catches typos. |
| `set -o pipefail` | A pipe fails if any stage fails, not only the last. |
| `trap cleanup EXIT` | Run cleanup however the script ends. |
| `"$VAR"` | **Always quote variables**, or spaces in values break the command. |

## Variables

| Syntax | Meaning |
|---|---|
| `X=5` | Assign. **No spaces** around `=`. |
| `"$X"`, `${X}` | Use it. Braces when text follows: `${X}_backup`. |
| `$(command)` | Command substitution: capture output. |
| `$1 $2 ... $@ $#` | Arguments, all arguments, the count. |
| `$0`, `$$`, `$?` | Script name, its PID, last exit code. |
| `${X:-default}` | Use `default` if `X` is unset or empty. |
| `${X:?message}` | Stop with a message if unset. |
| `${X%.txt}`, `${X#prefix}` | Strip a suffix, or a prefix. |
| `${#X}` | Length of the value. |
| `ARR=(a b c); ${ARR[0]}; ${ARR[@]}` | Arrays: define, one element, all elements. |

## Quoting

| Quotes | Behaviour |
|---|---|
| `"double"` | Variables and `$(...)` expand. Spaces preserved. Use this by default. |
| `'single'` | Everything literal. |
| unquoted | Splits on spaces and expands `*`. Usually a bug. |

## Conditions

```bash
if [[ -f "$FILE" && -s "$FILE" ]]; then
  echo "exists and not empty"
elif [[ "$COUNT" -gt 10 ]]; then
  echo "big"
else
  echo "other"
fi
```

| Test | True when |
|---|---|
| `-f F`, `-d D`, `-e P` | File, directory, or any path exists. |
| `-s F`, `-r F`, `-w F`, `-x F` | Non-empty, readable, writable, executable. |
| `-z S`, `-n S` | String is empty, or not empty. |
| `A == B`, `A != B` | String equality. |
| `A -eq B`, `-ne -lt -le -gt -ge` | Number comparisons. |
| `[[ A =~ regex ]]` | Regex match. |
| `A && B`, `A \|\| B`, `! A` | And, or, not. |

## Loops

```bash
for f in /srv/app/*.txt; do echo "$f"; done
for i in {1..5}; do echo "$i"; done
while read -r line; do echo "$line"; done < file.txt
until ping -c1 host >/dev/null 2>&1; do sleep 2; done
case "$1" in start) ... ;; stop) ... ;; *) usage ;; esac
```

## Functions and exit codes

```bash
backup() {
  local src="$1"           # 'local' keeps the variable inside
  tar -czf "$2" "$src" || return 1
}
backup /srv/app /tmp/x.tgz && echo ok
```

`exit 0` means success and any other number means failure. `exit 2` conventionally means a usage error. Check with `echo $?`.

## Useful patterns

| Pattern | Use |
|---|---|
| `command -v docker >/dev/null \|\| { echo "need docker" >&2; exit 1; }` | Check a tool exists. |
| `mountpoint -q /data \|\| exit 1` | Guard against a missing disk. |
| `[[ $EUID -eq 0 ]] \|\| { echo "run as root"; exit 1; }` | Require root. |
| `while IFS=, read -r a b; do ...; done < file.csv` | Parse a CSV. |
| `readonly VAR=value` | A constant. |
| `mktemp`, `mktemp -d` | A safe temporary file or folder. |
| `flock -n /tmp/job.lock CMD` | Stop two copies of a job running at once. |
| `bash -n script.sh` | Syntax check without running. |
| `bash -x script.sh` | Run with every line printed, for debugging. |
| `shellcheck script.sh` | Linter that catches most quoting bugs. |

!!! warning "Common traps"
    `rm -rf "$DIR/"*` with an empty `$DIR` becomes `rm -rf /*`. Use `${DIR:?}` so the script stops instead. Also, `cd somewhere` can fail silently without `set -e`, and then later commands run in the wrong folder.

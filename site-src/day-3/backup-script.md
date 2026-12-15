# Backup script and cron

Goal: a script that archives `/srv/app` into `/data/backups`, deletes archives older than 7 days, and later runs by itself from cron. This page covers the script; scheduling comes after it works by hand.

## Set up

```bash
sudo mkdir -p /data/backups
sudo chown deploy:deploy /data/backups     # the job runs as deploy, not root
```

## The script

```bash
#!/usr/bin/env bash
set -euo pipefail

SRC=/srv/app
DEST=/data/backups
KEEP_DAYS=7

mountpoint -q /data || { echo "$(date -Is) ERROR: /data is not mounted" >&2; exit 1; }

FILE="$DEST/app-$(date +%F_%H%M).tar.gz"
tar -czf "$FILE" -C "$(dirname "$SRC")" "$(basename "$SRC")"

find "$DEST" -name 'app-*.tar.gz' -mtime +"$KEEP_DAYS" -delete

echo "$(date -Is) OK $FILE $(du -h "$FILE" | cut -f1)"
```

## Line by line

| Piece | Why |
|---|---|
| `set -euo pipefail` | Stop on any failed command, any unset variable, and any failing stage in a pipe. Without it a failed `tar` would be followed by the cleanup and a cheerful "OK". |
| `mountpoint -q /data` | Because of `nofail` on [Day 1](/day-1/disks-and-fstab/), a missing disk leaves `/data` as a plain folder on the 8 GB root disk. This line stops backups from silently filling it. |
| `date +%F_%H%M` | Gives names like `2026-12-15_1255`: unique and sortable. |
| `tar -czf FILE -C /srv app` | `c` create, `z` gzip, `f` file. `-C /srv` moves there first, so the archive stores `app/...` instead of an absolute path and restores cleanly on any machine. |
| `find ... -mtime +7 -delete` | Deletes matching archives older than 7 whole days. The `-name` filter protects anything else in the folder. |
| `"$FILE"` quoting | Protects against spaces in names. Quote every variable. |

!!! note "About -mtime"
    `-mtime +7` counts whole 24-hour periods and rounds down, so a file is deleted once it is at least 8 days old. That is fine here.

## Install and run it

```bash
sudo -u deploy tee /home/deploy/backup.sh >/dev/null    # then paste the script and press Ctrl+D
sudo -u deploy chmod 750 /home/deploy/backup.sh
sudo -u deploy /home/deploy/backup.sh
ls -lh /data/backups
tar -tzf /data/backups/app-*.tar.gz                     # list the contents without unpacking
```

You should see `app/`, `app/site/index.html` and `app/hello.txt`, with `app/` as the top-level folder.

## Questions to answer

1. Without `-C`, tar stores the full path of every file. What does that change when you restore the archive on another machine?
2. If the `mountpoint` line were missing and `/data` had not mounted, where would the backups go, and what could eventually break?

!!! warning "Status"
    In progress. Still to do: run it by hand and check the archive, then schedule it with cron and read the log.

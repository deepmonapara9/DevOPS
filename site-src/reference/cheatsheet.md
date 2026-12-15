# Lab cheatsheet

Every command used in the lab so far, grouped by task. The **Day** column says where it first appeared. Most rows are explained in full on the day pages: [Day 1](/day-1/users-and-permissions/), [Day 2](/day-2/nginx-and-logs/), [Day 3](/day-3/backup-script/).

## Connect and look around

| Command | What it does | Day |
|---|---|---|
| `chmod 400 key.pem` | Make the key readable only by me. SSH refuses a key that others can read. | 1 |
| `ssh -i key.pem ubuntu@<public-ip>` | Log in with the key. The public IP changes whenever the instance is stopped and started. | 1 |
| `whoami` | Which user am I? | 1 |
| `hostname`, `hostname -I` | Server name, and its IP addresses. | 1 |
| `cat /etc/os-release` | Which Linux distribution and version. | 1 |
| `uname -r` | Kernel version. | 1 |
| `free -h` | Memory used and free, human-readable. | 1 |
| `df -h` | Free space on every mounted filesystem. `df -h /data` for one. | 1 |
| `lsblk` | Disks and partitions as a tree. | 1 |
| `uptime` | How long the server has been running, and the load. | 1 |
| `exit` | Leave the current shell. In the outermost shell this closes SSH. | 1 |

## Users and groups

| Command | What it does | Day |
|---|---|---|
| `sudo adduser deploy` | Create a user with a home folder. | 1 |
| `sudo usermod -aG sudo deploy` | Add to a group. `-a` appends; without it `-G` **replaces every group**. | 1 |
| `groups deploy`, `id deploy` | Show a user's groups and numeric IDs. | 1 |
| `sudo -iu deploy` | Login shell as another user. Run the next commands one at a time. | 1 |
| `sudo -u deploy CMD` | Run a single command as another user, no new shell. | 1 |
| `sudo whoami` | Prints `root`: sudo runs the command as root. | 1 |

## Files, permissions and ACLs

| Command | What it does | Day |
|---|---|---|
| `ls -l`, `ls -ld DIR` | Long listing. `-d` shows the folder itself instead of its contents. | 1 |
| `drwxr-x---` | Type, owner, group, others. `r`=4 `w`=2 `x`=1. | 1 |
| `chmod 750 PATH` | Set the mode: owner rwx, group r-x, others none. | 1 |
| `chown deploy:deploy PATH` | Set owner and group. | 1 |
| `umask` | Default permissions removed from new files. `022` gives files 644, folders 755. | 1 |
| `mkdir -p PATH` | Create a folder and any missing parents. | 1 |
| `touch FILE` | Create an empty file. | 1 |
| `x` on every folder in a path | Needed to reach a file. A readable file can still be forbidden. | 2 |
| `sudo -u www-data ls PATH` | Test access as the service's own user. | 2 |
| `sudo apt install -y acl` | Installs `setfacl`, which was missing. | 2 |
| `sudo setfacl -m u:www-data:x DIR` | Give one user pass-through (not list) access. `ls -l` then shows a `+`. | 2 |

## Disks, mounts and fstab

| Command | What it does | Day |
|---|---|---|
| Volume in the same AZ | An EBS volume can only attach inside its own availability zone. | 1 |
| `/dev/sdf` becomes `nvme1n1` | The console's device name differs from what Linux shows. | 1 |
| `sudo file -s /dev/nvme1n1` | `data` = empty, safe to format. A filesystem name = stop. | 1 |
| `sudo mkfs.ext4 -L label DEV` | Create a filesystem. **Erases the disk.** | 1 |
| `sudo mount DEV /data` | Attach to a folder. Forgotten at reboot. | 1 |
| `sudo blkid DEV` | Show the UUID. | 1 |
| `UUID=<uuid>  /data  ext4  defaults,nofail  0  2` | The `/etc/fstab` line: mount at boot by UUID. `nofail` = boot anyway if missing. | 1 |
| `sudo systemctl daemon-reload` | Make systemd re-read fstab. | 1 |
| `sudo mount -a` | Mount everything in fstab. No output does **not** mean success. | 1 |
| `df -h /data` | The check that matters: the device must be `/dev/nvme1n1`, not `/dev/root`. | 1 |
| `sudo sed -i 's|old|new|' FILE` | Edit a file in place. | 1 |

## AWS and the metadata service

| Command or idea | What it does | Day |
|---|---|---|
| `169.254.169.254` | The server asks AWS about itself: instance ID, region, AZ. | 1 |
| IMDSv2 token | Request a short-lived token first (`PUT .../api/token`), then send it in a header. | 1 |
| Security group | AWS firewall. Port 22 for SSH, port 80 for the web. Running is not enough: the port must be open. | 2 |
| Stop vs terminate | Stop keeps the disks and changes the public IP. Terminate destroys the instance. | 1 |

## Services (systemd) and logs

| Command | What it does | Day |
|---|---|---|
| `systemctl status nginx` | Running now? Enabled at boot? | 2 |
| `sudo systemctl start / stop / reload / restart nginx` | Control it. `reload` re-reads config without dropping connections. | 2 |
| `sudo systemctl enable nginx` | Start at boot. `apt install` already did this. | 2 |
| `journalctl -u nginx` | Log entries for one service. Add `--since yesterday`. | 2 |
| `sudo tail -5 /var/log/nginx/error.log` | The last lines of the error log: the reason for a 403 or 500. | 2 |
| `/var/log/nginx/access.log` | One line per request. 200 OK, 304 cached, 404 not found, 403 forbidden. | 2 |
| `ps -o user= -C nginx \| sort \| uniq -c` | Which users run nginx processes, and how many. | 2 |
| `grep -oP 'nvalid user \K\S+'` | Pull SSH usernames out of log lines by pattern, not column number. | 2 |
| `sort \| uniq -c \| sort -rn \| head` | Count repeated lines and show the most common. | 2 |

## nginx and testing the web

| Command | What it does | Day |
|---|---|---|
| `sudo apt install -y nginx` | Install the web server. | 2 |
| `sites-available/app` + `ln -s` into `sites-enabled` | Write the config in available, enable with a symlink. | 2 |
| `sudo rm /etc/nginx/sites-enabled/default` | Remove the default site so mine is the default. | 2 |
| `sudo nginx -t` | Test the config. Do this before every reload. | 2 |
| `charset utf-8;` | In the `server` block. Without it a UTF-8 dash shows as three characters. | 2 |
| `curl -I localhost` | Show only the response headers and status line. | 2 |
| `curl -sI localhost \| grep -i content-type` | `-s` silences the progress meter. Check one header. | 2 |
| Reload is not instant | Wait a second before re-testing. | 2 |
| Cmd+Shift+R | Hard-refresh the browser so it skips its cache. | 2 |

## Scripts, backups and scheduling

| Command | What it does | Day |
|---|---|---|
| `#!/usr/bin/env bash` | First line: which interpreter runs the file. | 3 |
| `set -euo pipefail` | Stop on any error, unset variable or failing stage of a pipe. | 3 |
| `mountpoint -q /data` | Success only if `/data` is a mounted filesystem. The guard against backing up onto the root disk. | 3 |
| `date +%F_%H%M`, `date -Is` | Date for file names, and an ISO timestamp for logs. | 3 |
| `tar -czf FILE -C /srv app` | Create a compressed archive. `-C` keeps the paths inside relative. | 3 |
| `tar -tzf FILE` | List an archive without unpacking it. | 3 |
| `find DIR -name 'app-*.tar.gz' -mtime +7 -delete` | Delete matching files older than the retention window. | 3 |
| `du -h FILE`, `cut -f1` | Human-readable size, and keep only the first column. | 3 |
| `sudo -u deploy tee FILE >/dev/null` | Write a file as another user. Plain `>` would run as me. | 3 |
| `chmod 750 script.sh` | Make the script executable for its owner. | 3 |
| `crontab -e`, `crontab -l` | Edit and list a user's scheduled jobs. Coming next. | 3 |
| `m h dom mon dow command` | The five cron time fields, then the command. `17 2 * * *` = daily at 02:17. | 3 |

## A debugging routine

When something fails, work down this list instead of guessing:

1. **Read the error message** exactly. Note the path and the error number, such as `(13: Permission denied)`.
2. **Read the service's error log**, not the access log.
3. **Check who the service runs as**, with `ps -o user= -C NAME`.
4. **Check every folder in the path**, with `ls -ld` on each one.
5. **Reproduce as that user**, with `sudo -u USER COMMAND`.
6. **Fix the smallest thing**, test the config (`nginx -t`), reload, wait a second, test again.
7. **Write down** the cause and the lesson in the [Mistakes log](/reference/mistakes/).

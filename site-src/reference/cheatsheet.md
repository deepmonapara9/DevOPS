# Cheatsheet

One line per idea. Each links to the page that explains it.

## Day 1: users and disks

| Command or idea | What it means |
|---|---|
| `sudo adduser deploy` | Create a user with a home folder. |
| `sudo usermod -aG sudo deploy` | `-a` appends to the groups. Without it, `-G` replaces **all** of the user's groups. |
| `sudo -iu deploy` | Login shell as another user. Pasted lines run inside it, so go one at a time. |
| `chmod 750 /srv/app` | Owner rwx, group r-x, others nothing. Read `drwxr-x---` as type, owner, group, others. |
| `chown deploy:deploy /srv/app` | Change owner and group. |
| `umask 022` | Defaults removed from new items: files 644, folders 755. |
| IMDSv2 at `169.254.169.254` | The server asks AWS about itself: ID, region, AZ. Needs a token first. |
| Volume in the same AZ | An EBS volume only attaches inside its own availability zone. `/dev/sdf` appears as `nvme1n1`. |
| `lsblk` | List disks and partitions. |
| `sudo file -s /dev/nvme1n1` | `data` means empty and safe to format. A filesystem name means stop. |
| `sudo mkfs.ext4 -L labdata /dev/nvme1n1` | Create a filesystem. **Erases the disk.** |
| `sudo mount /dev/nvme1n1 /data` | Attach the filesystem to a folder. Lost at reboot unless in fstab. |
| `UUID=<uuid>  /data  ext4  defaults,nofail  0  2` | Mount at boot by UUID. `nofail` = still boot if the disk is missing. |
| `daemon-reload`, `mount -a`, `df -h /data` | Test fstab **before** rebooting. `df` must show `/dev/nvme1n1`, not `/dev/root`. |

## Day 2: services, logs and permissions

| Command or idea | What it means |
|---|---|
| `systemctl status / start / stop / reload / enable nginx` | Inspect and control a service. `enable` = start at boot. |
| `journalctl -u nginx` | Logs for one systemd service. |
| `/var/log/nginx/access.log` | One line per request. 200 OK, 304 cached, 404 not found. `::1` is localhost over IPv6. |
| `/var/log/nginx/error.log` | The reason behind a 403 or 500. Read this first. |
| `sudo nginx -t` | Test the config before every reload. |
| `sites-available` + symlink in `sites-enabled` | Write the file in available, enable with `ln -s`, remove the default site. |
| Reload returns before it finishes | Wait a second before re-testing. |
| `x` needed on every folder in the path | A readable file can still be forbidden. Test as the service user: `sudo -u www-data ls PATH`. |
| `sudo setfacl -m u:www-data:x /srv/app` | ACL: pass through but not list, for one user. `ls -l` shows a `+`. |
| `charset utf-8;` | Without it browsers guess a legacy encoding and a UTF-8 dash shows as three characters. |
| `grep -oP 'nvalid user \K\S+'` | Extract SSH usernames by pattern, not by column number. |
| A public IP is probed within minutes | Bots requested a PHP admin path ten minutes after port 80 opened. |

## Day 3: scripts and backups

| Command or idea | What it means |
|---|---|
| `set -euo pipefail` | Stop on any error, unset variable or failing stage of a pipe. |
| `mountpoint -q /data` | Guard: do not back up onto the root disk if `/data` failed to mount. |
| `tar -czf FILE -C /srv app` | Create a compressed archive. `-C` keeps the paths inside relative. |
| `tar -tzf FILE` | List an archive's contents without unpacking it. |
| `find DIR -name 'app-*.tar.gz' -mtime +7 -delete` | Delete matching files older than the retention window. |

# Day 2: nginx, logs and a permission failure

**Date:** 2026-12-15 · **Instance:** `linux-lab` (t3.micro, Ubuntu 26.04, ap-southeast-2b)

## What I did

1. Opened **port 80** in the security group `launch-wizard-1` (HTTP from anywhere).
2. Installed nginx with `apt`. The package also enabled it at boot (`enabled; preset: enabled`).
3. Practised the service basics: `systemctl status/stop/start/reload nginx`, and `journalctl -u nginx` to see each state change.
4. Read the access log (`/var/log/nginx/access.log`): `200` for the page, `404` for `/favicon.ico`, `304` on a reload (browser cache), `::1` for my own `curl` on the server.
5. Counted SSH bot attempts in the journal. The first `awk '{print $8}'` printed `from` and `by` because the log lines come in different shapes. A pattern match is more reliable:
   `sudo journalctl -u ssh --since yesterday | grep -oP 'nvalid user \K\S+' | sort | uniq -c | sort -rn | head`
6. Served my own page from `/srv/app/site` with a custom `server` block.

## Break and fix 1: 403 Forbidden

Symptom: `curl -I localhost` returned `403 Forbidden`.

Diagnosis, in order:

| Check | Result |
|---|---|
| `sudo tail /var/log/nginx/error.log` | `"/srv/app/site/index.html" is forbidden (13: Permission denied)` |
| `ps -o user= -C nginx \| sort \| uniq -c` | 1 `root` (master), 2 `www-data` (workers that serve files) |
| `ls -ld /srv /srv/app` | `/srv` is `drwxr-xr-x`; `/srv/app` is `drwxr-x--- deploy deploy` |

Cause: to open a file, a user needs `x` (traverse) on **every directory in the path**. `www-data` is not the owner or in group `deploy`, so it falls under "others", which has `---` on `/srv/app`. The file's own mode never matters if the path can't be reached.

Reproduce nginx's view without nginx: `sudo -u www-data ls /srv/app/site` → Permission denied.

Fix (least privilege): give `www-data` traverse-only access on that one folder with an ACL.

```bash
sudo apt install -y acl                  # setfacl was not installed on this image
sudo setfacl -m u:www-data:x /srv/app
ls -ld /srv/app                          # drwxr-x---+  (the + means an ACL exists)
sudo -u www-data ls /srv/app/site        # index.html  (works)
sudo -u www-data ls /srv/app             # Permission denied (can pass through, cannot list)
```

The alternative, `usermod -aG deploy www-data`, also works but lets nginx read everything in `/srv/app`, including any secrets the app keeps there later.

## Break and fix 2: garbled heading (`â€”`)

Symptom: the em dash in my heading showed as `â€”` in the browser.

Cause: the file is UTF-8 (the dash is 3 bytes), but nginx sent `Content-Type: text/html` with no charset and the page had no `<meta charset>`, so the browser guessed Latin-1 and read the 3 bytes as 3 characters.

Fix: add `charset utf-8;` to the `server` block, then `sudo nginx -t && sudo systemctl reload nginx`. Check with `curl -sI localhost | grep -i content-type` → `text/html; charset=utf-8`.

Final config (`/etc/nginx/sites-available/app`, symlinked into `sites-enabled`, default site removed):

```nginx
server {
    listen 80 default_server;
    root /srv/app/site;
    index index.html;
    charset utf-8;
}
```

## Lessons

- A "Permission denied" on a file can come from a **parent directory**. Test as the service's own user with `sudo -u <user> ...`.
- `systemctl reload` only signals nginx and returns. My first test after it still showed the old header. Re-test after a second.
- `nginx -t` before every reload.
- A public IP is scanned within minutes of opening a port: the error log showed a bot requesting `/admin/config.php` about ten minutes after port 80 was open.
- `ls -l` shows a `+` after the mode when an ACL is present.

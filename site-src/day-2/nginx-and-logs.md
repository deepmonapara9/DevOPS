# Services, nginx and reading logs

## systemd in five commands

systemd starts, stops and watches services. `systemctl` is the control tool and `journalctl` reads the logs.

```bash
sudo apt install -y nginx
systemctl status nginx           # running now? enabled at boot?
sudo systemctl stop nginx
sudo systemctl start nginx
sudo systemctl reload nginx      # re-read config without dropping connections
sudo systemctl enable nginx      # start at boot (apt already did this)
journalctl -u nginx              # log entries for that one service
```

In `status`, **enabled** means it starts at boot and **active (running)** means it is up now. Installing nginx with `apt` also enabled it, which you can see in the `Created symlink ... multi-user.target.wants` line during install.

To reach nginx from outside, the AWS **security group** also needs an inbound rule for port 80. Without it the server is running but the firewall drops the request before it arrives.

## How the nginx config is laid out

```text
/etc/nginx/sites-available/app      the file I write
/etc/nginx/sites-enabled/app        a symlink to it: this is what nginx actually reads
```

```bash
sudo ln -s /etc/nginx/sites-available/app /etc/nginx/sites-enabled/app
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t                       # ALWAYS test the config before reloading
sudo systemctl reload nginx
```

```nginx
server {
    listen 80 default_server;
    root /srv/app/site;
    index index.html;
    charset utf-8;
}
```

## Reading the access log

`/var/log/nginx/access.log` has one line per request. Read the status code first.

| Code | Meaning |
|---|---|
| 200 | OK, page sent |
| 304 | Not modified: the browser's cached copy is still valid, so nothing was resent |
| 404 | Not found. `/favicon.ico` is the browser asking for a tab icon by itself |
| 403 | Forbidden: nginx found it but was not allowed to read it |

The address `::1` is the server talking to itself over IPv6, which was my own `curl localhost`.

The **reason** for a 403 or 500 is in `/var/log/nginx/error.log`, not in the access log. Read the error log first when something fails.

!!! warning "A reload is not instant"
    `systemctl reload` only sends a signal and returns. My first test after a reload still showed the old behaviour, and the same command a moment later showed the new one. Wait a second, then test.

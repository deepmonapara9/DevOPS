# The 403: why a readable file was forbidden

I pointed nginx at `/srv/app/site/index.html` and `curl -I localhost` answered `403 Forbidden`.

## Diagnose in order

```bash
sudo tail -5 /var/log/nginx/error.log
ps -o user= -C nginx | sort | uniq -c
ls -ld /srv /srv/app
```

| Check | Result |
|---|---|
| error log | `"/srv/app/site/index.html" is forbidden (13: Permission denied)`: nginx found the path and was refused |
| `ps` | 1 `root` (the master, which only manages) and 2 `www-data` (the workers, which open files) |
| `ls -ld` | `/srv` is `drwxr-xr-x` (fine). `/srv/app` is `drwxr-x--- deploy deploy` |

## The cause

`www-data` is not the owner and is not in group `deploy`, so on `/srv/app` it counts as "others", which has `---`.

!!! note "The rule"
    To open a file you need `x` (execute, meaning pass through) on **every folder in the path**. The file's own mode never mattered, because nginx could not get past `/srv/app`.

I reproduced nginx's view without nginx, by running a command as its user:

```bash
sudo -u www-data ls /srv/app/site     # Permission denied: the same failure
```

My own `ls` as `ubuntu` also failed, for the same reason: `ubuntu` is "others" too.

## The fix: an ACL, for least privilege

Adding `www-data` to the `deploy` group would work, but it would also let nginx read **everything** the app keeps in `/srv/app`, including secrets later. An ACL (access control list) adds one extra rule for one user.

```bash
sudo apt install -y acl                    # setfacl was not installed on this image
sudo setfacl -m u:www-data:x /srv/app      # execute (pass through) only
ls -ld /srv/app                            # drwxr-x---+   the + means an ACL exists
sudo -u www-data ls /srv/app/site          # works now
sudo -u www-data ls /srv/app               # still denied: can pass through, cannot list
curl -I localhost                          # 200 OK
```

The last two lines are the proof of least privilege: `www-data` can reach a path it already knows, but it cannot list the folder.

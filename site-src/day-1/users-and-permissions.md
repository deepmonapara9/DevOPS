# Users, groups and permissions

Every process on Linux runs as some user, and every file has an owner and a group. Giving each job its own user means a bug or a break-in in one job cannot touch everything.

## Create a user

```bash
sudo adduser deploy              # create the user, a home folder and a password prompt
sudo usermod -aG sudo deploy     # add to the 'sudo' group
groups deploy                    # check the result
sudo -iu deploy                  # become that user in a login shell
```

- `-aG`: `-G` sets the supplementary groups and `-a` means **append**. Without `-a`, the user is removed from every group that is not in your list.
- `sudo -iu deploy` opens a **new shell**. Lines you paste after it run inside that shell.

!!! warning "Mistake: queued commands"
    I pasted a block that ended in `exit`. The shell opened by `sudo -iu` swallowed some lines, the rest were queued in the old shell, and the final `exit` closed my SSH session. After any command that opens a shell, run the next commands one at a time.

## Reading a permission string

A mode like `drwxr-x---` has four parts:

| Part | Meaning |
|---|---|
| `d` | it is a directory |
| `rwx` | owner may read, write and enter |
| `r-x` | group may read and enter |
| `---` | everyone else gets nothing |

Numbers: read = 4, write = 2, execute = 1. So `750` is owner 7 (rwx), group 5 (r-x), others 0.

For a **folder**, `x` means "may pass through it" and `r` means "may list what is inside". Those are different powers, and Day 2 depends on that.

```bash
sudo mkdir -p /srv/app
sudo chown deploy:deploy /srv/app    # owner:group
sudo chmod 750 /srv/app
ls -ld /srv/app                      # drwxr-x--- 3 deploy deploy ...
```

## How the system decides

The check runs in order: are you the owner? If not, are you in the group? If not, you are "others". **The first match decides**, and it never falls through to a more generous rule.

`umask 022` is the default taken away from new items: it removes write for group and others, so new files are 644 and new folders are 755.

## Test it

From a user that is not `deploy`:

```bash
ls /srv/app          # Permission denied
sudo ls /srv/app     # works: sudo is root
```

## The instance metadata service

Any EC2 server can ask AWS about itself at the link-local address `169.254.169.254`: its ID, region and availability zone (AZ). Version 2 (IMDSv2) first needs a short-lived token, which stops simple request-forgery bugs in web apps from leaking it.

```bash
TOKEN=$(curl -s -X PUT http://169.254.169.254/latest/api/token \
  -H "X-aws-ec2-metadata-token-ttl-seconds: 60")
curl -s -H "X-aws-ec2-metadata-token: $TOKEN" \
  http://169.254.169.254/latest/meta-data/placement/availability-zone
```

I used this to prove which region the server was really in, because the region and AZ decide where an extra disk can be created.

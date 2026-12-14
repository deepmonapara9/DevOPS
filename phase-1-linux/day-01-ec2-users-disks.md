# Day 1: EC2, users, permissions, disks (14 Dec 2026)

## Setup

| | |
|---|---|
| Instance | `linux-lab`, t3.micro (free-tier eligible), Ubuntu 26.04.1 LTS, kernel 7.0 aws |
| Region / AZ | ap-southeast-2 / ap-southeast-2b (launched in Sydney by accident, kept on purpose) |
| Root disk | 8 GiB gp3 (6.9G usable `/`, plus `/boot` and `/boot/efi` partitions) |
| Data disk | `lab-data`, 1 GiB gp3 → `/data` |
| Security group | `launch-wizard-1`: SSH from `0.0.0.0/0` (key-only login, chosen deliberately), no HTTP yet |

```bash
ssh -i ~/Documents/AWS/linux-lab-key.pem ubuntu@<PUBLIC-IP>
```

## 1. Users and groups

```bash
sudo adduser deploy           # also creates a "deploy" group (the user's primary group)
sudo usermod -aG sudo deploy  # -a = APPEND; without -a the user's other groups are replaced
groups deploy                 # deploy : deploy sudo users
```

- `users` is added by default for new accounts on recent Ubuntu.
- `sudo -iu deploy` opens a **new login shell** as deploy.

**Gotcha:** pasting several lines that start with `sudo -iu deploy` only ran the first one. The rest waited in the *old* shell and ran (including `exit`, which closed my SSH session) once I left the new one. Any command that opens a shell (`sudo -i`, `su`, `ssh`) swallows the rest of a paste. Run what comes after it line by line.

## 2. Permissions

```bash
sudo mkdir -p /srv/app
sudo chown deploy:deploy /srv/app
sudo chmod 750 /srv/app
ls -ld /srv/app   # drwxr-x--- 2 deploy deploy ... /srv/app
```

```
d   rwx   r-x   ---
│    │     │     └─ others: nothing
│    │     └─────── group: read + enter, no write
│    └───────────── owner: read + write + enter
└────────────────── directory
```

`7 = 4+2+1 (rwx)`, `5 = 4+1 (r-x)`, `0 = ---`. On a directory, `x` means you can enter it.

Proof:
- As `deploy`: `touch /srv/app/hello.txt` works.
- As `ubuntu` (that's "others"): `ls /srv/app` gives `Permission denied`.
- `sudo ls /srv/app` gives `hello.txt`, because root bypasses permission checks.

New files came out `-rw-r--r--` (644) because of the umask `022`, which takes write away from group and others.

## 3. Instance metadata (IMDSv2)

Every EC2 instance can ask `169.254.169.254` about itself. That's how apps find their region and ID without hardcoding them. See [`scripts/instance-info.sh`](scripts/instance-info.sh).

```
instance-id: i-0794e53cbee16c3f7
placement/region: ap-southeast-2
placement/availability-zone: ap-southeast-2b
```

This is how I found out the instance was in Sydney, not Mumbai.

## 4. EBS volume: create, attach, format, mount

CloudShell wasn't available yet (new-account verification), so the AWS side was done in the console:

1. EC2 → Volumes → Create volume: gp3, 1 GiB, 3000 IOPS / 125 MiB/s (the free baseline), **AZ ap-southeast-2b**, tag `Name=lab-data`.
   - A volume can only attach to instances **in its own AZ**.
2. Actions → Attach volume → `linux-lab`, device name `/dev/sdf`.

On the instance, `lsblk` showed `nvme1n1 1G disk`. On Nitro instances (t3), EBS disks appear as NVMe devices. `/dev/sdf` is only AWS's label for the attachment.

```bash
sudo file -s /dev/nvme1n1              # "/dev/nvme1n1: data" = empty, safe to format
sudo mkfs.ext4 -L labdata /dev/nvme1n1
sudo mkdir -p /data
sudo mount /dev/nvme1n1 /data
df -h /data                            # /dev/nvme1n1  974M  280K  906M  1% /data
```

974M total but only 906M free: ext4 reserves about 5% for root by default. That can be turned off on a data-only disk with `tune2fs -m 0` (never on `/`).

## 5. Make the mount permanent, and the bug

```bash
sudo blkid /dev/nvme1n1
# UUID="abb404af-4fbe-4d55-916b-17451fbdf72a" TYPE="ext4" LABEL="labdata"
sudo cp /etc/fstab /etc/fstab.bak
```

### What went wrong

I appended this line:

```
abb404af-4fbe-4d55-916b-17451fbdf72a  /data  ext4  defaults,nofail  0  2
```

- `mount -a` printed no error, only systemd's hint to run `daemon-reload`.
- But `df -h /data` showed `/dev/root ... /`, which meant `/data` was just an empty folder on the root disk. **I missed that signal and rebooted.**
- After the reboot `/data` wasn't mounted. The server still booted fine, thanks to `nofail`.

**Cause:** the first fstab field needs `UUID=`. Without it, mount treats the value as a device *path* that doesn't exist, and `nofail` makes it skip the line silently.

**Fix:**

```bash
sudo sed -i 's|^abb404af-4fbe-4d55-916b-17451fbdf72a|UUID=abb404af-4fbe-4d55-916b-17451fbdf72a|' /etc/fstab
sudo systemctl daemon-reload   # systemd turns fstab lines into .mount units; reload after editing
sudo mount -a
df -h /data                    # /dev/nvme1n1 ... /data  ✔
sudo reboot
df -h /data                    # still mounted after the reboot ✔
```

Final line:

```
UUID=abb404af-4fbe-4d55-916b-17451fbdf72a  /data  ext4  defaults,nofail  0  2
```

### Lessons

1. **Check the device, not just that there's no error.** After `mount -a`, `df -h <mountpoint>` must show the expected device before you reboot.
2. **Always use UUIDs in fstab.** After the reboot the disks swapped order: the 1G disk took `259:0`, which the root disk had before. Device names aren't stable.
3. **`nofail` on any non-root disk.** A missing disk or a bad line then can't stop the server from booting, which matters on AWS where reaching a stuck server's console is hard.
4. Back up `/etc/fstab` before editing it.

## Other notes

- **Three terminals:** Mac (ssh), instance (Linux work, no AWS credentials, so `aws` isn't installed and isn't needed), CloudShell (aws CLI). I ran `aws configure` on the instance by mistake.
- The `-273.1 C` temperature on the login screen is because a VM has no temperature sensor.
- `loop0`–`loop2` in `lsblk` are read-only snap images (including `amazon-ssm-agent`), not real disks.

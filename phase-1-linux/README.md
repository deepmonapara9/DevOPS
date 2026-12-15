# Phase 1: Linux on EC2

Based on NotHarshhaa DevOps-Projects #03 (Linux for Cloud & DevOps: Linux, EC2, EBS), done on real AWS.

**Lab instance:** `linux-lab`, t3.micro, Ubuntu 26.04 LTS, ap-southeast-2b
**Data disk:** `lab-data`, 1 GiB gp3, mounted at `/data`

## Checklist

### Day 1: [EC2, users, permissions, disks](day-01-ec2-users-disks.md)
- [x] Launch EC2, connect over SSH with a key pair
- [x] Look around: `whoami`, `hostname -I`, `/etc/os-release`, `free -h`, `df -h`, `lsblk`
- [x] Users and groups: `adduser`, `usermod -aG`, `groups`, `sudo -iu`
- [x] Permissions: `chown`, `chmod 750`, reading `drwxr-x---`, umask
- [x] Instance metadata service (IMDSv2): region, instance ID, AZ
- [x] EBS: create a volume in the same AZ, attach it, `file -s` → `mkfs.ext4` → `mount`
- [x] Persist the mount in `/etc/fstab` by UUID with `nofail`, and verify it across a reboot
- [x] Debug a broken fstab line (missing `UUID=`)

### Day 2: [services, logs and permissions](day-02-nginx-permissions.md)
- [x] Open port 80 in the security group
- [x] nginx: `apt install`, `systemctl status/start/stop/enable`, `journalctl -u nginx`
- [x] Read the nginx access log (200 / 304 / 404)
- [x] Check the SSH bot attempts in the journal
- [x] Serve my own page from `/srv/app/site`; fix the 403 (traverse permission via ACL)
- [x] Fix the UTF-8 charset header
- [ ] Optional: `fail2ban`

### Day 3: automation
- [ ] `backup.sh`: tar `/srv/app` → `/data/backups/app-YYYY-MM-DD.tar.gz`, delete anything older than 7 days
- [ ] Schedule it with cron and check it ran

### Day 4: break and fix
- [ ] nginx won't start (bad config)
- [ ] Disk full
- [ ] Permission denied
- [ ] Write-ups for each

### Wrap-up
- [ ] Terminate the instance **and** delete the `lab-data` volume
- [ ] Summary: what I can now do on a Linux server

## Scripts

- [`scripts/instance-info.sh`](scripts/instance-info.sh): print instance ID, region and AZ from IMDSv2
- [`scripts/mount-ebs-volume.sh`](scripts/mount-ebs-volume.sh): format, mount and persist a new EBS volume, with safety checks

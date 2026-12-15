# NEXT

## Account (free plan — ends ~mid-June 2027)
- [x] AWS account created (new AWS experience), project renamed `devops-journey`
- [x] Default region: ap-southeast-2 (Sydney)
- [ ] 2-step verification on the sign-in login (Google / GitHub / Builder ID)
- [ ] $5 monthly cost budget via the **Explore AWS** widget (+$20 credit)
- [ ] CloudShell — blocked until account verification finishes (up to 2 days). Retry: CloudShell → Actions → Delete → reopen
- ⚠ Never click **Activate advanced features** (moves to the paid plan, can't go back)

## Phase 1 — Linux on EC2 (Project 03)
- [x] t3.micro Ubuntu 26.04 `linux-lab` in ap-southeast-2b, SSH with key
- [x] `deploy` user + sudo, `/srv/app` owned by deploy with 750
- [x] 1 GiB gp3 EBS `lab-data` → `/data`, fstab by UUID, survives reboot
- [x] Port 80 open, nginx installed, custom page from `/srv/app/site`, 403 fixed with an ACL, charset fixed (see `phase-1-linux/day-02-nginx-permissions.md`)
- [ ] **Next:** `backup.sh` + cron
- [ ] `backup.sh`: tar `/srv/app` → `/data/backups`, keep 7 days, scheduled with cron
- [ ] Break 3 things on purpose, fix them, write them up (2 accidental ones done on day 2; do 3 deliberate ones)
- [ ] Optional: `fail2ban` or restrict SSH to my IP, and watch the bot attempts stop
- [ ] Cleanup at the end of the phase: terminate `linux-lab` **and** delete volume `lab-data` (vol-051b424abd3ae6d3b)

## Quick credit activities (Explore AWS widget, $20 each)
- [ ] EC2 — check whether today's launch counted
- [ ] Lambda web app with a function URL
- [ ] Bedrock — one prompt in the text playground
- [ ] RDS — smallest instance, single-AZ, **delete the same day**

## Reconnecting
The public IP changes every time the instance is stopped and started. Copy the new one from the EC2 console.

```bash
ssh -i ~/Documents/AWS/linux-lab-key.pem ubuntu@<PUBLIC-IP>
```

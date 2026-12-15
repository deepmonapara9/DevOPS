# DevOps notes: Phase 1, Linux on EC2

A hands-on log of learning DevOps by doing it: one small Ubuntu server on AWS, built up step by step. Every page explains **what** I ran, **why** it is written that way, and **what went wrong**, so I can come back months later and still follow it.

## The lab

| Part | Detail |
|---|---|
| Server | Ubuntu 26.04 LTS on an AWS EC2 `t3.micro`, Sydney region (ap-southeast-2) |
| Access | SSH with a key pair only. Password login is off and must stay off |
| Extra disk | 1 GiB EBS volume (gp3), formatted ext4, mounted at `/data` |
| App user | `deploy`, which owns `/srv/app` |
| Web server | nginx on port 80, serving `/srv/app/site` |

!!! note "Privacy"
    Server addresses, instance and volume IDs and key names are left out of these pages on purpose.

## Progress

| Day | Topic | Status |
|---|---|---|
| 1 | Users, permissions, instance metadata, an extra EBS disk, fstab | Done |
| 2 | systemd services, nginx, logs, a permission failure, a charset bug | Done |
| 3 | Backup script and cron | In progress |
| 4 | Break three things on purpose and fix them | To do |

## How these pages are organised

- **Day pages** follow the order I did things in. Start with [Users and permissions](/day-1/users-and-permissions/).
- The [Cheatsheets](/cheatsheets/) has the quick reference for every tool, and the lab cheatsheet lists the commands I ran.
- The [Mistakes log](/reference/mistakes/) lists each thing that went wrong, its cause and the lesson. These taught me more than the parts that worked.
- Use the search box (press `/`) to jump to any command or error message.

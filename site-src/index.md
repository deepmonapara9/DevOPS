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

## Where to start

<div class="card-grid">
<a class="card" href="/day-1/users-and-permissions/"><div class="card-header"><div class="card-title">Lab notes</div><div class="card-desc">Day by day, what I ran, why, and what broke.</div></div><div class="card-footer"><span class="badge badge-secondary">3 days</span><span class="badge badge-outline">Linux on EC2</span></div></a>
<a class="card" href="/cheatsheets/"><div class="card-header"><div class="card-title">DevOps cheatsheets</div><div class="card-desc">Linux to Kubernetes to Terraform, one page per tool.</div></div><div class="card-footer"><span class="badge badge-secondary">11 pages</span></div></a>
<a class="card" href="/reference/mistakes/"><div class="card-header"><div class="card-title">Mistakes log</div><div class="card-desc">Every failure, its cause and the lesson.</div></div><div class="card-footer"><span class="badge badge-destructive">9 so far</span></div></a>
<a class="card" href="/reference/components/"><div class="card-header"><div class="card-title">Components</div><div class="card-desc">The shadcn/ui component set this site uses, live.</div></div><div class="card-footer"><span class="badge badge-outline">UI</span></div></a>
</div>

## Trackers

Tick things off as you go. Your ticks are saved in this browser.

<div class="card progress-card" data-tracker="lab"><div class="card-header"><div class="card-title">Phase 1 lab</div><div class="card-desc" data-count></div></div><div class="card-content"><div class="progress" role="progressbar" aria-label="Phase 1 progress" aria-valuemin="0" aria-valuemax="100"><div class="progress-bar"></div></div><ul class="task-list" style="margin-top:1rem"><li><label><input class="checkbox" type="checkbox" data-id="d1" checked><span>Day 1: users, permissions, EBS disk, fstab</span></label></li><li><label><input class="checkbox" type="checkbox" data-id="d2" checked><span>Day 2: nginx, logs, the 403, charset</span></label></li><li><label><input class="checkbox" type="checkbox" data-id="d3"><span>Day 3: backup script and cron</span></label></li><li><label><input class="checkbox" type="checkbox" data-id="d4"><span>Day 4: break three things on purpose and fix them</span></label></li></ul></div></div>

<div class="card progress-card" data-tracker="topics"><div class="card-header"><div class="card-title">DevOps topics</div><div class="card-desc" data-count></div></div><div class="card-content"><div class="progress" role="progressbar" aria-label="Topics progress" aria-valuemin="0" aria-valuemax="100"><div class="progress-bar"></div></div><ul class="task-list" style="margin-top:1rem"><li><label><input class="checkbox" type="checkbox" data-id="linux" checked><span>Linux</span></label></li><li><label><input class="checkbox" type="checkbox" data-id="bash"><span>Bash scripting</span></label></li><li><label><input class="checkbox" type="checkbox" data-id="net"><span>Networking</span></label></li><li><label><input class="checkbox" type="checkbox" data-id="git"><span>Git and GitHub</span></label></li><li><label><input class="checkbox" type="checkbox" data-id="cicd"><span>CI/CD</span></label></li><li><label><input class="checkbox" type="checkbox" data-id="docker"><span>Docker</span></label></li><li><label><input class="checkbox" type="checkbox" data-id="k8s"><span>Kubernetes</span></label></li><li><label><input class="checkbox" type="checkbox" data-id="aws"><span>AWS</span></label></li><li><label><input class="checkbox" type="checkbox" data-id="tf"><span>Terraform</span></label></li><li><label><input class="checkbox" type="checkbox" data-id="ans"><span>Ansible</span></label></li><li><label><input class="checkbox" type="checkbox" data-id="mon"><span>Monitoring</span></label></li></ul></div></div>

## How these pages are organised

- **Day pages** follow the order I did things in. Start with [Users and permissions](/day-1/users-and-permissions/).
- The [Cheatsheets](/cheatsheets/) has the quick reference for every tool, and the lab cheatsheet lists the commands I ran.
- The [Mistakes log](/reference/mistakes/) lists each thing that went wrong, its cause and the lesson. These taught me more than the parts that worked.
- Press <kbd>Ctrl</kbd> <kbd>K</kbd> (or <kbd>/</kbd>) to search every page, and <kbd>?</kbd> for all shortcuts.

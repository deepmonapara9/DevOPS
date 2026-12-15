# DevOps cheatsheets

Quick reference for the whole DevOps roadmap, one page per tool. Each page has commands in tables (what it does, and when to reach for it), a small working example, and the mistakes that bite people most often.

| Page | Covers | Lab status |
|---|---|---|
| [Linux](/cheatsheets/linux/) | files, text tools, processes, packages, archives, SSH | Practised (Phase 1) |
| [Bash scripting](/cheatsheets/bash/) | variables, conditions, loops, functions, safe scripts | Started (backup script) |
| [Networking](/cheatsheets/networking/) | ip, ss, curl, DNS, ports, CIDR, HTTP codes, TLS | Partly (curl, logs) |
| [Git and GitHub](/cheatsheets/git/) | daily workflow, branches, undoing things, `gh` | In use (this repo) |
| [Docker](/cheatsheets/docker/) | images, containers, Dockerfile, Compose | Upcoming |
| [Kubernetes](/cheatsheets/kubernetes/) | kubectl, objects, YAML, debugging, Helm | Upcoming |
| [AWS](/cheatsheets/aws/) | services map, CLI, IAM, cost safety | In use (EC2, EBS) |
| [Terraform](/cheatsheets/terraform/) | workflow, HCL, state, gotchas | Upcoming |
| [CI/CD](/cheatsheets/cicd/) | GitHub Actions, pipeline stages | Upcoming |
| [Ansible](/cheatsheets/ansible/) | inventory, ad-hoc, playbooks | Upcoming |
| [Monitoring](/cheatsheets/monitoring/) | Prometheus, PromQL, Grafana, golden signals | Upcoming |

!!! note "How to use these"
    Search with `/` for a command or an error message. Commands marked as destructive can lose data or money: read the row before you paste it. For the exact commands I ran in my own lab, see the [lab cheatsheet](/reference/cheatsheet/).

# DevOps Journey

Learning DevOps from scratch, hands-on, on real AWS — one phase at a time, with every command, mistake and fix written down.

- **Cloud:** AWS (free plan, new AWS experience, project `devops-journey`)
- **Region:** `ap-southeast-2` (Sydney) — everything lives in one region so nothing gets forgotten
- **Started:** 14 Dec 2026
- **Resume here:** [NEXT.md](NEXT.md)

## Roadmap

| Phase | Topic | Main reference | Status |
|---|---|---|---|
| 1 | Linux on EC2: users, permissions, disks, services, cron | NotHarshhaa DevOps-Projects #03 | 🟡 In progress |
| 2 | Docker + CI (GitHub Actions → ECR/GHCR) | #05 pattern, applied to my own app | ⬜ |
| 3 | Containers on AWS + Terraform | #04 (ECS + ECR), #11 (two-tier Terraform) | ⬜ |
| 4 | Serverless | #22 (Lambda, API Gateway, DynamoDB) | ⬜ |
| 5 | Kubernetes | kubernetes-learning-path §7 on Kind → #08 (EKS, one-day session) | ⬜ |
| 6 | Monitoring | #24 (Prometheus + Grafana) | ⬜ |
| 7 | Interview prep | into-the-devops | ⬜ |

The goal for phases 2–6 is to run **my own app** (FastAPI + PostgreSQL), not tutorial clones.

## Repo layout

```
.
├── NEXT.md                  # exactly where to pick up next session
├── docs/
│   ├── aws-account-setup.md # how the AWS account is set up and what not to click
│   ├── cloud-decision.md    # why AWS (not Azure), why Sydney
│   └── resources.md         # which NotHarshhaa repos to use, and when
└── phase-1-linux/
    ├── README.md            # phase checklist
    ├── day-01-ec2-users-disks.md
    └── scripts/
        ├── instance-info.sh     # read region / instance ID / AZ from the metadata service
        └── mount-ebs-volume.sh  # safely format + mount a new EBS volume and persist it in fstab
```

## Ground rules

- Never commit `.pem` keys, `.env` files or AWS access keys (see [.gitignore](.gitignore)).
- One region (`ap-southeast-2`). Stop or delete resources at the end of every session.
- Every lab ends with a write-up: what I did, what broke, how I fixed it.

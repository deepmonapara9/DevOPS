# Cloud decision: AWS, not Azure

**Decision (14 Dec 2026):** learn DevOps on AWS. I had chosen Azure a few days earlier and switched.

## Why

1. **Career fit.** The job I'm targeting is senior Python + AWS (Lambda, API Gateway, S3, RDS/DynamoDB). Every hour on AWS DevOps also counts toward that resume.
2. **Learning material fit.** Most projects in the main reference repo (NotHarshhaa/DevOps-Projects) are built on AWS, so I can follow them directly instead of translating each one to Azure.
3. **Market.** In India, AWS shows up in far more DevOps job listings than Azure.
4. **Free credit.** My Azure trial credit was used up long ago, and the always-free Azure services don't cover VMs, AKS nodes or managed Postgres. A new AWS account came with fresh credit.

## Why the AWS free plan suits learning

- On the free plan you can't be charged. The worst case is running out of credit early.
- The 6-month clock starts at sign-up, so the plan is: Linux, Docker and CI basics don't need much cloud time; spend the credit on AWS-specific work (ECS, Terraform, Lambda, EKS).
- The free plan blocks some services. If EKS or advanced networking (Transit Gateway, project #02) is blocked when I get there, I'll choose then between upgrading and doing that piece locally on Kind.

## What happens to Azure

The account stays as it is, with nothing deployed, so it costs nothing.

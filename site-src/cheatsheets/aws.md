# AWS cheatsheet

## Services map

| Area | Service | One-line meaning |
|---|---|---|
| Compute | EC2 | Virtual servers. |
| | Lambda | Run a function on demand, pay per call. |
| | ECS, EKS, Fargate | Run containers: AWS's own orchestrator, managed Kubernetes, serverless containers. |
| | Auto Scaling Group | Keep N instances running and scale with load. |
| Storage | S3 | Object storage (files by key). Not a disk. |
| | EBS | A network disk for one EC2 instance, tied to an AZ. |
| | EFS | A shared network filesystem. |
| Network | VPC | Your private network. |
| | Subnet, route table | A slice of the VPC, and its rules for where traffic goes. |
| | Internet gateway, NAT gateway | Door to the internet, and outbound-only access for private subnets. |
| | Security group | Stateful instance firewall: allow rules only. |
| | Route 53 | DNS. |
| | ELB (ALB, NLB) | Load balancers for HTTP, or for raw TCP. |
| | CloudFront | CDN: cache close to users. |
| Data | RDS, Aurora | Managed SQL databases. |
| | DynamoDB | Managed key-value NoSQL. |
| | ElastiCache | Managed Redis or Memcached. |
| Security | IAM | Who can do what. |
| | KMS, Secrets Manager, SSM Parameter Store | Keys and secrets. |
| Operations | CloudWatch | Metrics, logs, alarms. |
| | CloudTrail | Audit log of API calls. |
| | CloudFormation | AWS's own infrastructure as code. |

## Regions and availability zones

A **region** is a geographic area (`ap-southeast-2` is Sydney). An **availability zone** (AZ) is one or more data centers inside it (`ap-southeast-2b`). Most resources live in one region, and an EBS volume lives in one AZ and attaches only to instances in that AZ.

## IAM in five rules

1. **Never use the root user** for daily work. Turn on MFA for it, then leave it alone.
2. Give people and programs the **least privilege** that works.
3. Prefer **roles** (temporary credentials) over long-lived access keys. An EC2 instance gets an instance role, not keys on disk.
4. **Never commit access keys.** If one leaks, deactivate it at once and rotate it.
5. Everything is **denied by default**, and an explicit deny always wins.

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:GetObject", "s3:PutObject"],
    "Resource": "arn:aws:s3:::my-bucket/uploads/*"
  }]
}
```

An ARN names any resource: `arn:aws:service:region:account-id:resource`.

## CLI basics

| Command | What it does |
|---|---|
| `aws configure` | Store keys and the default region. |
| `aws configure list`, `aws sts get-caller-identity` | Who am I right now? Run this before anything risky. |
| `--profile NAME`, `--region REGION` | Pick credentials or region for one command. |
| `--output table`, `--output json`, `--query '...'` | Format output, or filter it with JMESPath. |
| `aws help`, `aws ec2 help` | Built-in docs. |

## EC2

| Command | What it does |
|---|---|
| `aws ec2 describe-instances --query 'Reservations[].Instances[].[InstanceId,State.Name,PublicIpAddress]' --output table` | List instances compactly. |
| `aws ec2 start-instances --instance-ids ID` | Start. |
| `aws ec2 stop-instances --instance-ids ID` | Stop. Disks stay and billing for compute stops. The public IP changes. |
| `aws ec2 terminate-instances --instance-ids ID` | **Destroys the instance.** |
| `aws ec2 describe-volumes`, `create-volume`, `attach-volume`, `delete-volume` | Manage EBS. |
| `aws ec2 describe-security-groups` | Firewall rules. |
| `aws ec2 create-snapshot --volume-id ID` | Back up a volume. |

## S3

| Command | What it does |
|---|---|
| `aws s3 ls`, `aws s3 ls s3://BUCKET/` | List buckets, or contents. |
| `aws s3 mb s3://BUCKET` | Create a bucket. Names are globally unique. |
| `aws s3 cp FILE s3://BUCKET/key` | Upload. Reverse the order to download. |
| `aws s3 sync DIR s3://BUCKET/prefix` | Copy only what changed. `--delete` mirrors. |
| `aws s3 rm s3://BUCKET/key --recursive` | **Delete.** |
| `aws s3 presign s3://BUCKET/key --expires-in 3600` | A temporary download link. |

Keep **Block Public Access** on unless you are deliberately hosting public files. Public buckets are a classic breach.

## IAM, Lambda, logs

| Command | What it does |
|---|---|
| `aws iam list-users`, `list-roles` | List identities. |
| `aws iam create-user --user-name NAME` | Create a user. |
| `aws iam attach-user-policy --user-name NAME --policy-arn ARN` | Grant a managed policy. |
| `aws lambda list-functions` | List functions. |
| `aws lambda invoke --function-name NAME out.json` | Run a function. |
| `aws logs tail /aws/lambda/NAME --follow` | Follow log output. |
| `aws cloudwatch describe-alarms` | See alarms. |
| `aws ssm start-session --target ID` | Shell on an instance with no open SSH port. |

## A typical web architecture

Users reach **Route 53**, which points at a **load balancer** in public subnets. It forwards to **EC2 or containers** in private subnets, which use **RDS** in isolated subnets and **S3** for files. **CloudWatch** collects logs and metrics and sends alarms. Only the load balancer is exposed to the internet.

## Cost safety (important on a credit-limited account)

- Set a **budget with an alert** before building anything.
- Know what bills while idle: running EC2, **EBS volumes even when detached**, NAT gateways, load balancers, RDS, unattached Elastic IPs, and snapshots.
- **Stop** is not free if volumes remain, and **terminate** does not delete extra volumes unless they were set to delete on termination. Check the console for leftovers.
- Tag everything (`project=devops-journey`) so you can find and clean up.
- Delete what you built at the end of each lab, and check the billing page weekly.
- Never click anything that moves a free-plan account to the paid plan unless that is what you intend.

# AWS account setup

## What kind of account this is

- Created 14 Dec 2026 through **Sign up for AWS (new)** — the "new AWS experience".
- In this experience a **project** is its own AWS account (a "project account"). All projects together form an organization that AWS manages for you. Project name: `devops-journey`.
- Plan: **Free plan**. $100 credit at sign-up, up to $100 more from activities ($20 each). It ends after 6 months or when the credits run out, whichever comes first. On the free plan you can't be charged; usage is deducted from credits.
- Sign-in is through the login used at sign-up (Google / GitHub / Builder ID), so **that login needs 2-step verification**. No IAM users are needed in this experience.

## Do not click

| Action | Why |
|---|---|
| **Activate advanced features** | Moves the account to the paid plan. You can't go back to the free plan afterwards. |
| Create an AWS Organization, Control Tower, or IAM Identity Center yourself | Joining an Organization ends the free-tier credits immediately on standard accounts. |

## Region

`ap-southeast-2` (Sydney). The first instance was launched there by accident and I decided to keep it. **Everything goes in this one region**, because resources in other regions are hidden unless you switch to them, and that's how forgotten resources cause bills.

## Free-tier-eligible EC2 types (accounts created after 15 Jul 2025)

`t3.micro`, `t3.small`, `t4g.micro`, `t4g.small`, `c7i-flex.large`, `m7i-flex.large`

"Eligible" means the free plan allows it. There are no free hours on the new plan; usage is paid from credits. `t4g` types are Arm and need an Arm AMI.

## Three terminals, three jobs

| Terminal | Prompt | Used for |
|---|---|---|
| Mac (Terminal app) | `...@MacBook ~ %` | `ssh` into instances |
| EC2 instance (over SSH) | `ubuntu@ip-172-31-...` | Linux work. It has **no AWS credentials** (no IAM role), so the `aws` CLI does nothing here, and that's intended. |
| CloudShell (`>_` in the console) | `[cloudshell-user@...]$` | `aws` CLI commands. Already signed in as me. |

CloudShell was blocked on day 1: "Your account verification is in progress. This may take up to two days." Until it works, use the EC2 console UI for AWS-side actions.

## Habits

- Stop instances at the end of each session. Terminate the instance **and** delete its volumes at the end of each lab.
- `.pem` keys live outside the repo (`~/Documents/AWS/`). Never commit them.
- SSH is open to `0.0.0.0/0` by choice for the lab. That's safe only because Ubuntu AMIs allow key-only login (`PasswordAuthentication no`). Never enable password login.

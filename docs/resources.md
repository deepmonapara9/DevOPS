# Resources

## Main reference: github.com/NotHarshhaa

A platform engineer's collection of DevOps learning repos. It's a reference library, not a curriculum. I take the pieces that fit my current phase.

| Repo | What it is | When I use it |
|---|---|---|
| **DevOps-Projects** | 41 numbered projects (`DevOps-Project-01` … `41`), mostly AWS. The README groups them as beginner/intermediate/advanced but doesn't say which is which. | Throughout, project by project (see the mapping below) |
| **kubernetes-learning-path** | One long README. Section 7 has 15 hands-on Pod tasks (Services, NodePort, Ingress, limits, probes, PVs, ConfigMaps, Secrets, sidecars, troubleshooting). | Phase 5, on Kind locally |
| **DevOps_Setup-Installations** | Install guides for DevOps / DevSecOps tools | Lookup when installing tools |
| **into-the-devops** | Interview-prep question bank | Phase 7 |

**License:** DevOps-Projects has no open-source license ("all rights reserved"). I learn from it but don't copy or republish its projects. Everything in this repo is my own work.

**Outdated parts of kubernetes-learning-path:** the PodSecurityPolicy section (PSP was removed in Kubernetes 1.25) and links to Katacoda tutorials (Katacoda has shut down).

## Project mapping

| Phase | Project | Notes |
|---|---|---|
| 1 Linux | #03 Linux for Cloud & DevOps (EC2, EBS) | Done on real EC2 |
| 2 Docker + CI | #05 Jenkins + Docker | Learn the pattern, build it with GitHub Actions instead of Jenkins |
| 3 Containers + IaC | #04 Django on ECS + ECR (Terraform), #11 Two-tier AWS with Terraform | Swap Django for my FastAPI app |
| 4 Serverless | #22 Lambda + API Gateway + DynamoDB | Matches the stack in the job I'm targeting |
| 5 Kubernetes | #08 Kubernetes end-to-end on EKS | Learn on Kind first; EKS only as a one-day session: Terraform apply → use it → destroy |
| 6 Monitoring | #24 Prometheus + Grafana | |

**Skip for the portfolio:** the Netflix / Zomato / Swiggy / Super Mario "clone" projects. Thousands of people have built the same ones from tutorials. Deploying my own app shows more.

## Other

- roadmap.sh/devops: structure checklist
- Abhishek Veeramalla's DevOps playlist on YouTube
- KodeKloud: hands-on labs

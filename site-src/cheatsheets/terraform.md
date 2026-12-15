# Terraform cheatsheet

Terraform describes infrastructure in files and makes the real world match them. You write **what you want**, and it works out the steps.

## The workflow

| Command | What it does |
|---|---|
| `terraform init` | Download providers and set up the backend. Run in every new folder. |
| `terraform fmt` | Format the files. |
| `terraform validate` | Check syntax and references. |
| `terraform plan` | Show what **would** change. Always read it. |
| `terraform plan -out=tfplan` | Save the plan, then `terraform apply tfplan` applies exactly that. |
| `terraform apply` | Make the changes (asks for `yes`). |
| `terraform destroy` | **Delete everything this configuration manages.** |
| `terraform output` | Print the output values. |
| `terraform show` | Print the current state, human-readable. |

In a plan, `+` means create, `~` update in place, `-` destroy, and `-/+` replace (destroy then create). **A replace on a database or a disk can lose data.**

## A minimal example

```hcl
terraform {
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.0" }
  }
}

provider "aws" {
  region = var.region
}

variable "region" {
  type    = string
  default = "ap-southeast-2"
}

variable "instance_type" {
  type    = string
  default = "t3.micro"
}

data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"]
  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd-gp3/ubuntu-*-amd64-server-*"]
  }
}

resource "aws_instance" "lab" {
  ami           = data.aws_ami.ubuntu.id
  instance_type = var.instance_type
  tags          = { Name = "lab", project = "devops-journey" }
}

output "public_ip" {
  value = aws_instance.lab.public_ip
}
```

## The building blocks

| Block | Purpose |
|---|---|
| `provider` | Which platform to talk to (AWS, Azure, GitHub, ...). |
| `resource` | A thing to create and manage. |
| `data` | Look up something that already exists. |
| `variable` | An input. Set with `-var`, a `.tfvars` file, or `TF_VAR_name`. |
| `output` | A value to print or pass to other modules. |
| `locals` | Named expressions to avoid repetition. |
| `module` | A reusable group of resources. |

| Syntax | Meaning |
|---|---|
| `var.name`, `local.name` | Use a variable, or a local. |
| `aws_instance.lab.id` | An attribute of another resource. This also creates a dependency. |
| `count = 3`, `for_each = toset([...])` | Make several copies. Prefer `for_each`, because removing one item from the middle of a `count` list reshuffles the rest. |
| `depends_on = [...]` | An explicit dependency, when there is no reference. |
| `lifecycle { prevent_destroy = true }` | Refuse to delete this resource. |
| `"${var.name}-web"` | String interpolation. |

## State

Terraform keeps a **state file** that maps your code to real resources. It is the source of truth for what Terraform thinks exists.

| Command | What it does |
|---|---|
| `terraform state list` | Everything it manages. |
| `terraform state show ADDR` | One resource's recorded attributes. |
| `terraform state mv A B` | Rename without destroying. |
| `terraform state rm ADDR` | Stop managing it. The real resource stays. |
| `terraform import ADDR ID` | Adopt an existing resource into state. |
| `terraform workspace list`, `new NAME`, `select NAME` | Separate states for the same code. |
| `terraform apply -replace=ADDR` | Force one resource to be recreated. |

!!! warning "State holds secrets"
    State can contain passwords and keys in plain text. **Never commit it**, and never share it casually. Add `*.tfstate`, `*.tfstate.*`, `.terraform/` and `*.tfvars` to `.gitignore`.

For teams, store state remotely (an S3 bucket with versioning and encryption, plus a lock) so two people do not apply at once.

```hcl
terraform {
  backend "s3" {
    bucket       = "my-tf-state"
    key          = "lab/terraform.tfstate"
    region       = "ap-southeast-2"
    use_lockfile = true
  }
}
```

## Habits

- **Plan before every apply**, and read the destroys.
- Pin provider versions, and commit `.terraform.lock.hcl`.
- Do not edit resources by hand in the console: the next plan will try to undo it (drift).
- Keep secrets out of code: use variables, environment variables or a secret manager.
- Run `terraform destroy` at the end of a practice session so nothing keeps billing.
- Error `No valid credential sources`: check `aws sts get-caller-identity` and the region.

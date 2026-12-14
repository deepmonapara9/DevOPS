#!/usr/bin/env bash
# Print this EC2 instance's ID, region, AZ, type and public IP using IMDSv2.
# Run ON the instance. Needs no AWS credentials.
set -euo pipefail

IMDS="http://169.254.169.254/latest"
TOKEN=$(curl -sfX PUT "$IMDS/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 300") || {
  echo "Could not reach the instance metadata service. Are you on an EC2 instance?" >&2
  exit 1
}

meta() { curl -sf -H "X-aws-ec2-metadata-token: $TOKEN" "$IMDS/meta-data/$1" || echo "-"; }

for key in instance-id instance-type placement/region placement/availability-zone public-ipv4 local-ipv4; do
  printf '%-28s %s\n' "$key" "$(meta "$key")"
done

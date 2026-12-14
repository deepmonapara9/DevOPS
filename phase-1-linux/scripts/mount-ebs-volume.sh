#!/usr/bin/env bash
# Format (only if empty), mount and persist a new EBS volume, with the safety checks from day 1.
#
# Usage:   sudo ./mount-ebs-volume.sh <device> <mountpoint> [label]
# Example: sudo ./mount-ebs-volume.sh /dev/nvme1n1 /data labdata
#
# Always check `lsblk` first and pass the disk with the right size and NO mountpoint.
set -euo pipefail

DEVICE="${1:?usage: $0 <device> <mountpoint> [label]}"
MOUNTPOINT="${2:?usage: $0 <device> <mountpoint> [label]}"
LABEL="${3:-data}"

[[ $EUID -eq 0 ]] || { echo "Run with sudo." >&2; exit 1; }
[[ -b "$DEVICE" ]] || { echo "$DEVICE is not a block device. Check lsblk." >&2; exit 1; }

# 1. Refuse anything that is mounted or is the root disk.
if lsblk -no MOUNTPOINTS "$DEVICE" | grep -q .; then
  echo "$DEVICE (or a partition on it) is mounted. Refusing." >&2
  lsblk "$DEVICE"
  exit 1
fi

echo "Target disk:"
lsblk -o NAME,SIZE,TYPE,MOUNTPOINTS "$DEVICE"

# 2. Format only if the disk is empty ("data"). Never wipe an existing filesystem.
SIG=$(file -s "$DEVICE")
if [[ "$SIG" == "$DEVICE: data" ]]; then
  read -rp "Disk is empty. Format $DEVICE as ext4 (label '$LABEL')? [y/N] " ans
  [[ "$ans" == "y" ]] || { echo "Aborted."; exit 1; }
  mkfs.ext4 -L "$LABEL" "$DEVICE"
else
  echo "Existing filesystem found, not formatting: $SIG"
fi

# 3. Mount by UUID, persist in fstab with nofail.
UUID=$(blkid -s UUID -o value "$DEVICE")
[[ -n "$UUID" ]] || { echo "No UUID found on $DEVICE." >&2; exit 1; }
mkdir -p "$MOUNTPOINT"

if grep -q "$UUID" /etc/fstab; then
  echo "fstab already has an entry for UUID=$UUID"
else
  cp /etc/fstab "/etc/fstab.bak.$(date +%Y%m%d%H%M%S)"
  echo "UUID=$UUID  $MOUNTPOINT  ext4  defaults,nofail  0  2" >> /etc/fstab
  echo "Added to fstab: UUID=$UUID  $MOUNTPOINT  ext4  defaults,nofail  0  2"
fi

systemctl daemon-reload
mount -a

# 4. Verify the right DEVICE is on the mountpoint (the check missed on day 1).
MOUNTED_SRC=$(findmnt -no SOURCE "$MOUNTPOINT" || true)
if [[ "$MOUNTED_SRC" == "$DEVICE" ]]; then
  echo "OK: $DEVICE mounted on $MOUNTPOINT"
  df -h "$MOUNTPOINT"
  echo "Safe to test with: sudo reboot"
else
  echo "FAILED: $MOUNTPOINT shows '${MOUNTED_SRC:-nothing}', expected $DEVICE. Do NOT reboot. Check /etc/fstab." >&2
  exit 1
fi

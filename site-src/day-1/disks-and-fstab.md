# Adding a disk: EBS, mount and fstab

An EBS volume is a network disk you can attach to an instance. It lives on after the instance is stopped, which is why it is the right place for data.

## Steps

1. **Create** the volume in the **same availability zone** as the instance. A volume cannot attach across AZs.
2. **Attach** it in the console with a device name like `/dev/sdf`. Inside Linux it shows up as `nvme1n1`, because the hardware is presented as NVMe.
3. **Look**: `lsblk` lists disks. If the new one is missing, it is not attached yet.
4. **Check it is empty**: `sudo file -s /dev/nvme1n1` prints `data` for a blank disk.
5. **Format**: `sudo mkfs.ext4 -L labdata /dev/nvme1n1` creates the filesystem.
6. **Mount**: attach the filesystem to a folder.

```bash
lsblk
sudo file -s /dev/nvme1n1        # 'data' = empty, safe to format. A filesystem name = STOP
sudo mkfs.ext4 -L labdata /dev/nvme1n1
sudo mkdir /data
sudo mount /dev/nvme1n1 /data
df -h /data                      # confirm the size and device
```

!!! warning "Always check before formatting"
    `mkfs` erases the disk. The `file -s` check is the habit that stops you formatting a disk that already has data.

## Make the mount survive a reboot

A plain `mount` is forgotten at reboot. `/etc/fstab` lists what to mount at boot. Use the disk's **UUID**, not `/dev/nvme1n1`, because device names can change order between boots.

```bash
sudo blkid /dev/nvme1n1          # find the UUID
sudo nano /etc/fstab             # add the line below
```

```text
UUID=<the-uuid>  /data  ext4  defaults,nofail  0  2
```

| Column | Meaning |
|---|---|
| `UUID=<uuid>` | what to mount, by its permanent ID |
| `/data` | where to mount it |
| `ext4` | filesystem type |
| `defaults,nofail` | options. `nofail` = boot anyway if the disk is missing |
| `0` | dump flag, always 0 now |
| `2` | fsck order: 1 for the root disk, 2 for others |

`nofail` is safer than being locked out of SSH by a missing disk, but it has a side effect that matters on [Day 3](/day-3/backup-script/).

## Test before rebooting

```bash
sudo systemctl daemon-reload
sudo mount -a
df -h /data          # the device must be /dev/nvme1n1, NOT /dev/root
```

## The bug I hit

I wrote the fstab line **without `UUID=`** in front of the ID. `sudo mount -a` printed no error, but `df -h /data` showed `/dev/root` instead of the new disk, and I did not look. After a reboot `/data` was an empty folder on the root disk, and `nofail` let the server boot without complaint.

The fix:

```bash
sudo sed -i 's|^<uuid>|UUID=<uuid>|' /etc/fstab   # add the missing prefix
sudo systemctl daemon-reload && sudo mount -a && df -h /data
```

!!! note "Rule"
    After editing fstab, check the **device name in `df` output** before rebooting. "No error" does not mean "correct".

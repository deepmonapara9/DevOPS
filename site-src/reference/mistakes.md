# Mistakes log

Each of these cost time, and each taught more than the parts that worked.

| What happened | Cause | Lesson |
|---|---|---|
| Pasted lines after `sudo -iu` ran in the wrong shell and closed SSH | The new shell consumed some lines | One command at a time after anything that opens a shell |
| `/data` empty after a reboot | fstab line missing `UUID=`, and `mount -a` printed no error | Check `df -h /data` shows the right device before rebooting |
| `aws` not found on the server | The CLI is not installed there, and it should not be: no credentials live on the server | Know which of the three terminals you are in: my Mac, the server, the AWS web shell |
| `lsblk` did not show the new disk | The volume was created but not attached yet | Create, then attach, then look |
| nginx 403 | `www-data` could not traverse `/srv/app` | Need `x` on every folder in the path. Test with `sudo -u` |
| `setfacl: command not found` | The `acl` package is not installed by default | `sudo apt install -y acl` |
| Garbled dash in the page | No charset in the response | Tell the server the encoding: `charset utf-8;` |
| Test still showed the old header | The reload had not finished | Wait a second, then re-test |
| Bot usernames printed as "from" and "by" | A fixed `awk` column on lines of different shapes | Match with a pattern (`grep -oP`) |

## Account safety rules

- Never click **Activate advanced features** on AWS: it moves the account to the paid plan permanently.
- Never commit `.pem` files, `.env` files, AWS keys or Terraform state.
- The `.pem` key stays on my Mac and never goes on a server.
- Do not create an AWS Organization or Control Tower by hand: it can expire free credits.

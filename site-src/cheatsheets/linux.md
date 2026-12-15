# Linux cheatsheet

## Files and navigation

| Command | What it does |
|---|---|
| `pwd` | Print the current folder. |
| `ls -lah` | Long listing, hidden files, human-readable sizes. `-d` shows the folder itself. |
| `cd -`, `cd ~`, `cd ..` | Previous folder, home, parent. |
| `cp -r SRC DEST` | Copy; `-r` for folders. `-a` keeps permissions and times. |
| `mv SRC DEST` | Move or rename. |
| `rm FILE`, `rm -r DIR` | Delete. **No trash and no undo.** Never run `rm -rf` with a variable you have not echoed first. |
| `mkdir -p a/b/c` | Create nested folders. |
| `ln -s TARGET LINK` | Symbolic link (a shortcut). |
| `find / -name "*.conf" 2>/dev/null` | Find by name. Add `-type f`, `-mtime -1`, `-size +100M`, `-user www-data`. |
| `which CMD`, `type CMD` | Where a command lives. |
| `stat FILE`, `file FILE` | Detailed metadata, and what kind of file it is. |
| `du -sh *`, `df -h` | Size of each item here, and free space per filesystem. |

## Reading and searching text

| Command | What it does |
|---|---|
| `cat FILE`, `less FILE` | Print a file, or page through it (`q` to quit, `/word` to search). |
| `head -n 20`, `tail -n 20` | First or last lines. |
| `tail -f FILE` | Follow a log live. `Ctrl+C` to stop. |
| `grep -rn "text" DIR` | Search recursively with line numbers. `-i` ignore case, `-v` invert, `-E` regex, `-c` count. |
| `wc -l FILE` | Count lines. |
| `sort`, `uniq -c`, `sort -rn` | Sort, count repeats, sort by number descending. |
| `cut -d: -f1 /etc/passwd` | Take field 1 split on `:`. |
| `awk '{print $1}'` | Print the first whitespace-separated column. |
| `sed 's/old/new/g' FILE` | Replace text. `-i` edits the file in place. |
| `tr 'a-z' 'A-Z'` | Translate characters. |
| `xargs` | Turn input lines into arguments: `find . -name '*.log' \| xargs rm`. |
| `tee FILE` | Write to a file and to the screen. Use `sudo tee` to write a protected file. |

## Pipes and redirection

| Syntax | Meaning |
|---|---|
| `cmd1 \| cmd2` | Send cmd1's output into cmd2. |
| `> file`, `>> file` | Overwrite, or append. |
| `2> file`, `2>&1` | Redirect errors; send errors to the same place as output. |
| `cmd > /dev/null 2>&1` | Throw everything away. |
| `<<'EOF' ... EOF` | Here-document: feed several lines as input. Quote `'EOF'` to stop `$` expansion. |
| `$?` | Exit code of the last command. `0` means success. |
| `&&`, `\|\|` | Run the next only if the last succeeded, or only if it failed. |

## Processes

| Command | What it does |
|---|---|
| `ps aux`, `ps -ef` | Every process, with its user. |
| `ps -o user= -C nginx` | Which users run a named program. |
| `top`, `htop` | Live view of CPU and memory. |
| `pgrep -a NAME` | Find PIDs by name. |
| `kill PID`, `kill -9 PID` | Ask a process to stop, or force it. Try the first one first. |
| `pkill NAME` | Kill by name. |
| `command &`, `jobs`, `fg` | Run in the background, list jobs, bring back. |
| `nohup CMD &` | Keep running after you log out. |
| `lsof -i :80` | What is using port 80. |
| `ss -tulpn` | Listening ports and the program behind each. |

## System and resources

| Command | What it does |
|---|---|
| `uname -a`, `cat /etc/os-release` | Kernel and distribution. |
| `uptime`, `free -h`, `lscpu` | Load, memory, CPU. |
| `lsblk`, `df -h`, `mount` | Disks, space, mounts. |
| `dmesg -T \| tail` | Kernel messages: disk errors, out-of-memory kills. |
| `journalctl -u NAME -f` | Follow a service's log. `-p err` for errors only, `-b` since boot. |
| `systemctl status / start / stop / restart / reload / enable / disable NAME` | Control services. |
| `systemctl list-units --failed` | What is broken right now. |
| `sudo reboot`, `sudo shutdown -h now` | Restart, power off. |

## Packages (Debian and Ubuntu)

| Command | What it does |
|---|---|
| `sudo apt update` | Refresh the package list. Do this first. |
| `sudo apt install -y PKG` | Install. `-y` answers yes. |
| `sudo apt upgrade` | Upgrade installed packages. |
| `sudo apt remove PKG`, `apt purge PKG` | Remove, or remove with its config. |
| `apt search WORD`, `apt show PKG` | Find and inspect. |
| `dpkg -l \| grep PKG`, `dpkg -L PKG` | Is it installed, and which files it put on disk. |

## Archives and copying

| Command | What it does |
|---|---|
| `tar -czf out.tar.gz -C DIR NAME` | Create a gzip archive. |
| `tar -xzf in.tar.gz -C DEST` | Extract. |
| `tar -tzf in.tar.gz` | List contents without extracting. |
| `zip -r out.zip DIR`, `unzip in.zip` | Zip files. |
| `scp -i key.pem FILE user@host:/path` | Copy over SSH. Reverse the order to download. |
| `rsync -avz SRC/ user@host:DEST/` | Copy only what changed. Add `--delete` to mirror, and `--dry-run` first. |

## SSH

| Command | What it does |
|---|---|
| `ssh-keygen -t ed25519 -C "label"` | Create a key pair. The `.pub` file is the shareable half. |
| `ssh-copy-id user@host` | Install your public key on a server. |
| `chmod 400 key.pem` | Required: SSH refuses a key others can read. |
| `ssh -L 8080:localhost:80 user@host` | Tunnel: local port 8080 reaches the server's port 80. |
| `~/.ssh/config` | Save a shortcut: `Host lab`, `HostName ...`, `User ubuntu`, `IdentityFile ~/.ssh/key.pem`. Then `ssh lab`. |

!!! warning "Keep password login off"
    A server open to the internet is only safe over SSH if it accepts keys only. In `/etc/ssh/sshd_config` keep `PasswordAuthentication no`.

## Time-based jobs (cron)

```text
# m  h  dom mon dow  command
17 2 * * *   /home/deploy/backup.sh >> /home/deploy/backup.log 2>&1
```

`crontab -e` edits, `crontab -l` lists. Use absolute paths, because cron has almost no `PATH`. `*/5 * * * *` means every five minutes.

## Shell habits

| Syntax | Meaning |
|---|---|
| `Ctrl+R` | Search your command history. |
| `!!` | Repeat the last command: `sudo !!`. |
| `export VAR=value`, `env` | Set and list environment variables. |
| `echo $PATH` | Where the shell looks for commands. |
| `alias ll='ls -lah'` | A shortcut. Put it in `~/.bashrc` to keep it. |
| `man CMD`, `CMD --help`, `tldr CMD` | Documentation. |

# A garbled heading, and the bots

## The encoding bug

My page had an em dash in the heading, and the browser showed three odd characters instead of one.

The file is UTF-8, where that dash takes **3 bytes**. nginx sent `Content-Type: text/html` with no charset, and the page had no `<meta charset>`, so the browser guessed an older encoding and read each byte as a separate character.

```bash
curl -sI localhost | grep -i content-type    # text/html   (no charset)
```

Add `charset utf-8;` to the `server` block, test, reload, and check again:

```bash
sudo nginx -t && sudo systemctl reload nginx
curl -sI localhost | grep -i content-type    # text/html; charset=utf-8
```

Then hard-refresh the browser tab (Cmd+Shift+R on a Mac) so it does not reuse a cached copy.

## Bots find you in minutes

About ten minutes after I opened port 80, a stranger's address requested `/admin/config.php`, which does not exist on my server. It showed up in the error log. Any public IP is scanned constantly, and the logs are how you see it.

SSH gets the same treatment. To list the usernames bots try:

```bash
sudo journalctl -u ssh --since yesterday | grep -oP 'nvalid user \K\S+' | sort | uniq -c | sort -rn | head
```

!!! warning "Match by pattern, not by column"
    My first attempt used `awk '{print $8}'` and printed the words "from" and "by", because log lines have different shapes. Pull the field out with a pattern.

!!! note "Why SSH stays safe"
    SSH is open to the internet here, and that is only safe because Ubuntu accepts **keys only** and password login is off. Never turn password login on.

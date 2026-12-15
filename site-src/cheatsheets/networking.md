# Networking cheatsheet

## Inspect this machine

| Command | What it does |
|---|---|
| `ip a` | Interfaces and IP addresses. |
| `ip r` | Routing table: where traffic goes, including the default gateway. |
| `hostname -I` | Just the IP addresses. |
| `ss -tulpn` | Listening TCP and UDP ports, with the owning process. |
| `ss -tn state established` | Current connections. |
| `lsof -i :PORT` | What uses a port. |
| `cat /etc/resolv.conf` | Which DNS servers are used. |

## Test reachability

| Command | What it does |
|---|---|
| `ping -c 4 HOST` | Is it alive, and how slow. Some hosts block ping on purpose. |
| `traceroute HOST`, `mtr HOST` | The path, hop by hop. |
| `nc -zv HOST PORT` | Can I open a TCP connection to that port? |
| `curl -I URL` | Headers and status only. |
| `curl -v URL` | Everything, including the TLS handshake and request. |
| `telnet HOST PORT` | Same idea as `nc`, older. |

## DNS

| Command | What it does |
|---|---|
| `dig example.com` | Full DNS answer. |
| `dig +short example.com` | Just the address. |
| `dig MX example.com`, `dig TXT ...`, `dig NS ...` | Look up one record type. |
| `dig @8.8.8.8 example.com` | Ask a specific DNS server. |
| `nslookup example.com` | Older, simpler lookup. |

| Record | Meaning |
|---|---|
| A / AAAA | Name to an IPv4 / IPv6 address. |
| CNAME | Name is an alias of another name. |
| MX | Mail servers. |
| TXT | Free text: verification and SPF. |
| NS | Which servers are authoritative. |

DNS changes are cached for the record's TTL, so "it still shows the old IP" often just means waiting.

## curl, the HTTP workhorse

| Flag | Meaning |
|---|---|
| `-s` / `-S` | Silent / show errors even when silent. |
| `-L` | Follow redirects. |
| `-o FILE`, `-O` | Save to a file, or under the remote name. |
| `-X POST` | Choose the method. |
| `-H "Header: value"` | Add a header. Repeat for more. |
| `-d '{"a":1}'` | Request body. Pair with `-H "Content-Type: application/json"`. |
| `-u user:pass` | Basic auth. |
| `-k` | Skip TLS verification. **Testing only.** |
| `--max-time 5` | Give up after 5 seconds. |
| `-w '%{http_code}\n' -o /dev/null -s URL` | Print just the status code. |

## Ports worth knowing

| Port | Service |
|---|---|
| 22 | SSH |
| 53 | DNS |
| 80 / 443 | HTTP / HTTPS |
| 25 / 587 | SMTP mail |
| 3306 | MySQL |
| 5432 | PostgreSQL |
| 6379 | Redis |
| 27017 | MongoDB |
| 8080 | Common alternative HTTP port |
| 9090 / 9100 | Prometheus / node_exporter |
| 3000 | Grafana |

## HTTP status codes

| Range | Meaning | Examples |
|---|---|---|
| 2xx | Success | 200 OK, 201 Created, 204 No Content |
| 3xx | Redirect or cached | 301 moved, 302 temporary, 304 not modified |
| 4xx | The client is wrong | 400 bad request, 401 not logged in, 403 forbidden, 404 not found, 429 too many requests |
| 5xx | The server is wrong | 500 error, 502 bad gateway, 503 unavailable, 504 gateway timeout |

A **502/504** from a reverse proxy usually means the app behind it is down or slow, not the proxy.

## CIDR and subnets

| CIDR | Addresses | Typical use |
|---|---|---|
| /32 | 1 | A single host |
| /28 | 16 | Tiny subnet |
| /24 | 256 | A common subnet |
| /16 | 65,536 | A whole VPC |
| /8 | 16,777,216 | Huge |

Private ranges: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`. A cloud provider reserves a few addresses in every subnet. `0.0.0.0/0` means "the whole internet", and in a firewall rule it means "anyone".

## Firewalls

| Tool | Example |
|---|---|
| ufw (Ubuntu) | `sudo ufw allow 22/tcp`, `sudo ufw enable`, `sudo ufw status` |
| iptables | `sudo iptables -L -n`, the low-level layer under most firewalls |
| Cloud security group | Stateful allow-list on the instance: if you allow a request in, the reply is allowed out |

!!! note "Allow SSH before enabling a firewall"
    Turning on `ufw` without an SSH rule locks you out of the server.

## TLS and certificates

| Command | What it does |
|---|---|
| `openssl s_client -connect host:443 -servername host` | See the certificate a server presents. |
| `echo \| openssl s_client -connect host:443 2>/dev/null \| openssl x509 -noout -dates` | When it expires. |
| `sudo certbot --nginx -d example.com` | Get and install a free Let's Encrypt certificate. |

## The request path in one line

Browser asks DNS for an IP, opens TCP to port 443, completes the TLS handshake, sends an HTTP request, the load balancer or reverse proxy forwards it to an app, and the app may query a database. When something fails, find **which hop** by testing each one: `dig`, then `nc -zv`, then `curl -v`, then the app's own logs.

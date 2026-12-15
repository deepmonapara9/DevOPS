# Monitoring cheatsheet

## What to watch: the golden signals

| Signal | Question | Example |
|---|---|---|
| Latency | How long do requests take? Track slow ones separately. | p95 response time |
| Traffic | How much demand is there? | requests per second |
| Errors | How many requests fail? | 5xx rate |
| Saturation | How full is the busiest resource? | CPU, memory, disk, queue depth |

Two helpful shortcuts: **RED** for services (Rate, Errors, Duration) and **USE** for machines (Utilisation, Saturation, Errors).

| Term | Meaning |
|---|---|
| SLI | A measured indicator, such as "share of requests under 300 ms". |
| SLO | The target for it, such as "99.9% over 30 days". |
| Error budget | How much failure the SLO still allows. |
| Alert | A page that needs a human **now**. Everything else belongs on a dashboard. |

## Prometheus

Prometheus **pulls** (scrapes) metrics over HTTP at `/metrics` on a schedule and stores them as time series.

```yaml
# prometheus.yml
global:
  scrape_interval: 15s
rule_files:
  - alerts.yml
scrape_configs:
  - job_name: prometheus
    static_configs:
      - targets: ["localhost:9090"]
  - job_name: node
    static_configs:
      - targets: ["10.0.1.5:9100", "10.0.1.6:9100"]
```

| Metric type | Meaning | Example |
|---|---|---|
| Counter | Only goes up, resets on restart | `http_requests_total` |
| Gauge | Goes up and down | `node_memory_MemAvailable_bytes` |
| Histogram | Counts in buckets, used for percentiles | `http_request_duration_seconds_bucket` |
| Summary | Pre-computed quantiles | rarely needed |

`node_exporter` (port 9100) exposes machine metrics. Apps expose their own through a client library. Targets show up at `http://HOST:9090/targets`: if one is `DOWN`, start there.

## PromQL

| Query | Meaning |
|---|---|
| `up` | 1 if the target was scraped successfully, 0 if not. |
| `up == 0` | Which targets are down. |
| `rate(http_requests_total[5m])` | Requests per second over 5 minutes. **Always `rate()` a counter.** |
| `sum by (status) (rate(http_requests_total[5m]))` | Per-second rate grouped by status. |
| `sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))` | Error ratio. |
| `histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))` | 95th percentile latency. |
| `100 - avg by (instance) (rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100` | CPU used, percent. |
| `(1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes) * 100` | Memory used, percent. |
| `(1 - node_filesystem_avail_bytes{mountpoint="/"} / node_filesystem_size_bytes{mountpoint="/"}) * 100` | Disk used, percent. |
| `predict_linear(node_filesystem_avail_bytes[6h], 24*3600) < 0` | Disk will fill within a day. |
| `{label="x"}`, `{label!="x"}`, `{label=~"a.*"}` | Label matchers: equal, not equal, regex. |

## Alert rules

```yaml
# alerts.yml
groups:
  - name: basics
    rules:
      - alert: InstanceDown
        expr: up == 0
        for: 2m
        labels: { severity: page }
        annotations:
          summary: "{{ $labels.instance }} is down"
      - alert: DiskAlmostFull
        expr: (1 - node_filesystem_avail_bytes{mountpoint="/"} / node_filesystem_size_bytes{mountpoint="/"}) > 0.85
        for: 10m
        labels: { severity: ticket }
```

`for:` waits so a short blip does not wake anyone. **Alertmanager** receives alerts and groups them, silences them, and routes them to email, Slack or a pager. Alert on **symptoms users feel** (errors, latency), and keep cause-level checks (CPU, disk) for dashboards or ticket-level alerts.

## Grafana

| Task | How |
|---|---|
| Connect data | Connections, Data sources, add Prometheus with its URL (`http://prometheus:9090`). |
| Build a panel | Dashboard, Add visualization, write a PromQL query. |
| Reuse a dashboard | Import by ID from grafana.com. "Node Exporter Full" is a common one. |
| Make it reusable | Add a variable such as `$instance` and use `{instance="$instance"}` in queries. |
| Alerts | Grafana can alert on any panel query, or use Prometheus and Alertmanager. |

## Logs

| Tool | Use |
|---|---|
| `journalctl -u NAME -f`, `-p err`, `--since "1 hour ago"` | systemd services on one machine. |
| `docker logs -f NAME`, `kubectl logs -f POD` | Containers. |
| Loki with Grafana, or an ELK stack | Searchable logs across many machines. |
| CloudWatch Logs | AWS-native: `aws logs tail GROUP --follow`. |

Log as **structured JSON** with a request ID, so one request can be followed across services. Never log passwords, tokens or personal data.

## Health checks

| Check | Meaning |
|---|---|
| Liveness | "Is the process stuck? Restart it." |
| Readiness | "Can it take traffic right now?" |
| Synthetic (blackbox) | An external probe hitting your public URL like a user would. |

## Quick checklist for a new service

1. Expose `/metrics` and a `/health` endpoint.
2. Add it to a Prometheus scrape config and confirm it is `UP`.
3. Build a dashboard of the four golden signals.
4. Add 2 or 3 alerts that mean a user is hurting.
5. Practice the failure: stop the service and check that the alert fires.

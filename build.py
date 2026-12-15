"""Build the docs site: site-src/*.md -> site/ (static HTML, no runtime dependencies)."""
import html, json, pathlib, re, shutil
import markdown

SRC, OUT = pathlib.Path("site-src"), pathlib.Path("site")
NAV = [
    ("Start", [("index", "Overview")]),
    ("Day 1: users and disks", [("day-1/users-and-permissions", "Users and permissions"), ("day-1/disks-and-fstab", "Disks and fstab")]),
    ("Day 2: services and logs", [("day-2/nginx-and-logs", "nginx and logs"), ("day-2/403-forbidden", "The 403 Forbidden"), ("day-2/charset-and-bots", "Charset and bots")]),
    ("Day 3: automation", [("day-3/backup-script", "Backup script")]),
    ("DevOps cheatsheets", [("cheatsheets/index", "Overview"), ("cheatsheets/linux", "Linux"), ("cheatsheets/bash", "Bash scripting"), ("cheatsheets/networking", "Networking"), ("cheatsheets/git", "Git and GitHub"), ("cheatsheets/docker", "Docker"), ("cheatsheets/kubernetes", "Kubernetes"), ("cheatsheets/aws", "AWS"), ("cheatsheets/terraform", "Terraform"), ("cheatsheets/cicd", "CI/CD"), ("cheatsheets/ansible", "Ansible"), ("cheatsheets/monitoring", "Monitoring")]),
    ("Reference", [("reference/cheatsheet", "Lab cheatsheet"), ("reference/mistakes", "Mistakes log"), ("reference/whats-next", "What is next")]),
]
FLAT = [(s, t, g) for g, items in NAV for s, t in items]
url = lambda slug: "/" + (slug[:-5] if slug.endswith("index") else slug + "/")

TEMPLATE = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} | DevOps notes</title><meta name="description" content="{desc}">
<script>try{{var t=localStorage.getItem('theme');if(!t)t=matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';document.documentElement.setAttribute('data-theme',t)}}catch(e){{}}</script>
<link rel="stylesheet" href="/assets/style.css"></head><body>
<header class="top"><button class="icon" id="menu" aria-label="Menu">&#9776;</button>
<a class="brand" href="/">DevOps <span>notes</span></a><div class="sp"></div>
<div class="search"><input id="q" type="search" placeholder="Search the notes" autocomplete="off"><kbd>/</kbd><div class="results" id="results"></div></div>
<button class="icon" id="theme" aria-label="Toggle theme" title="Toggle light/dark"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button></header>
<div class="layout"><nav class="side">{nav}</nav>
<main><article><div class="crumb">{group}</div>{body}</article>
<div class="pn">{prev}{next}</div>
<p class="foot">Phase 1: Linux on EC2. Written while learning; updated as the lab progresses.</p></main>
<aside class="toc"><h5>On this page</h5><div id="toc-list"></div></aside></div>
<script src="/assets/app.js"></script></body></html>"""

def nav_html(cur):
    out = []
    for g, items in NAV:
        is_cur = any(sl == cur for sl, _ in items)
        out.append(f'<details class="grp" data-g="{html.escape(g)}"{" open data-cur=1" if is_cur else ""}><summary>{html.escape(g)}</summary>')
        for sl, t in items:
            out.append(f'<a href="{url(sl)}"{" class=cur" if sl == cur else ""}>{html.escape(t)}</a>')
        out.append("</details>")
    return "".join(out)

def strip(h):
    h = re.sub(r"<pre.*?</pre>", lambda m: " " + re.sub(r"<[^>]+>", "", m.group(0)) + " ", h, flags=re.S)
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h))).strip()

if OUT.exists():
    shutil.rmtree(OUT)
(OUT / "assets").mkdir(parents=True)
for f in (SRC / "assets").iterdir():
    shutil.copy(f, OUT / "assets" / f.name)

index = []
for i, (slug, title, group) in enumerate(FLAT):
    md = (SRC / f"{slug}.md").read_text()
    body = markdown.markdown(md, extensions=["fenced_code", "tables", "toc", "admonition", "attr_list"])
    body = body.replace("\\|", "|")  # table cells need \\| in source; show a plain pipe
    prev = f'<a href="{url(FLAT[i-1][0])}"><small>Previous</small>{html.escape(FLAT[i-1][1])}</a>' if i else "<span></span>"
    nxt = f'<a class="nx" href="{url(FLAT[i+1][0])}"><small>Next</small>{html.escape(FLAT[i+1][1])}</a>' if i < len(FLAT) - 1 else ""
    text = strip(body)
    page = TEMPLATE.format(title=html.escape(title), desc=html.escape(text[:150]), nav=nav_html(slug), group=html.escape(group), body=body, prev=prev, next=nxt)
    dest = OUT / f"{slug}.html" if slug.endswith("index") else OUT / slug / "index.html"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(page)
    index.append({"title": title, "url": url(slug), "text": text})

(OUT / "search.json").write_text(json.dumps(index))
(OUT / "404.html").write_text(TEMPLATE.format(title="Not found", desc="Page not found", nav=nav_html(""), group="404", body="<h1>Page not found</h1><p>Try the sidebar or search, or go back to the <a href='/'>overview</a>.</p>", prev="<span></span>", next=""))
print(f"built {len(FLAT)} pages")

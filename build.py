"""Build the docs site: site-src/*.md -> site/ (static HTML, no runtime dependencies).
Sidebar structure and styling follow the shadcn/ui Sidebar component (groups, menu buttons,
collapsible items with sub-menus, icon-collapse mode, rail)."""
import html, json, pathlib, re, shutil
import markdown

SRC, OUT = pathlib.Path("site-src"), pathlib.Path("site")

# (group label, [item]); item = {title, icon, slug} or {title, icon, children: [(slug, title)]}
NAV = [
    ("Lab notes", [
        {"title": "Overview", "icon": "house", "slug": "index"},
        {"title": "Day 1: users and disks", "icon": "hard-drive", "children": [
            ("day-1/users-and-permissions", "Users and permissions"), ("day-1/disks-and-fstab", "Disks and fstab")]},
        {"title": "Day 2: services and logs", "icon": "activity", "children": [
            ("day-2/nginx-and-logs", "nginx and logs"), ("day-2/403-forbidden", "The 403 Forbidden"),
            ("day-2/charset-and-bots", "Charset and bots")]},
        {"title": "Day 3: automation", "icon": "clock", "children": [("day-3/backup-script", "Backup script")]},
    ]),
    ("DevOps cheatsheets", [
        {"title": "Overview", "icon": "book-open", "slug": "cheatsheets/index"},
        {"title": "Systems", "icon": "terminal", "children": [
            ("cheatsheets/linux", "Linux"), ("cheatsheets/bash", "Bash scripting"), ("cheatsheets/networking", "Networking")]},
        {"title": "Code and delivery", "icon": "git-branch", "children": [
            ("cheatsheets/git", "Git and GitHub"), ("cheatsheets/cicd", "CI/CD")]},
        {"title": "Containers", "icon": "box", "children": [
            ("cheatsheets/docker", "Docker"), ("cheatsheets/kubernetes", "Kubernetes")]},
        {"title": "Cloud and infrastructure", "icon": "cloud", "children": [
            ("cheatsheets/aws", "AWS"), ("cheatsheets/terraform", "Terraform"), ("cheatsheets/ansible", "Ansible")]},
        {"title": "Observability", "icon": "chart", "children": [("cheatsheets/monitoring", "Monitoring")]},
    ]),
    ("Reference", [
        {"title": "Lab cheatsheet", "icon": "file-text", "slug": "reference/cheatsheet"},
        {"title": "Mistakes log", "icon": "triangle-alert", "slug": "reference/mistakes"},
        {"title": "What is next", "icon": "flag", "slug": "reference/whats-next"},
        {"title": "Components", "icon": "component", "slug": "reference/components"},
    ]),
]

ICONS = {  # lucide icon paths
    "chevron": '<path d="m9 18 6-6-6-6"/>',
    "panel": '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>',
    "house": '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    "hard-drive": '<path d="M22 12H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><path d="M6 16h.01"/><path d="M10 16h.01"/>',
    "activity": '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    "clock": '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    "book-open": '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    "terminal": '<path d="M12 19h8"/><path d="m4 17 6-6-6-6"/>',
    "square-terminal": '<path d="m7 11 2-2-2-2"/><path d="M11 13h4"/><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>',
    "git-branch": '<path d="M6 3v12"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
    "box": '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    "cloud": '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    "chart": '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    "file-text": '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    "triangle-alert": '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    "flag": '<path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/>',
    "search": '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    "component": '<path d="M15.536 11.293a1 1 0 0 0 0 1.414l2.376 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414l-2.377-2.376a1 1 0 0 0-1.414 0z"/><path d="M2.297 11.293a1 1 0 0 0 0 1.414l2.377 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414L6.088 8.916a1 1 0 0 0-1.414 0z"/><path d="M8.916 17.912a1 1 0 0 0 0 1.414l2.377 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z"/><path d="M8.916 4.674a1 1 0 0 0 0 1.414l2.377 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z"/>',
    "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
}
def svg(name, cls="i"):
    return f'<svg class="{cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONS[name]}</svg>'

url = lambda slug: "/" + (slug[:-5] if slug.endswith("index") else slug + "/")
E = html.escape

# flat reading order with breadcrumb trail
FLAT = []
for group, items in NAV:
    for it in items:
        if "slug" in it:
            FLAT.append((it["slug"], it["title"], [group, it["title"]]))
        else:
            for sl, t in it["children"]:
                FLAT.append((sl, t, [group, it["title"], t]))

TEMPLATE = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} | DevOps notes</title><meta name="description" content="{desc}">
<script>try{{var d=document.documentElement,t=localStorage.getItem('theme');if(!t||t==='system')t=matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';d.setAttribute('data-theme',t);if(localStorage.getItem('sidebar')==='collapsed')d.setAttribute('data-sidebar','collapsed')}}catch(e){{}}</script>
<link rel="stylesheet" href="/assets/style.css"><link rel="stylesheet" href="/assets/components.css"></head><body>
<div class="scrim" id="scrim"></div>
<aside class="sidebar" id="sidebar">
<div class="sb-header"><a class="menu-btn lg" href="/" data-tip="DevOps notes"><span class="logo">{logo}</span><span class="txt"><b>DevOps notes</b><small>Phase 1: Linux on EC2</small></span></a></div>
<div class="sb-content">{nav}</div>
<div class="sb-footer"><div class="menu-btn lg" data-tip="devops-journey"><span class="avatar">DJ</span><span class="txt"><b>devops-journey</b><small>Phase 1, Day 3 in progress</small></span></div></div>
<button class="sb-rail" id="rail" type="button" aria-label="Toggle sidebar" title="Toggle sidebar (Cmd+B)"></button>
</aside>
<div class="inset">
<header class="topbar"><button class="icon-btn" id="trigger" type="button" aria-label="Toggle sidebar" title="Toggle sidebar (Cmd+B)">{panel}</button><span class="sep"></span>
<nav class="crumbs" aria-label="Breadcrumb">{crumbs}</nav><div class="sp"></div>
<button class="search-btn" id="q" type="button" data-palette aria-label="Search the notes">{search}<span>Search the notes</span><kbd class="kbd">Ctrl K</kbd></button>

<button class="icon-btn" id="theme" type="button" aria-label="Toggle theme" aria-label="Theme">{sun}</button></header>
<div class="cols"><main><article>{body}</article>
<div class="pn">{prev}{next}</div>
<p class="foot">Phase 1: Linux on EC2. Written while learning; updated as the lab progresses.</p></main>
<aside class="toc"><h5>On this page</h5><div id="toc-list"></div></aside></div>
</div>
<script src="/assets/app.js"></script><script src="/assets/components.js"></script></body></html>"""

def nav_html(cur):
    out = []
    for group, items in NAV:
        out.append(f'<div class="grp"><div class="grp-label">{E(group)}</div><ul class="menu">')
        for it in items:
            if "slug" in it:
                active = it["slug"] == cur
                out.append(f'<li><a class="menu-btn{" active" if active else ""}" href="{url(it["slug"])}" data-tip="{E(it["title"])}"{" aria-current=page" if active else ""}>{svg(it["icon"])}<span class="txt">{E(it["title"])}</span></a></li>')
            else:
                is_cur = any(sl == cur for sl, _ in it["children"])
                out.append(f'<li class="coll" data-key="{E(it["title"])}" data-state="{"open" if is_cur else "closed"}"{" data-cur=1" if is_cur else ""}>'
                           f'<button type="button" class="menu-btn" data-tip="{E(it["title"])}" aria-expanded="{"true" if is_cur else "false"}">{svg(it["icon"])}<span class="txt">{E(it["title"])}</span>{svg("chevron", "i chev")}</button>'
                           f'<div class="sub-wrap"><ul class="menu-sub">')
                for sl, t in it["children"]:
                    out.append(f'<li><a class="sub-btn{" active" if sl == cur else ""}" href="{url(sl)}"{" aria-current=page" if sl == cur else ""}>{E(t)}</a></li>')
                out.append("</ul></div></li>")
        out.append("</ul></div>")
    return "".join(out)

def crumbs_html(trail):
    parts = [f"<span>{E(p)}</span>" for p in trail[:-1]] + [f'<b aria-current="page">{E(trail[-1])}</b>']
    return '<i>/</i>'.join(parts)

def strip(h):
    h = re.sub(r"<pre.*?</pre>", lambda m: " " + re.sub(r"<[^>]+>", "", m.group(0)) + " ", h, flags=re.S)
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h))).strip()

def page(title, desc, cur, trail, body, prev="<span></span>", nxt=""):
    return TEMPLATE.format(title=E(title), desc=E(desc), nav=nav_html(cur), crumbs=crumbs_html(trail), body=body, prev=prev,
                           next=nxt, logo=svg("square-terminal", "i logo-i"), panel=svg("panel"), sun=svg("sun"), search=svg("search"))

if OUT.exists():
    shutil.rmtree(OUT)
(OUT / "assets").mkdir(parents=True)
for f in (SRC / "assets").iterdir():
    shutil.copy(f, OUT / "assets" / f.name)

index = []
for i, (slug, title, trail) in enumerate(FLAT):
    raw = SRC / f"{slug}.html"
    if raw.exists():  # hand-written HTML page (the components showcase)
        body = re.sub(r"<(h[23])>(.*?)</\\1>", lambda m: f'<{m.group(1)} id="{re.sub(r"[^a-z0-9]+", "-", re.sub(r"<[^>]+>", "", m.group(2)).lower()).strip("-")}">{m.group(2)}</{m.group(1)}>', raw.read_text())
    else:
        md = (SRC / f"{slug}.md").read_text()
        body = markdown.markdown(md, extensions=["fenced_code", "tables", "toc", "admonition", "attr_list"])
    body = body.replace("\\|", "|")  # table cells need \| in the source; show a plain pipe
    prev = f'<a href="{url(FLAT[i-1][0])}"><small>Previous</small>{E(FLAT[i-1][1])}</a>' if i else "<span></span>"
    nxt = f'<a class="nx" href="{url(FLAT[i+1][0])}"><small>Next</small>{E(FLAT[i+1][1])}</a>' if i < len(FLAT) - 1 else ""
    text = strip(body)
    dest = OUT / f"{slug}.html" if slug.endswith("index") else OUT / slug / "index.html"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(page(title, text[:150], slug, trail, body, prev, nxt))
    index.append({"title": title, "url": url(slug), "text": text})

(OUT / "search.json").write_text(json.dumps(index))
(OUT / "404.html").write_text(page("Not found", "Page not found", "", ["Not found"],
    "<div class='empty'><div class='icon-tile'>" + svg("search") + "</div><h3>Page not found</h3><p>Try the sidebar or press Ctrl+K to search.</p><a class='btn btn-outline' href='/'>Back to the overview</a></div>"))
print(f"built {len(FLAT)} pages")

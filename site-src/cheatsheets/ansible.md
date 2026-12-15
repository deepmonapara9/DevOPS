# Ansible cheatsheet

Ansible configures servers over SSH from your laptop. There is no agent to install. You describe the **desired state**, and Ansible changes only what differs (this property is called **idempotence**: running twice is safe).

## Inventory

```ini
# inventory.ini
[web]
web1 ansible_host=203.0.113.10
web2 ansible_host=203.0.113.11

[db]
db1 ansible_host=203.0.113.20

[all:vars]
ansible_user=ubuntu
ansible_ssh_private_key_file=~/.ssh/key.pem
```

## Ad-hoc commands

| Command | What it does |
|---|---|
| `ansible all -i inventory.ini -m ping` | Can I reach and log in to every host? |
| `ansible web -i inventory.ini -m command -a "uptime"` | Run a command on a group. |
| `ansible web -i inventory.ini -b -m apt -a "name=nginx state=present update_cache=yes"` | Install a package (`-b` = become root). |
| `ansible web -i inventory.ini -b -m service -a "name=nginx state=restarted"` | Restart a service. |
| `ansible all -m setup -a "filter=ansible_distribution*"` | Gather facts about hosts. |

## A playbook

```yaml
# site.yml
- name: Configure web servers
  hosts: web
  become: true
  vars:
    app_dir: /srv/app/site
  tasks:
    - name: Install nginx
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: Create the site folder
      ansible.builtin.file:
        path: "{{ app_dir }}"
        state: directory
        owner: deploy
        mode: "0755"

    - name: Deploy the page
      ansible.builtin.copy:
        src: files/index.html
        dest: "{{ app_dir }}/index.html"
        mode: "0644"
      notify: Reload nginx

    - name: Ensure nginx is running and enabled
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true

  handlers:
    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded
```

| Concept | Meaning |
|---|---|
| Play | A set of tasks applied to a group of hosts. |
| Task | One call to a module. |
| Module | A unit of work: `apt`, `copy`, `file`, `service`, `user`, `template`, `lineinfile`, `git`, `command`. |
| Handler | Runs once at the end, only if a task that `notify`-ed it changed something. |
| Variable | `{{ name }}`, from `vars`, files, inventory or facts. |
| Template | A Jinja2 file (`.j2`) rendered per host with variables. |
| Role | A reusable folder layout of tasks, templates, defaults and handlers. |

## Running playbooks

| Command | What it does |
|---|---|
| `ansible-playbook -i inventory.ini site.yml` | Run it. |
| `--check` | Dry run: report what would change. |
| `--diff` | Show file changes. Pair with `--check`. |
| `-l web1` | Limit to a host or group. |
| `-t tag` | Run only tagged tasks. |
| `-K` | Ask for the sudo password. |
| `-v`, `-vvv` | More detail when debugging. |
| `--syntax-check` | Validate the YAML without running. |
| `ansible-inventory -i inventory.ini --list` | Show how Ansible reads your inventory. |
| `ansible-doc MODULE` | Documentation for a module. |

## Secrets and roles

| Command | What it does |
|---|---|
| `ansible-vault create secrets.yml` | Create an encrypted file. |
| `ansible-vault edit secrets.yml`, `view`, `encrypt`, `decrypt` | Work with it. |
| `ansible-playbook site.yml --ask-vault-pass` | Provide the password at run time. |
| `ansible-galaxy init myrole` | Create a role skeleton. |
| `ansible-galaxy install NAME` | Install a community role. |

## Gotchas

- Prefer a module (`apt`, `file`, `copy`) over `command` or `shell`: modules are idempotent, and raw commands are not unless you add `creates:` or `when:`.
- YAML is strict about indentation, and a value starting with `{{` must be quoted.
- "Permission denied" usually needs `become: true`. "UNREACHABLE" is SSH: test with plain `ssh` first.
- Do not commit vault passwords or private keys.

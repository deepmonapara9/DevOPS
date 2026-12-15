# Docker cheatsheet

An **image** is a read-only template (code plus its dependencies). A **container** is a running instance of an image. A **registry** (Docker Hub, ECR) stores images.

## Run containers

| Command | What it does |
|---|---|
| `docker run hello-world` | Pull if needed, run, exit. |
| `docker run -d --name web -p 8080:80 nginx` | Detached, named, host port 8080 to container port 80. |
| `docker run --rm -it ubuntu bash` | Interactive shell, deleted on exit. |
| `docker run -e KEY=value IMAGE` | Set an environment variable. |
| `docker run -v $(pwd)/data:/data IMAGE` | Bind-mount a host folder. |
| `docker run -v myvol:/data IMAGE` | Use a named volume that outlives the container. |
| `docker run --network NAME IMAGE` | Attach to a network. |
| `docker run --restart unless-stopped IMAGE` | Restart after a crash or reboot. |
| `docker run --memory 256m --cpus 0.5 IMAGE` | Limit resources. |

## Inspect and manage

| Command | What it does |
|---|---|
| `docker ps`, `docker ps -a` | Running containers, or all including stopped. |
| `docker logs -f NAME` | Follow a container's output. `--tail 100` for the last lines. |
| `docker exec -it NAME sh` | Open a shell inside a running container. |
| `docker stop NAME`, `docker start NAME`, `docker restart NAME` | Control it. |
| `docker rm NAME`, `docker rm -f NAME` | Remove (force removes a running one). |
| `docker inspect NAME` | Full JSON: IP, mounts, env, health. |
| `docker stats` | Live CPU and memory. |
| `docker top NAME` | Processes inside. |
| `docker cp NAME:/path ./local` | Copy files out (or in). |
| `docker port NAME` | Show published ports. |

## Images

| Command | What it does |
|---|---|
| `docker images` | List local images. |
| `docker pull nginx:1.27` | Download a specific version. |
| `docker build -t myapp:1.0 .` | Build from the `Dockerfile` in this folder. |
| `docker tag myapp:1.0 USER/myapp:1.0` | Add another name. |
| `docker push USER/myapp:1.0` | Upload to a registry. |
| `docker rmi IMAGE` | Delete an image. |
| `docker history IMAGE` | See the layers and their sizes. |
| `docker login`, `docker logout` | Registry credentials. |

## Clean up

| Command | What it does |
|---|---|
| `docker system df` | What is using disk. |
| `docker container prune`, `docker image prune` | Remove stopped containers, dangling images. |
| `docker system prune -a` | **Removes all unused images and containers.** Read the prompt. |
| `docker volume ls`, `docker volume rm NAME` | Volumes hold data: removing one deletes it. |

## Dockerfile

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
USER nobody
CMD ["python", "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

| Instruction | Meaning |
|---|---|
| `FROM` | Base image. Pin a version, never `latest`. |
| `WORKDIR` | Folder for later instructions. |
| `COPY`, `ADD` | Copy files in. Prefer `COPY`. |
| `RUN` | Run a command at **build** time. Each one makes a layer. |
| `ENV`, `ARG` | Runtime variable, build-time variable. |
| `EXPOSE` | Documents a port. It does not publish it. |
| `USER` | Run as a non-root user. |
| `CMD` | Default command, easy to override. |
| `ENTRYPOINT` | The fixed program, with `CMD` as its default arguments. |
| `HEALTHCHECK` | How Docker tests the container is healthy. |

**Layer caching:** put what changes least first. Copying `requirements.txt` and installing before copying the rest means code edits do not reinstall every dependency.

### Multi-stage build

```dockerfile
FROM golang:1.23 AS build
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -o /app .

FROM gcr.io/distroless/static
COPY --from=build /app /app
ENTRYPOINT ["/app"]
```

The final image holds only the binary, not the compiler, so it is small and has less to attack.

### .dockerignore

```text
.git
node_modules
*.pem
.env
```

## Docker Compose

```yaml
services:
  web:
    build: .
    ports: ["8000:8000"]
    environment:
      DATABASE_URL: postgres://app:secret@db:5432/app
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:16
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: app
    volumes: ["dbdata:/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      retries: 5
volumes:
  dbdata:
```

| Command | What it does |
|---|---|
| `docker compose up -d` | Create and start everything. |
| `docker compose up -d --build` | Rebuild images first. |
| `docker compose ps`, `docker compose logs -f web` | Status and logs. |
| `docker compose exec web sh` | Shell in a service. |
| `docker compose down` | Stop and remove. Add `-v` to **delete volumes** too. |

Containers on one Compose network reach each other by **service name** (`db`), not `localhost`.

## Habits that prevent trouble

- Pin image versions. Run as a non-root user. Keep images small (`-slim`, `alpine`, distroless).
- Never bake secrets into an image: anyone with the image can read its layers. Pass them at run time.
- A container's filesystem disappears with it. Keep data in volumes.
- One main process per container. Log to stdout and stderr so `docker logs` works.
- "It exited immediately": run `docker logs NAME`, and check `docker ps -a` for the exit code. 137 usually means killed for memory.

# Kubernetes cheatsheet

## The objects

| Object | What it is |
|---|---|
| Pod | One or more containers that run together. The smallest unit. Pods are disposable. |
| Deployment | Keeps N identical pods running, and handles rolling updates and rollbacks. |
| ReplicaSet | What a Deployment uses to keep the count right. |
| Service | A stable address and load balancer in front of pods. Types: ClusterIP, NodePort, LoadBalancer. |
| Ingress | HTTP routing from outside (hosts and paths) to Services. |
| ConfigMap, Secret | Configuration, and sensitive configuration (base64, not encrypted by default). |
| Namespace | A virtual cluster inside the cluster, for separating teams or apps. |
| PersistentVolume, PersistentVolumeClaim | Storage, and a request for storage. |
| StatefulSet, DaemonSet, Job, CronJob | Ordered pods with identity, one pod per node, run to completion, scheduled run. |
| Node | A machine that runs pods. |

The control plane (API server, scheduler, controller manager, etcd) decides what should run. The kubelet on each node makes it so.

## Local practice

| Command | What it does |
|---|---|
| `kind create cluster --name lab` | A cluster inside Docker on your own machine. |
| `kind delete cluster --name lab` | Remove it. |
| `minikube start` | Another local option. |

A local cluster costs nothing, unlike a managed one on a cloud account.

## kubectl: look

| Command | What it does |
|---|---|
| `kubectl config get-contexts` | Which clusters you can talk to. |
| `kubectl config use-context NAME` | Switch. **Check this before destructive commands.** |
| `kubectl get pods`, `get pods -o wide` | List, with node and IP. |
| `kubectl get pods -A` | Across every namespace. |
| `kubectl get all -n NAME` | Most object types in a namespace. |
| `kubectl get pods -w` | Watch for changes. |
| `kubectl get pod NAME -o yaml` | The full object. |
| `kubectl describe pod NAME` | Details plus the **Events** at the bottom. Read these first. |
| `kubectl logs NAME`, `-f`, `--previous` | Logs. `--previous` shows the last crashed container. |
| `kubectl logs NAME -c CONTAINER` | A specific container in a pod. |
| `kubectl top pods`, `top nodes` | CPU and memory (needs metrics-server). |
| `kubectl explain pod.spec.containers` | Built-in field documentation. |
| `kubectl get events --sort-by=.lastTimestamp` | What just happened. |

## kubectl: change

| Command | What it does |
|---|---|
| `kubectl apply -f FILE.yaml` | Create or update from a file. The normal way. |
| `kubectl apply -f DIR/` | Everything in a folder. |
| `kubectl delete -f FILE.yaml`, `delete pod NAME` | Remove. |
| `kubectl create deployment web --image=nginx --replicas=2` | Quick create. |
| `kubectl expose deployment web --port=80` | Make a Service. |
| `kubectl scale deployment web --replicas=5` | Change the count. |
| `kubectl set image deployment/web nginx=nginx:1.27` | Update the image. |
| `kubectl rollout status deployment/web` | Wait for an update. |
| `kubectl rollout undo deployment/web` | Roll back. |
| `kubectl rollout history deployment/web` | Past revisions. |
| `kubectl rollout restart deployment/web` | Restart all pods gradually. |
| `kubectl port-forward svc/web 8080:80` | Reach a service from your laptop. |
| `kubectl exec -it POD -- sh` | Shell in a pod. |
| `kubectl run tmp --rm -it --image=busybox -- sh` | A throwaway pod for testing. |
| `kubectl label pod NAME env=dev` | Add a label. |
| `kubectl cordon NODE`, `drain NODE` | Stop scheduling to a node, then evict its pods. |
| `kubectl -n NAME ...` | Run any command in a namespace. `-n` is worth aliasing. |
| `kubectl apply -f x.yaml --dry-run=client -o yaml` | Preview without changing anything. |

## A Deployment and a Service

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 2
  selector:
    matchLabels: { app: web }
  template:
    metadata:
      labels: { app: web }
    spec:
      containers:
        - name: web
          image: nginx:1.27
          ports: [{ containerPort: 80 }]
          resources:
            requests: { cpu: 100m, memory: 64Mi }
            limits: { memory: 128Mi }
          readinessProbe:
            httpGet: { path: /, port: 80 }
          livenessProbe:
            httpGet: { path: /, port: 80 }
            initialDelaySeconds: 10
---
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector: { app: web }
  ports: [{ port: 80, targetPort: 80 }]
```

The Service finds pods by **label**, so `selector` must match the pod template's labels exactly. A mismatch gives a Service with no endpoints.

| Field | Why it matters |
|---|---|
| `requests` | What the scheduler reserves for the pod. |
| `limits` | A hard ceiling. Over the memory limit means the pod is killed (`OOMKilled`). |
| readiness probe | Pod receives traffic only when this passes. |
| liveness probe | The pod is restarted when this fails. |

## Debugging by status

| Status | Usual cause | First move |
|---|---|---|
| `Pending` | No node has enough CPU or memory, or the volume is unbound | `describe pod`, read Events |
| `ImagePullBackOff` | Wrong image name or tag, or missing registry credentials | Check the image string and the pull secret |
| `CrashLoopBackOff` | The app starts and dies | `logs --previous` |
| `OOMKilled` | Memory over the limit | Raise the limit or fix the leak |
| `Running` but 0/1 ready | Readiness probe failing | `describe`, test the probe path |
| Service gives no response | Selector does not match labels, or wrong `targetPort` | `kubectl get endpoints NAME` |

## Config and secrets

```bash
kubectl create configmap app-config --from-literal=MODE=prod
kubectl create secret generic db --from-literal=password='s3cret'
kubectl get secret db -o jsonpath='{.data.password}' | base64 -d
```

Reference them with `envFrom`, `env.valueFrom` or a mounted volume. A Secret is only base64-encoded, so anyone who can read it can decode it. Never commit one to Git.

## Helm

| Command | What it does |
|---|---|
| `helm repo add NAME URL`, `helm repo update` | Add and refresh a chart repository. |
| `helm search repo NAME` | Find a chart. |
| `helm install RELEASE CHART -f values.yaml` | Install with your settings. |
| `helm upgrade --install RELEASE CHART` | Install or update. |
| `helm list`, `helm uninstall RELEASE` | See and remove releases. |
| `helm template RELEASE CHART` | Render the YAML without installing. |

## Useful setup

```bash
alias k=kubectl
source <(kubectl completion bash)
export do="--dry-run=client -o yaml"
```

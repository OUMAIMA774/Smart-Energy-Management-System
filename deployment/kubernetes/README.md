# Kubernetes Manifests Directory

This directory contains Kubernetes manifests for deploying SEMS in production.

## Structure

```
kubernetes/
├── namespace/
│   └── namespace.yml
├── configmaps/
│   ├── app-config.yml
│   └── logging-config.yml
├── secrets/
│   └── db-secrets.yml
├── deployments/
│   ├── auth-service.yml
│   ├── ingestion-service.yml
│   ├── analytics-service.yml
│   ├── alert-service.yml
│   ├── gateway.yml
│   ├── config-service.yml
│   └── eureka-server.yml
├── services/
│   ├── auth-service-svc.yml
│   ├── ingestion-service-svc.yml
│   ├── analytics-service-svc.yml
│   ├── alert-service-svc.yml
│   ├── gateway-svc.yml
│   ├── config-service-svc.yml
│   └── eureka-server-svc.yml
├── hpa/
│   ├── auth-service-hpa.yml
│   ├── ingestion-service-hpa.yml
│   ├── analytics-service-hpa.yml
│   └── alert-service-hpa.yml
├── ingress/
│   └── ingress.yml
└── databases/
    ├── postgres-pvc.yml
    ├── postgres-deployment.yml
    ├── mongodb-pvc.yml
    ├── mongodb-deployment.yml
    └── redis-deployment.yml
```

## Deployment Steps

### 1. Create Namespace

```bash
kubectl apply -f namespace/namespace.yml
```

### 2. Create Secrets

```bash
# Create secrets (use your own values)
kubectl create secret generic db-credentials \
  --from-literal=username=sems \
  --from-literal=password=YOUR_PASSWORD \
  -n sems-prod
```

### 3. Deploy Databases

```bash
kubectl apply -f databases/
```

### 4. Deploy Infrastructure Services

```bash
kubectl apply -f deployments/eureka-server.yml
kubectl apply -f services/eureka-server-svc.yml

kubectl apply -f deployments/config-service.yml
kubectl apply -f services/config-service-svc.yml

kubectl apply -f deployments/gateway.yml
kubectl apply -f services/gateway-svc.yml
```

### 5. Deploy Business Services

```bash
kubectl apply -f deployments/
kubectl apply -f services/
```

### 6. Apply HPA (Horizontal Pod Autoscalers)

```bash
kubectl apply -f hpa/
```

### 7. Create Ingress

```bash
kubectl apply -f ingress/ingress.yml
```

## Monitoring

```bash
# Check pods status
kubectl get pods -n sems-prod

# Check services
kubectl get svc -n sems-prod

# Check HPA
kubectl get hpa -n sems-prod

# View logs
kubectl logs -f <pod-name> -n sems-prod
```

## Scaling

```bash
# Manual scaling
kubectl scale deployment auth-service --replicas=5 -n sems-prod

# Check HPA status
kubectl describe hpa auth-service-hpa -n sems-prod
```

## Cleanup

```bash
# Delete all resources
kubectl delete namespace sems-prod
```

## Notes

- Ensure persistent volumes are backed up
- Use secrets for sensitive data
- Configure resource requests and limits
- Enable pod disruption budgets for HA
- Configure network policies for security

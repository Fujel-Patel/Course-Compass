# CI/CD Pipeline Sketch

## Pipeline Stages

1.  **Code Commit:** Triggered on push to `main` or pull request.
2.  **Lint & Type Check:** Run `npm run lint` and `npm run typecheck` to ensure code quality and type safety.
3.  **Unit & Integration Tests:** Run automated tests (e.g., using Jest or Vitest).
4.  **Build:** Build the Docker image for the application.
5.  **Push:** Push the Docker image to a container registry (e.g., Docker Hub, AWS ECR, Google Container Registry).
6.  **Deploy:** Deploy the new container to the server (e.g., using SSH, Kubernetes, or a managed service like AWS App Runner or Vercel).

## Tools Used

- **Source Control:** GitHub
- **CI Platform:** GitHub Actions
- **Containerization:** Docker
- **Monitoring:** Sentry (for error tracking), Prometheus/Grafana (for performance)
- **Hosting:** Linux Server with Nginx as reverse proxy and PM2 for process management (or Docker Compose).

## Example GitHub Action Workflow (.github/workflows/ci-cd.yml)

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Install dependencies
        run: npm ci
      - name: Lint
        run: npm run lint
      - name: Typecheck
        run: npm run typecheck

  build-and-deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Build Docker image
        run: docker build -t course-compass:latest .
      # Add steps to push and deploy
```

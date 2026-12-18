# Build Docker Images Locally

This project now uses GitHub's automatic Docker image builds. If you are pulling an image released by the project and do not need to build your own, you can skip this guide.

If you have modified the source code and want to deploy it with `docker`, follow these steps:

## 1. Prepare the Environment

Install Docker:
```bash
sudo apt-get install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

## 2. Build the Images

After changing the code, follow these steps to build new images:

Prepare your `username` and `new version`.
- `username` is your registered `Docker Hub` username, for example, `xiaozhi`. If you do not plan to push to `Docker Hub`, you can choose any value.
- `new version` is the version tag for the image you build, such as `1.2.3`. Choose your own tag or use a date (for example, `20260609`) to distinguish it from the currently running version and make it easy to identify when it was built. Do not reuse the version currently running on your machine.

From the `xiaozhi-esp32-server` project root, build the server and web images:

```bash
cd /path/to/project-root

# Build the server image
docker build -f Dockerfile-server -t your-username/xiaozhi-esp32-server:your-new-version .

# Build the web image
docker build -f Dockerfile-web -t your-username/xiaozhi-esp32-server-web:your-new-version .

```

## 3. Update the Docker Compose Configuration

```bash
cd main/xiaozhi-server
```

Edit `docker-compose_all.yml` and replace the image versions with the ones you just built:

```yaml
services:
  xiaozhi-esp32-server:
    image: your-username/xiaozhi-esp32-server:your-new-version   # Replace with your image address
    ...

  xiaozhi-esp32-server-web:
    image: your-username/xiaozhi-esp32-server-web:your-new-version   # Replace with your image address
    ...
```

## 4. Restart the Services

```bash
# Stop the old containers
docker compose -f docker-compose_all.yml down

# Start the new containers
docker compose -f docker-compose_all.yml up -d
```

## 5. Verify

Check the logs to confirm the services started successfully:

```bash
# View the server logs
docker logs -f -n 50 xiaozhi-esp32-server

# View the web logs
docker logs -f -n 50 xiaozhi-esp32-server-web
```

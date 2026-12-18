# MCP Endpoint Deployment Guide

This guide has three parts:
- 1. Deploying the MCP endpoint service
- 2. Configuring the MCP endpoint for a full-module deployment
- 3. Configuring the MCP endpoint for a single-module deployment

# 1. Deploy the MCP Endpoint Service

## Step 1: Download the MCP Endpoint Source Code

Open the [MCP endpoint project](https://github.com/xinnan-tech/mcp-endpoint-server) in a browser.

Find the green `Code` button on the page and click it. Then click `Download ZIP`.

Download the source code archive and extract it on your computer. The extracted directory may be named `mcp-endpoint-server-main`; rename it to `mcp-endpoint-server`.

## Step 2: Start the Program
This is a simple project, and running it with Docker is recommended. If you prefer to run it from source, see [this page](https://github.com/xinnan-tech/mcp-endpoint-server/blob/main/README_dev.md). The Docker instructions follow:

```
# Change to the project source root
cd mcp-endpoint-server

# Clear the cache
docker compose -f docker-compose.yml down
docker stop mcp-endpoint-server
docker rm mcp-endpoint-server
docker rmi ghcr.nju.edu.cn/xinnan-tech/mcp-endpoint-server:latest

# Start the Docker container
docker compose -f docker-compose.yml up -d
# View the logs
docker logs -f mcp-endpoint-server
```

The logs should now include output similar to this:
```
250705 INFO-=====The following are the MCP endpoint addresses for the control panel / single-module deployment====
250705 INFO-Control panel MCP configuration: http://172.22.0.2:8004/mcp_endpoint/health?key=abc
250705 INFO-Single-module MCP endpoint: ws://172.22.0.2:8004/mcp_endpoint/mcp/?token=def
250705 INFO-=====Choose the address for your deployment; do not share it with anyone======
```

Copy both endpoint addresses:

Since you are using Docker, do not use the addresses above directly.

Since you are using Docker, do not use the addresses above directly.

Since you are using Docker, do not use the addresses above directly.

Copy the addresses into a draft first, and find your computer's LAN IP address. For example, if your computer's LAN IP is `192.168.1.25`, change the original addresses:
```
Control panel MCP configuration: http://172.22.0.2:8004/mcp_endpoint/health?key=abc
Single-module MCP endpoint: ws://172.22.0.2:8004/mcp_endpoint/mcp/?token=def
```
to:
```
Control panel MCP configuration: http://192.168.1.25:8004/mcp_endpoint/health?key=abc
Single-module MCP endpoint: ws://192.168.1.25:8004/mcp_endpoint/mcp/?token=def
```

After updating the addresses, open the `Control panel MCP configuration` address directly in a browser. If you see output similar to the following, it worked:
```
{"result":{"status":"success","connections":{"tool_connections":0,"robot_connections":0,"total_connections":0}},"error":null,"id":null,"jsonrpc":"2.0"}
```

Keep both `endpoint addresses`; you will need them in the next step.

# 2. Configure the MCP Endpoint for a Full-Module Deployment
First, enable the MCP endpoint feature. In the control panel, click `Parameter Dictionary` at the top, then choose the `System Feature Configuration` page from the dropdown menu. Check `MCP Endpoint` and click `Save Configuration`. The `MCP Endpoint` feature will then appear on the `Role Configuration` page when you click `Edit Functions`.

For a full-module deployment, sign in to the control panel with an administrator account, click `Parameter Dictionary` at the top, and select `Parameter Management`.

Search for the `server.mcp_endpoint` parameter; its value should be `null`.
Click **Edit**, paste the `Control panel MCP configuration` address from the previous step into `Parameter Value`, and save.

If it saves successfully, you can check the result in an agent. If it does not, the control panel cannot reach the MCP endpoint, likely because of a network firewall or an incorrect LAN IP address.

# 3. Configure the MCP Endpoint for a Single-Module Deployment

For a single-module deployment, open your `data/.config.yaml` configuration file.
Search for `mcp_endpoint`; if it is not present, add it. For example:
```
server:
  websocket: ws://your-ip-or-domain:port/xiaozhi/v1/
  http_port: 8002
log:
  log_level: INFO

# Add other configuration here if needed.

mcp_endpoint: your-MCP-endpoint-websocket-address
```
Paste the `Single-module MCP endpoint` address from the [Deploy the MCP Endpoint Service](#1-deploy-the-mcp-endpoint-service) section into `mcp_endpoint`. For example:

```
server:
  websocket: ws://your-ip-or-domain:port/xiaozhi/v1/
  http_port: 8002
log:
  log_level: INFO

# Add other configuration here if needed.

mcp_endpoint: ws://192.168.1.25:8004/mcp_endpoint/mcp/?token=def
```

After configuration, starting the single-module service should produce logs similar to these:
```
250705[__main__]-INFO-Initialize component: vad success SileroVAD
250705[__main__]-INFO-Initialize component: asr success FunASRServer
250705[__main__]-INFO-OTA endpoint:          http://192.168.1.25:8002/xiaozhi/ota/
250705[__main__]-INFO-Vision analysis endpoint: http://192.168.1.25:8002/mcp/vision/explain
250705[__main__]-INFO-MCP endpoint:           ws://192.168.1.25:8004/mcp_endpoint/mcp/?token=abc
250705[__main__]-INFO-WebSocket address:      ws://192.168.1.25:8000/xiaozhi/v1/
250705[__main__]-INFO-=======The address above uses the WebSocket protocol; do not open it in a browser=======
250705[__main__]-INFO-To test WebSocket, start the digital-human module and use the browser-based interactive test
250705[__main__]-INFO-=============================================================
```

If the logs include an `MCP endpoint` line with an address like `ws://192.168.1.25:8004/mcp_endpoint/mcp/?token=abc`, the configuration succeeded.


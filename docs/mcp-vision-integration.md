# Vision Model Guide
This guide has two parts:
- Part 1: Enable vision models in a single-module `xiaozhi-server` deployment
- Part 2: Enable vision models in a full-module deployment

Before enabling vision models, prepare the following:
- A device with a camera and camera-call functionality implemented in Xia Ge's repository, such as the `Lichuang Shizhanpai ESP32-S3 development board`.
- Device firmware version 1.6.6 or later.
- A working basic conversation module.

## Enable Vision Models in a Single-Module `xiaozhi-server` Deployment

### Step 1: Check the Network
Vision models use port 8003 by default.

For Docker deployments, check whether `8003` is listed in `docker-compose.yml`. If not, update to the latest `docker-compose.yml`.

For source deployments, confirm that the firewall allows traffic on port `8003`.

### Step 2: Select a Vision Model
Open `data/.config.yaml` and set `selected_module.VLLM` to a vision model. The project currently supports vision models with an `openai`-type API; `ChatGLMVLLM` is one such compatible model.

```
selected_module:
  VAD: ..
  ASR: ..
  LLM: ..
  VLLM: ChatGLMVLLM
  TTS: ..
  Memory: ..
  Intent: ..
```

If you use `ChatGLMVLLM` as the vision model, first sign in to [Zhipu AI](https://bigmodel.cn/usercenter/proj-mgmt/apikeys) and obtain an API key. You can reuse an existing key.

Add the following to your configuration file, or set your `api_key` if the entry already exists:

```
VLLM:
  ChatGLMVLLM:
    api_key: your-api-key
```

### Step 3: Start the `xiaozhi-server` Service
For a source deployment, start the service with:
```
python app.py
```
For a Docker deployment, restart the container:
```
docker restart xiaozhi-esp32-server
```

After startup, the logs should look similar to this:

```
2025-06-01 **** - OTA endpoint:           http://192.168.4.7:8003/xiaozhi/ota/
2025-06-01 **** - Vision analysis endpoint:        http://192.168.4.7:8003/mcp/vision/explain
2025-06-01 **** - WebSocket address:       ws://192.168.4.7:8000/xiaozhi/v1/
2025-06-01 **** - =======The address above uses the WebSocket protocol; do not open it in a browser=======
2025-06-01 **** - To test WebSocket, start the digital-human module and use the browser-based interactive test
2025-06-01 **** - =============================================================
```

After startup, open the `Vision analysis endpoint` URL from the logs in a browser. What does it return? If you are on Linux without a browser, run:
```
curl -i your-vision-analysis-endpoint
```

The response should look like this:
```
MCP Vision interface is working. Vision explanation endpoint: http://xxxx:8003/mcp/vision/explain
```

For a public or Docker deployment, make sure to update this setting in `data/.config.yaml`:
```
server:
  vision_explain: http://your-ip-or-domain:port/mcp/vision/explain
```

The vision explanation endpoint is sent to the device. The device cannot access a LAN-only address or an internal Docker address.

For example, if your public IP address is `111.111.111.111`, set `vision_explain` as follows:

```
server:
  vision_explain: http://111.111.111.111:8003/mcp/vision/explain
```

If the MCP Vision endpoint is running and you can open the configured `vision explanation endpoint` in a browser, continue to the next step.

### Step 4: Wake the Device and Enable the Camera

Tell the device, "Open the camera and tell me what you see."

Check the `xiaozhi-server` logs for errors.


## Enable Vision Models in a Full-Module Deployment

### Step 1: Check the Network
Vision models use port 8003 by default.

For Docker deployments, check whether `8003` is mapped in `docker-compose_all.yml`. If not, update to the latest `docker-compose_all.yml`.

For source deployments, confirm that the firewall allows traffic on port `8003`.

### Step 2: Check Your Configuration File

Open `data/.config.yaml` and check whether its structure matches `data/config_from_api.yaml`. If not, or if any settings are missing, add them.

### Step 3: Configure the Vision Model API Key

First sign in to [Zhipu AI](https://bigmodel.cn/usercenter/proj-mgmt/apikeys) and obtain an API key. You can reuse an existing key.

Sign in to the `control panel`, click `Model Configuration` in the top menu, then click `Vision Large Language Models` in the left sidebar. Find `VLLM_ChatGLMVLLM`, click **Edit**, enter your key in `API Key`, and save.

After saving, open the agent you want to test and click `Configure Role`. Check that `Vision Large Language Model (VLLM)` is set to the model you just configured, then save.

### Step 4: Start the `xiaozhi-server` Module
For a source deployment, start the service with:
```
python app.py
```
For a Docker deployment, restart the container:
```
docker restart xiaozhi-esp32-server
```

After startup, the logs should look similar to this:

```
2025-06-01 **** - Vision analysis endpoint:        http://192.168.4.7:8003/mcp/vision/explain
2025-06-01 **** - WebSocket address:       ws://192.168.4.7:8000/xiaozhi/v1/
2025-06-01 **** - =======The address above uses the WebSocket protocol; do not open it in a browser=======
2025-06-01 **** - To test WebSocket, start the digital-human module and use the browser-based interactive test
2025-06-01 **** - =============================================================
```

After startup, open the `Vision analysis endpoint` URL from the logs in a browser. What does it return? If you are on Linux without a browser, run:
```
curl -i your-vision-analysis-endpoint
```

The response should look like this:
```
MCP Vision interface is working. Vision explanation endpoint: http://xxxx:8003/mcp/vision/explain
```

For a public or Docker deployment, make sure to update this setting in `data/.config.yaml`:
```
server:
  vision_explain: http://your-ip-or-domain:port/mcp/vision/explain
```

The vision explanation endpoint is sent to the device. The device cannot access a LAN-only address or an internal Docker address.

For example, if your public IP address is `111.111.111.111`, set `vision_explain` as follows:

```
server:
  vision_explain: http://111.111.111.111:8003/mcp/vision/explain
```

If the MCP Vision endpoint is running and you can open the configured `vision explanation endpoint` in a browser, continue to the next step.

### Step 5: Wake the Device and Enable the Camera

Tell the device, "Open the camera and tell me what you see."

Check the `xiaozhi-server` logs for errors.

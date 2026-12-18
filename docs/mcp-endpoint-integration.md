# MCP Endpoint Usage Guide

This guide uses Xia Ge's open-source MCP calculator as an example to show how to connect a custom MCP service to your endpoint.

This guide assumes that the `xiaozhi-server` MCP endpoint feature is enabled. If it is not, enable it by following [this guide](./mcp-endpoint-enable.md).

# Connect a Simple MCP Feature, Such as a Calculator, to an Agent

### For a full-module deployment
In the control panel, open Agent Management and click `Configure Role`. Click the `Edit Functions` button to the right of `Intent Recognition`.

Click this button. At the bottom of the dialog, you will find `MCP Endpoint`, which should display this agent's `MCP endpoint address`. Next, we will add an MCP-based calculator feature to this agent.

You will need this `MCP endpoint address` shortly.

### For a single-module deployment
If you have added the MCP endpoint address to the configuration file, starting the single-module service should produce logs similar to these:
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

The address shown on the `MCP endpoint` log line, such as `ws://192.168.1.25:8004/mcp_endpoint/mcp/?token=abc`, is your `MCP endpoint address`.

You will need this `MCP endpoint address` shortly.

## Step 1: Download Xia Ge's MCP Calculator Project

Open Xia Ge's [calculator project](https://github.com/78/mcp-calculator) in a browser.

Find the green `Code` button on the page and click it. Then click `Download ZIP`.

Download the source code archive and extract it on your computer. The extracted directory may be named `mcp-calculator-main`; rename it to `mcp-calculator`. Then use the command line to enter the project directory and install dependencies.


```bash
# Change to the project directory
cd mcp-calculator

conda remove -n mcp-calculator --all -y
conda create -n mcp-calculator python=3.10 -y
conda activate mcp-calculator

pip install -r requirements.txt
```

## Step 2: Start the Service

Before starting, copy the MCP endpoint address from the agent in your control panel.

For example, the MCP address for my agent is:
```
ws://192.168.1.25:8004/mcp_endpoint/mcp/?token=abc
```

Set the environment variable:

```bash
export MCP_ENDPOINT=ws://192.168.1.25:8004/mcp_endpoint/mcp/?token=abc
```

Then start the program:

```bash
python mcp_pipe.py calculator.py
```

### For a control-panel deployment
After starting the service, return to the control panel and refresh the MCP connection status. You should see the list of added features.

### For a single-module deployment
After a device connects, logs similar to these indicate that the connection succeeded:

```
250705 -INFO-Initializing MCP endpoint: wss://2662r3426b.vicp.fun/mcp_e
250705 -INFO-Sending MCP endpoint initialization message
250705 -INFO-MCP endpoint connected
250705 -INFO-MCP endpoint initialized successfully
250705 -INFO-Universal tool handler initialized
250705 -INFO-MCP endpoint server info: name=Calculator, version=1.9.4
250705 -INFO-Number of tools supported by MCP endpoint: 1
250705 -INFO-All MCP endpoint tools retrieved; client is ready
250705 -INFO-Tool cache refreshed
250705 -INFO-Currently supported functions: [ 'get_time', 'get_lunar', 'play_music', 'get_weather', 'handle_exit_intent', 'calculator']
```
If the list includes `'calculator'`, the device can call the calculator tool based on intent recognition.
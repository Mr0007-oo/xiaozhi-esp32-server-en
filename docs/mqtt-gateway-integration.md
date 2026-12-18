# MQTT Gateway Deployment Guide

The `xiaozhi-esp32-server` project can be adapted to work with Xia Ge's open-source [xiaozhi-mqtt-gateway](https://github.com/78/xiaozhi-mqtt-gateway) project, enabling MQTT+UDP connections for Xiaozhi hardware.
This guide has three parts. Follow the relevant sections for your full-module or single-module deployment:
- Part 1: Deploy the MQTT gateway
- Part 2: Connect Xiaozhi hardware over MQTT+UDP with a full-module deployment
- Part 3: Connect Xiaozhi hardware over MQTT+UDP with a single-module `xiaozhi-server` deployment

## Preparation
Get your `xiaozhi-server` `mqtt-websocket` address. Add `?from=mqtt_gateway` to your existing `websocket` address to create the `mqtt-websocket` address.

1. For a source deployment, the `mqtt-websocket` address is:
```
ws://127.0.0.1:8000/xiaozhi/v1/?from=mqtt_gateway
```

2. For a Docker deployment, the `mqtt-websocket` address is:
```
ws://your-host-LAN-IP:8000/xiaozhi/v1/?from=mqtt_gateway
```

## Important

For a server deployment, make sure ports `1883`, `8884`, and `8007` are open to external traffic. Use `UDP` for port `8884` and `TCP` for the other ports.

For a server deployment, make sure ports `1883`, `8884`, and `8007` are open to external traffic. Use `UDP` for port `8884` and `TCP` for the other ports.

For a server deployment, make sure ports `1883`, `8884`, and `8007` are open to external traffic. Use `UDP` for port `8884` and `TCP` for the other ports.


## Part 1: Deploy the MQTT Gateway

1. Clone the [adapted xiaozhi-mqtt-gateway project](https://github.com/xinnan-tech/xiaozhi-mqtt-gateway.git):
```bash
git clone https://ghfast.top/https://github.com/xinnan-tech/xiaozhi-mqtt-gateway.git
cd xiaozhi-mqtt-gateway
```

2. Install dependencies:
```bash
npm install
npm install -g pm2
```

3. Configure `config.json`:
```bash
cp config/mqtt.json.example config/mqtt.json
```

4. Edit `config/mqtt.json` and replace the `chat_servers` value with the `mqtt-websocket` address from the [Preparation](#preparation) section. For example, a source-deployed `xiaozhi-server` uses:

``` 
{
    "production": {
        "chat_servers": [
            "ws://127.0.0.1:8000/xiaozhi/v1/?from=mqtt_gateway"
        ]
    },
    "debug": false,
    "max_mqtt_payload_size": 8192,
    "mcp_client": {
        "capabilities": {
        },
        "client_info": {
            "name": "xiaozhi-mqtt-client",
            "version": "1.0.0"
        },
        "max_tools_count": 128
    }
}
```
5. Create a `.env` file in the project root and set these environment variables:
```
PUBLIC_IP=your-ip         # Server public IP
MQTT_PORT=1883            # MQTT server port
UDP_PORT=8884             # UDP server port
API_PORT=8007             # Management API port
MQTT_SIGNATURE_KEY=test   # MQTT signature key
SERVER_SECRET=Te1st12134  # Server secret; match the control panel's (server.secret) or xiaozhi-server's (server.auth_key) value
```
Make sure `PUBLIC_IP` matches your actual public IP address. If you have a domain name, use it instead.

`MQTT_SIGNATURE_KEY` is used to authenticate MQTT connections. Choose a strong key, preferably at least eight characters long and containing both uppercase and lowercase letters. You will need this key again later.

- Do not use a weak key such as `123456` or `test`.
- Do not use a weak key such as `123456` or `test`.
- Do not use a weak key such as `123456` or `test`.

`SERVER_SECRET` is used to generate authentication information for WebSocket connections.

1. For a full-module deployment, if `server.auth.enabled` is set to `true` in the control panel's parameter management, `SERVER_SECRET` must match the control panel's `server.secret`.

2. For a single-module deployment, if `server.auth.enabled` is set to `true` in the configuration file, `SERVER_SECRET` must match the configuration file's `server.auth_key`.


6. Start the MQTT gateway
```
# Start the service
pm2 start ecosystem.config.js

# View the logs
pm2 logs xz-mqtt
```

The following logs indicate that the MQTT gateway started successfully:
```
0|xz-mqtt  | 2025-09-11T12:14:48: MQTT server listening on port 1883
0|xz-mqtt  | 2025-09-11T12:14:48: UDP server listening on x.x.x.x:8884
```

To restart the MQTT gateway, run:
```
pm2 restart xz-mqtt
```

## Part 2: Connect Xiaozhi Hardware over MQTT+UDP with a Full-Module Deployment

Check the version number at the bottom of the control panel home page. Your control panel must be version `0.7.7` or later; otherwise, upgrade it.

1. In the control panel, click `Parameter Management` at the top and search for `server.mqtt_gateway`. Click **Edit** and enter the `PUBLIC_IP` + `:` + `MQTT_PORT` values from your `.env` file, for example:
```
192.168.0.7:1883
```
2. In the control panel, click `Parameter Management`, search for `server.mqtt_signature_key`, click **Edit**, and enter the `MQTT_SIGNATURE_KEY` value from your `.env` file.

3. In the control panel, click `Parameter Management`, search for `server.udp_gateway`, click **Edit**, and enter the `PUBLIC_IP` + `:` + `UDP_PORT` values from your `.env` file, for example:
```
192.168.0.7:8884
```
4. In the control panel, click `Parameter Management`, search for `server.mqtt_manager_api`, click **Edit**, and enter the `PUBLIC_IP` + `:` + `API_PORT` values from your `.env` file, for example:
```
192.168.0.7:8007
```

After completing the configuration above, use `curl` to verify that your OTA endpoint returns the MQTT configuration. Replace `http://localhost:8002/xiaozhi/ota/` below with your OTA endpoint:
```
curl 'http://localhost:8002/xiaozhi/ota/' \
  -H 'Content-Type: application/json' \
  -H 'Client-Id: 7b94d69a-9808-4c59-9c9b-704333b38aff' \
  -H 'Device-Id: 11:22:33:44:55:66' \
  --data-raw $'{\n  "application": {\n    "version": "1.0.1",\n    "elf_sha256": "1"\n  },\n  "board": {\n    "mac": "11:22:33:44:55:66"\n  }\n}'
```

If the response includes the `mqtt` configuration, the setup succeeded. For example:

```
{"server_time":{"timestamp":1757567894012,"timeZone":"Asia/Shanghai","timezone_offset":480},"activation":{"code":"460609","message":"http://xiaozhi.server.com\n460609","challenge":"11:22:33:44:55:66"},"firmware":{"version":"1.0.1","url":"http://xiaozhi.server.com:8002/xiaozhi/otaMag/download/NOT_ACTIVATED_FIRMWARE_THIS_IS_A_INVALID_URL"},"websocket":{"url":"ws://192.168.4.23:8000/xiaozhi/v1/"},"mqtt":{"endpoint":"192.168.0.7:1883","client_id":"GID_default@@@11_22_33_44_55_66@@@7b94d69a-9808-4c59-9c9b-704333b38aff","username":"eyJpcCI6IjA6MDowOjA6MDowOjA6MSJ9","password":"Y8XP9xcUhVIN9OmbCHT9ETBiYNE3l3Z07Wk46wV9PE8=","publish_topic":"device-server","subscribe_topic":"devices/p2p/11_22_33_44_55_66"}}
```

The MQTT information is delivered through the OTA endpoint, so once you have confirmed that the device can connect to the server's OTA endpoint, restart and wake the device.

After waking the device, check the mqtt-gateway logs for a successful connection:
```
pm2 logs xz-mqtt
```

## Part 3: Connect Xiaozhi Hardware over MQTT+UDP with a Single-Module `xiaozhi-server` Deployment

Open your `data/.config.yaml` file. Under `server`, find `mqtt_gateway` and enter the `PUBLIC_IP` + `:` + `MQTT_PORT` values from your `.env` file, for example:
```
192.168.0.7:1883
```
Under `server`, find `mqtt_signature_key` and enter the `MQTT_SIGNATURE_KEY` value from your `.env` file.

Under `server`, find `udp_gateway` and enter the `PUBLIC_IP` + `:` + `UDP_PORT` values from your `.env` file, for example:
```
192.168.0.7:8884
```

After completing the configuration above, use `curl` to verify that your OTA endpoint returns the MQTT configuration. Replace `http://localhost:8002/xiaozhi/ota/` below with your OTA endpoint:
```
curl 'http://localhost:8002/xiaozhi/ota/' \
  -H 'Device-Id: 11:22:33:44:55:66' \
  --data-raw $'{\n  "application": {\n    "version": "1.0.1",\n    "elf_sha256": "1"\n  },\n  "board": {\n    "mac": "11:22:33:44:55:66"\n  }\n}'
```

If the response includes the `mqtt` configuration, the setup succeeded. For example:
```
{"server_time":{"timestamp":1758781561083,"timeZone":"GMT+08:00","timezone_offset":480},"activation":{"code":"527111","message":"http://xiaozhi.server.com\n527111","challenge":"11:22:33:44:55:66"},"firmware":{"version":"1.0.1","url":"http://xiaozhi.server.com:8002/xiaozhi/otaMag/download/NOT_ACTIVATED_FIRMWARE_THIS_IS_A_INVALID_URL"},"websocket":{"url":"ws://192.168.1.15:8000/xiaozhi/v1/"},"mqtt":{"endpoint":"192.168.1.15:1883","client_id":"GID_default@@@11_22_33_44_55_66@@@11_22_33_44_55_66","username":"eyJpcCI6IjE5Mi4xNjguMS4xNSJ9","password":"fjAYs49zTJecWqJ3jBt+kqxVn/x7vkXRAc85ak/va7Y=","publish_topic":"device-server","subscribe_topic":"devices/p2p/11_22_33_44_55_66"}}
```

The MQTT information is delivered through the OTA endpoint, so once you have confirmed that the device can connect to the server's OTA endpoint, restart and wake the device.

After waking the device, check the mqtt-gateway logs for a successful connection:
```
pm2 logs xz-mqtt
```

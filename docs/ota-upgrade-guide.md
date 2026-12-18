# Automatic Firmware OTA Upgrade Guide for Single-Module Deployments

This guide explains how to configure automatic firmware OTA upgrades for a **single-module deployment**.

If you are using a **full-module deployment**, you can skip this guide.

## Overview

In a single-module deployment, `xiaozhi-server` includes built-in OTA firmware management. It can automatically detect the device version and deliver an upgrade. The system matches the device model and current version, then pushes the latest firmware.

## Prerequisites

- You have successfully completed a **single-module deployment** and started `xiaozhi-server`.
- The device can connect to the server.

## Step 1: Prepare the Firmware File

### 1. Create a Firmware Directory

The firmware file must be placed in the `data/bin/` directory. If this directory does not exist, create it:

```bash
mkdir -p data/bin
```

### 2. Firmware Filename Format

Firmware files must use this filename format:

```
{device_model}_{version}.bin
```

**Filename details:**
- `Device model`: the device model name, such as `lichuang-dev` or `bread-compact-wifi`.
- `Version`: the firmware version. It must start with a digit and may contain digits, letters, periods, underscores, and hyphens, such as `1.6.6` or `2.0.0`.
- The file extension must be `.bin`.

**Examples:**
```
bread-compact-wifi_1.6.6.bin
lichuang-dev_2.0.0.bin
```

### 3. Place the Firmware File

Copy the prepared firmware file (a `.bin` file) into `data/bin/`:

Important, repeated three times: the upgrade `.bin` file is `xiaozhi.bin`, not the full firmware image `merged-binary.bin`!

Important, repeated three times: the upgrade `.bin` file is `xiaozhi.bin`, not the full firmware image `merged-binary.bin`!

Important, repeated three times: the upgrade `.bin` file is `xiaozhi.bin`, not the full firmware image `merged-binary.bin`!

```bash
cp xiaozhi.bin data/bin/device_model_version.bin
```

For example:
```bash
cp xiaozhi.bin data/bin/bread-compact-wifi_1.6.6.bin
```

## Step 2: Configure a Publicly Accessible Address (Public Deployments Only)

**Note: This step applies only to single-module deployments accessible over the public internet.**

If `xiaozhi-server` is publicly deployed (using a public IP address or domain), you **must** configure `server.vision_explain`, because the OTA firmware download URL uses the domain and port from this setting.

If your deployment is on a LAN, you can skip this step.

### Why Configure This Parameter?

In a single-module deployment, the system uses the domain and port configured in `vision_explain` as the base URL when generating firmware download links. If this setting is missing or incorrect, the device cannot access the download URL.

### Configuration

Open `data/.config.yaml`, find the `server` section, and set `vision_explain`:

```yaml
server:
  vision_explain: http://your-domain-or-IP:port/mcp/vision/explain
```

**Examples:**

LAN deployment (default):
```yaml
server:
  vision_explain: http://192.168.1.100:8003/mcp/vision/explain
```

Public deployment with a domain:
```yaml
server:
  vision_explain: http://yourdomain.com:8003/mcp/vision/explain
```

### Notes

- The domain or IP address must be reachable by the device.
- For Docker deployments, do not use an internal Docker address such as `127.0.0.1` or `localhost`.
- If you use an Nginx reverse proxy, enter its externally accessible address and port, not the port used by this project.


## Troubleshooting

### 1. The Device Does Not Receive a Firmware Update

**Possible causes and solutions:**

- Check that the firmware filename follows the required format: `{device_model}_{version}.bin`.
- Check that the firmware file is in the `data/bin/` directory.
- Check that the device model matches the model in the filename.
- Check that the firmware version is higher than the device's current version.
- Check the server logs to confirm that the OTA request was processed successfully.

### 2. The Device Reports That the Download URL Is Unreachable

**Possible causes and solutions:**

- Check that the domain or IP configured in `server.vision_explain` is correct.
- Confirm that the port is correct (the default is 8003).
- For a public deployment, ensure the device can access the public address.
- For a Docker deployment, make sure you are not using an internal address such as `127.0.0.1`.
- Check that the firewall allows traffic on the relevant port.
- If you use an Nginx reverse proxy, enter its externally accessible address and port, not the port used by this project.

### 3. Check the Device's Current Version

Check the OTA request logs, which display the version reported by the device:

```
[ota_handler] - Device AA:BB:CC:DD:EE:FF firmware is up to date: 1.6.6
```

### 4. The Firmware File Has Not Taken Effect

The system caches firmware information for 30 seconds by default. You can:
- Wait 30 seconds before having the device make another OTA request.
- Restart the `xiaozhi-server` service.
- Set a shorter time for `firmware_cache_ttl`.

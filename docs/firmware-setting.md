# Configure a Custom Server in Firmware Built by Xia Ge

## Step 1: Check the Version
Flash firmware version [1.6.1 or later](https://github.com/78/xiaozhi-esp32/releases) built by Xia Ge.

## Step 2: Prepare Your OTA URL
If you followed the guide for a full-module deployment, you should have an OTA URL.

Open your OTA URL in a browser. For example, my OTA URL is:
```
https://2662r3426b.vicp.fun/xiaozhi/ota/
```

If the page displays “The OTA endpoint is running normally. WebSocket cluster count: X”, continue.

If the page displays “The OTA endpoint is not running normally”, you may not have configured the `WebSocket` URL in the `control panel`. In that case:

- 1. Sign in to the control panel as a super administrator.

- 2. Click `Parameter Management` in the top menu.

- 3. Find `server.websocket` in the list and enter your `WebSocket` URL. For example, mine is:

```
wss://2662r3426b.vicp.fun/xiaozhi/v1/
```

After configuring it, refresh your OTA endpoint in the browser to check that it is working. If not, verify that WebSocket started successfully and that its URL is configured.

## Step 3: Enter Network Configuration Mode
Put the device into network configuration mode. At the top of the page, click “Advanced Options”, enter your server's `ota` URL, and click Save. Restart the device.
![OTA URL setting reference](../docs/images/firmware-setting-ota.png)

## Step 4: Wake Xiaozhi and Check the Logs

Wake Xiaozhi and check that the logs are being output as expected.


## Frequently Asked Questions
Here are some common questions:

[1. Why does Xiaozhi recognize my speech as Korean, Japanese, or English?](./FAQ.md)

[2. Why does "TTS task error: file not found" appear?](./FAQ.md)

[3. Why does TTS often fail or time out?](./FAQ.md)

[4. Why can I connect to my self-hosted server over Wi-Fi but not over 4G?](./FAQ.md)

[5. How can I improve Xiaozhi's response time?](./FAQ.md)

[6. Why does Xiaozhi interrupt me when I speak slowly or pause?](./FAQ.md)

[7. How can I use Xiaozhi to control lights, air conditioning, and remote power on/off?](./FAQ.md)

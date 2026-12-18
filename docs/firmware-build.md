# Build the ESP32 Firmware

## Step 1: Prepare Your OTA URL

If you are using version 0.3.12 of this project, both the minimal Server deployment and the full-module deployment provide an OTA URL.

The OTA URL is configured differently for minimal Server and full-module deployments. Follow the relevant instructions below:

### For a Minimal Server Deployment
Open your OTA URL in a browser. For example:
```
http://192.168.1.25:8003/xiaozhi/ota/
```
If the page displays “The OTA endpoint is running normally. The WebSocket address sent to the device is: ws://xxx:8000/xiaozhi/v1/”, continue.

Start the `digital-human` module and open `index.html` to test whether it can connect to the WebSocket address shown on the OTA page.

If it cannot connect, change the `server.websocket` address in `.config.yaml`, restart the service, and test again until `index.html` works.

After it succeeds, continue to Step 2.

### For a Full-Module Deployment
Open your OTA URL in a browser. For example:
```
http://192.168.1.25:8002/xiaozhi/ota/
```

If the page displays “The OTA endpoint is running normally. WebSocket cluster count: X”, continue to Step 2.

If the page displays “The OTA endpoint is not running normally”, you may not have configured the `WebSocket` URL in the `control panel`. In that case:

- 1. Sign in to the control panel as the super administrator.

- 2. Click `Parameter Management` in the top menu.

- 3. Find the `server.websocket` setting in the list and enter your `WebSocket` URL. For example:

```
ws://192.168.1.25:8000/xiaozhi/v1/
```

After configuring it, refresh your OTA endpoint in the browser to check whether it is working. If not, confirm that WebSocket started successfully and that its URL is configured.

## Step 2: Configure the Environment
First, configure the project environment by following [Set up ESP-IDF 5.3.2 on Windows and build Xiaozhi](https://icnynnzcwou8.feishu.cn/wiki/JEYDwTTALi5s2zkGlFGcDiRknXf).

## Step 3: Open the Configuration File
After setting up the build environment, download Xia Ge's `xiaozhi-esp32` source code:

Download the [xiaozhi-esp32 source code](https://github.com/78/xiaozhi-esp32).

After downloading it, open `xiaozhi-esp32/main/Kconfig.projbuild`.

## Step 4: Change the OTA URL

Find the `default` value for `OTA_URL` and replace `https://api.tenclass.net/xiaozhi/ota/` with your own URL. For example, if your endpoint is `http://192.168.1.25:8002/xiaozhi/ota/`, use that value.

Before:
```
config OTA_URL
    string "Default OTA URL"
    default "https://api.tenclass.net/xiaozhi/ota/"
    help
        The application will access this URL to check for new firmwares and server address.
```
After:
```
config OTA_URL
    string "Default OTA URL"
    default "http://192.168.1.25:8002/xiaozhi/ota/"
    help
        The application will access this URL to check for new firmwares and server address.
```

## Step 5: Set the Build Parameters

Set the build parameters:

```
# In a terminal, change to the xiaozhi-esp32 project root
cd xiaozhi-esp32
# For example, my board is an ESP32-S3, so I set the target to esp32s3. If you have a different board, use its corresponding target.
idf.py set-target esp32s3
# Open the configuration menu
idf.py menuconfig
```

In the configuration menu, open `Xiaozhi Assistant` and set `BOARD_TYPE` to your board's model. Save, exit, and return to the terminal.

## Step 6: Build the Firmware

```
idf.py build
```

## Step 7: Package the BIN Firmware

```
cd scripts
python release.py
```

After the packaging command completes, the firmware file `merged-binary.bin` will be generated in the `build` directory under the project root.
This `merged-binary.bin` is the firmware file to flash to the device.

Note: If a ZIP-related error occurs after the second command, you can ignore it as long as `merged-binary.bin` was generated in the `build` directory.

## Step 8: Flash the Firmware
Connect the ESP32 device to your computer and open this URL in Chrome:

```
https://espressif.github.io/esp-launchpad/
```

Open the guide [Flash Tool/Web Firmware Flashing (Without an IDF Development Environment)](https://ccnphfhqs21z.feishu.cn/wiki/Zpz4wXBtdimBrLk25WdcXzxcnNS).
Go to `Option 2: ESP-Launchpad Browser-Based Flashing`, then follow the instructions starting from `3. Flash Firmware/Download to Development Board`.

After flashing and connecting to the network, wake Xiaozhi with the wake word and check the server console output.

## FAQ
Here are some frequently asked questions:

[1. Why does Xiaozhi recognize my speech as Korean, Japanese, or English?](./FAQ.md)

[2. Why does "TTS task error: file not found" appear?](./FAQ.md)

[3. Why does TTS often fail or time out?](./FAQ.md)

[4. Why can I connect to my self-hosted server over Wi-Fi but not over 4G?](./FAQ.md)

[5. How can I improve Xiaozhi's response time?](./FAQ.md)

[6. Why does Xiaozhi interrupt me when I speak slowly or pause?](./FAQ.md)

[7. How can I use Xiaozhi to control lights, air conditioning, and remote power on/off?](./FAQ.md)

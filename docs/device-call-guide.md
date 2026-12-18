# Device-to-Device Calling Plugin Guide

## Overview

The device-calling feature enables two configured devices to communicate bidirectionally over voice/data channels. When Device A calls Device B, the system follows this flow:

```
Device A → Authorization Check → MQTT Gateway → Remotely Wake Device B → Establish Connection → Call Established
```
## Prerequisites
1. You need at least two devices, each with an `ESP32-S3`, because only the `ESP32-S3` supports remote wake-up.
2. Your device should have `two microphones`. A device with only `one microphone` can still be used to try the feature, but you will experience significant stuttering.
3. You must use the [full-module deployment](Deployment_all.md) because the `control panel` is required to manage device permissions and communication.
4. Install and configure the [MQTT gateway service](mqtt-gateway-integration.md) with code dated `May 27, 2026` or later. If you have already deployed the MQTT gateway, confirm that you are using a version released after `May 27, 2026`.

These are mandatory requirements for using this feature. The setup steps follow.

## Configuration

### Step 1: Enable the Contacts Feature

1. Confirm that your control panel version is `0.9.4` or later.
2. Sign in to the control panel.
3. Open **System Feature Configuration**.
4. Select **Contacts** in the feature list on the left.
5. Click **Save Configuration**.

### Step 2: Configure Device Calling Permissions

1. Click **Contacts** in the control panel's top menu.
2. Under Agents on the left, select Device A from the device list. You can search by MAC address or description.
3. In the details panel on the right, find the name assigned to target Device B, such as **"Xiao Wang"**.
4. Select the **Calling Permission** checkbox for Device B.
5. Click **Save**.

**Bidirectional authorization:** To let Device A and Device B call each other, configure each device's permissions in the control panel. For example:

- Select Device B in Device A's configuration → Device A can call Device B.
- Select Device A in Device B's configuration → Device B can call Device A.

### Step 3: Add the Calling Tool to the Agent Configuration

1. Click **Agent Management** in the control panel's top menu.
2. For the agent associated with the device contact you configured, click **Edit Role**.
3. In the details panel on the right, click **Edit Functions**.
4. Select the **Device-to-Device Calling** tool.
5. Click **Save Configuration**.
6. Click **Save Configuration** again on the outer page, then restart the device.

### Step 4: Add the Remote Wake-Up Tool to the Firmware

1. Add the remote wake-up MCP tool to the [xiaozhi-esp32](https://github.com/78/xiaozhi-esp32) code. Supported versions are 2.1.0 through 2.2.6 (the version dated May 29, 2026).
2. Add the remote wake-up function declaration to `application.h`:
    ```cpp
    void RemoteWakeup(const std::string& reason);
    ```
3. Add the remote wake-up function to `application.cc`:
    ```cpp
    void Application::RemoteWakeup(const std::string& reason){
        if (!protocol_) {
            return;
        }

        auto state = GetDeviceState();
        
        if (state == kDeviceStateIdle) {
            audio_service_.EncodeWakeWord();

            if (!protocol_->IsAudioChannelOpened()) {
                SetDeviceState(kDeviceStateConnecting);
                if (!protocol_->OpenAudioChannel()) {
                    audio_service_.EnableWakeWordDetection(true);
                    return;
                }
            }
            std::string wake_word = reason;
    #if CONFIG_USE_AFE_WAKE_WORD || CONFIG_USE_CUSTOM_WAKE_WORD
            // Encode and send the wake word data to the server
            while (auto packet = audio_service_.PopWakeWordPacket()) {
                protocol_->SendAudio(std::move(packet));
            }
            // Set the chat state to wake word detected
            protocol_->SendWakeWordDetected(wake_word);
            SetListeningMode(aec_mode_ == kAecOff ? kListeningModeAutoStop : kListeningModeRealtime);
    #else
            // Set flag to play popup sound after state changes to listening
            // (PlaySound here would be cleared by ResetDecoder in EnableVoiceProcessing)
            play_popup_on_listening_ = true;
            SetListeningMode(aec_mode_ == kAecOff ? kListeningModeAutoStop : kListeningModeRealtime);
    #endif
        } else if (state == kDeviceStateSpeaking) {
            AbortSpeaking(kAbortReasonWakeWordDetected);
            SetDeviceState(kDeviceStateIdle);
        } else if (state == kDeviceStateActivating) {
            SetDeviceState(kDeviceStateIdle);
        }
    }
    ```
4. Add the remote wake-up tool to `mcp_server.cc`:
    ```cpp
    AddUserOnlyTool("self.remote_wakeup", "Remote wakeup function with configurable parameters",
        PropertyList({
            Property("reason", kPropertyTypeString, "Wakeup reason"),
        }),
        [this](const PropertyList& properties) -> ReturnValue {
            std::string reason = properties["reason"].value<std::string>();
            ESP_LOGI(TAG, "Wakeup reason=%s", reason.c_str());
            auto& app = Application::GetInstance();
            app.RemoteWakeup(reason);
            return true;
    ```
5. Follow the [firmware build and flashing guide](firmware-build.md) to flash the firmware.
6. Whether your device has one microphone or two, enable AEC during compilation.
7. Whether your device has one microphone or two, enable AEC during compilation.
8. Whether your device has one microphone or two, enable AEC during compilation.

### Step 5: Configure the MQTT Gateway Service

1. Deploy the MQTT gateway service by following the [MQTT gateway integration guide](mqtt-gateway-integration.md).
2. If you have already deployed it, confirm that you are using the version dated May 27, 2026.

## Calling Flow

After preparing two devices, configuring their communication permissions in the control panel, and adding the calling tool to the agent, tell one Xiaozhi device, "Call XXX," and see whether Device B responds.

## Troubleshooting

### Q: Device B does not respond to a call

- Check whether Device B is online (device status in the control panel).
- Confirm that Device B's firmware includes the remote wake-up tool.
- Check that the MQTT gateway connection is working.
- Verify that bidirectional permissions are configured.

### Q: The message "No calling permission" appears

- In the control panel, confirm that Device A has calling permission for Device B.
- Confirm that the configuration was saved, not just changed.

### Q: How can I confirm that the Contacts feature is enabled

- If **Contacts** appears in the control panel's top menu, the feature is enabled.

### Q: I ask it to call "Zhang Shan," but it keeps recognizing the name as "Zhang San." What should I do?
- Check the documentation for your ASR service to see whether it supports hotword recognition.
- If you use `FunASRServer`, add "Zhang Shan" to the `hotword file` in the container, then restart the container.
- If you use a `Volcengine` service, add a `hotword file` in the `Volcengine console`. Then, in the control panel, open `Model Configuration` > `Speech Recognition`, find the `Doubao Speech Recognition (Streaming)` entry, and click `Edit`. The `Provider` in the dialog should be `Volcengine Speech Recognition (Streaming)`. Under `Call Information`, enter the `hotword file name` in the corresponding field and click `Confirm and Save`.
- The `Doubao Speech Recognition 2.0 (Streaming)` entry (provider `Volcengine Speech Recognition (Streaming)`) and the `Doubao Speech Recognition` entry (provider `Volcengine Speech Recognition`) also have a `hotword file name` field. Configure them the same way, taking care to select the correct entry.
- Reconnect the device for the changes to take effect. The latest private configuration is downloaded when the device connects; an already-connected device does not update it automatically.


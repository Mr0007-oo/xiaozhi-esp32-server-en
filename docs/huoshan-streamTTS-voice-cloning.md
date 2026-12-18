# Control Panel Guide: Volcengine Dual-Streaming TTS and Voice Cloning

This guide has four stages: preparation, configuration, cloning, and use. It explains how to configure Volcengine dual-streaming TTS and voice cloning through the control panel.

## Stage 1: Preparation
The super administrator should enable the Volcengine service and obtain an App Id and Access Token. Volcengine provides one voice resource by default; copy this resource into the project.

To clone multiple voices, purchase and enable multiple voice resources. Copy each voice resource ID (`S_xxxxx`) into the project, then assign it to a system account. The steps are below:

### 1. Enable the Volcengine service
Visit https://console.volcengine.com/speech/app, create an application under Application Management, and select the large-model speech synthesis and voice cloning options.

### 2. Get the voice resource ID
Visit https://console.volcengine.com/speech/service/9999 and copy the three values shown: App Id, Access Token, and voice resource ID (`S_xxxxx`), as shown below.

![Get voice resources](images/image-clone-integration-01.png)

## Stage 2: Configure the Volcengine Service

### 1. Enter the Volcengine configuration

Sign in to the control panel as a super administrator. Click **Model Configuration** at the top, then **Speech Synthesis** on the left of the model configuration page. Find **Volcengine Dual-Streaming TTS** and click **Edit**. Enter your Volcengine `App Id` in the **Application ID** field and your `Access Token` in the **Access Token** field, then save.

### 2. Assign the voice resource ID to a system account

Sign in to the control panel as a super administrator, click `Parameter Dictionary` at the top, then select the `System Feature Configuration` page from the dropdown menu. Check `Voice Cloning` and save the configuration. The `Voice Cloning` button will then appear in the top menu.

Sign in to the control panel as a super administrator and click **Voice Cloning** > **Voice Resources** at the top.

Click **Add** and select **Volcengine Dual-Streaming TTS** for **Platform Name**.

Enter your Volcengine voice resource ID (`S_xxxxx`) in **Voice Resource ID**, then press Enter.

Select the system account to assign it to under **Assigned Account** (you can assign it to yourself), then click **Save**.

## Stage 3: Clone a Voice

After signing in, click **Voice Cloning** > **Voice Cloning** at the top. If you see **Your account has no voice resources. Contact your administrator to assign one**, you have not assigned a voice resource ID to this account in Stage 2. Return to Stage 2 and assign one to the account.

If the voice list appears, continue.

Select a voice resource from the list and click **Upload Audio**. After uploading, preview the audio or trim a segment. When ready, click **Upload Audio** to confirm.
![Upload audio](images/image-clone-integration-02.png)

After uploading, the voice status in the list changes to **Pending Cloning**. Click **Clone Now**; the result should appear in 1–2 seconds.

If cloning fails, hover over the **Error Details** icon to see the reason.

If cloning succeeds, the voice status changes to **Training Successful**. You can then click **Edit** in the **Voice Name** column to rename the resource and make it easier to select later.

## Stage 4: Use the Cloned Voice

Click **Agent Management** at the top, select an agent, and click **Configure Role**.

For speech synthesis (TTS), select **Volcengine Dual-Streaming TTS**. In the list, select a voice resource whose name includes **Cloned Voice**, as shown below, then save.
![Select a voice](images/image-clone-integration-03.png)

You can now wake Xiaozhi and start a conversation.

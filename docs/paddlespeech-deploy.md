# Integrating PaddleSpeechTTS with the Xiaozhi Service

## Important Notes
- Advantages: Local offline deployment and fast performance.
- Limitation: As of September 25, 2025, the default model is Chinese-only and does not support English speech synthesis. Text containing English may produce no audio. To support both Chinese and English, train your own model.

## 1. Prerequisites
Operating system: Windows / Linux / WSL 2

Python version: 3.9 or later (adjust according to the official Paddle tutorial)

Paddle version: Latest official version   ```https://www.paddlepaddle.org.cn/install```

Environment manager: conda or venv

## 2. Start the PaddleSpeech Service
### 1. Clone the official PaddleSpeech repository
```bash 
git clone https://github.com/PaddlePaddle/PaddleSpeech.git
```
### 2. Create a virtual environment
```bash

conda create -n paddle_env python=3.10 -y
conda activate paddle_env
```
### 3. Install Paddle
Since CPU and GPU architectures vary, create an environment using a Python version supported by Paddle.
```
https://www.paddlepaddle.org.cn/install
```

### 4. Enter the PaddleSpeech directory
```bash
cd PaddleSpeech
```
### 5. Install PaddleSpeech
```bash
pip install pytest-runner -i https://pypi.tuna.tsinghua.edu.cn/simple

# Use either of the following commands
pip install paddlepaddle -i https://mirror.baidu.com/pypi/simple
pip install paddlespeech -i https://pypi.tuna.tsinghua.edu.cn/simple
```
### 6. Automatically download a speech model
```bash
paddlespeech tts --input "Hello, this is a test."
```
This step automatically downloads the model cache to the local `.paddlespeech/models` directory.

### 7. Edit the `tts_online_application.yaml` configuration
Refer to ```"PaddleSpeech\demos\streaming_tts_server\conf\tts_online_application.yaml"```.
On Linux / WSL 2, use forward slashes: ```"PaddleSpeech/demos/streaming_tts_server/conf/tts_online_application.yaml"```.
Open the ```tts_online_application.yaml``` file in an editor and set ```protocol``` to ```websocket```.

### 8. Start the service
```bash
paddlespeech_server start --config_file ./demos/streaming_tts_server/conf/tts_online_application.yaml
# Official default start command:
paddlespeech_server start --config_file ./conf/tts_online_application.yaml
```
Run the command using the actual path to your ```tts_online_application.yaml```. The following log output indicates that the service started successfully:
```
Prefix dict has been built successfully.
[2025-08-07 10:03:11,312] [   DEBUG] __init__.py:166 - Prefix dict has been built successfully.
INFO:     Started server process [2298]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8092 (Press CTRL+C to quit)
```

## 3. Configure the Xiaozhi Service
### 1. No code changes are required (the provider is built into `main/xiaozhi-server/core/providers/tts/paddle_speech.py`)

### 2. Create `main/xiaozhi-server/data/.config.yaml`

The `main/xiaozhi-server/data/` directory is not in the repository; it is ignored by `.gitignore`. The first time you use it, create the directory and then add a `.config.yaml` file (run this from the repository root; the earlier `cd PaddleSpeech` command leaves you in the PaddleSpeech source directory):

```bash
mkdir -p main/xiaozhi-server/data
```

This file is required. Without it, the Xiaozhi service will fail to start and exit with an error.

For a single-module deployment:
```yaml
selected_module:
  TTS: PaddleSpeechTTS
TTS:
  PaddleSpeechTTS:
      type: paddle_speech
      protocol: websocket  # Currently only websocket is supported
      url:  ws://127.0.0.1:8092/paddlespeech/tts/streaming  # TTS service URL pointing to the local server [default websocket URL: ws://127.0.0.1:8092/paddlespeech/tts/streaming]
      spk_id: 0  # Speaker ID; 0 usually indicates the default speaker
      speed: 1.0  # Speech rate: 1.0 is normal, >1 is faster, and <1 is slower
      volume: 1.0  # Volume: 1.0 is normal, >1 is louder, and <1 is quieter
      save_path:   # Save path
```
The sample rate is fixed at 24000 and hard-coded in the provider, so you do not need to add it to the configuration.

### 3. Start the Xiaozhi Service

The Xiaozhi service uses a **separate** Python environment. Do not use the `paddle_env` created for PaddleSpeech: that environment contains PaddleSpeech's own dependencies, whose versions may differ from those pinned by this project (`paddlespeech` does not set an upper version limit for numpy, so the installed numpy version may not be the one this project requires). The recommended Python and dependency versions are listed in `main/xiaozhi-server/requirements.txt` (the file recommends python3.10 and pins torch 2.2.2 and numpy 1.26.4).

First create the environment and install dependencies (run from the repository root):
```bash
conda create -n xiaozhi-esp32-server python=3.10 -y
conda activate xiaozhi-esp32-server
cd main/xiaozhi-server
pip install -r requirements.txt
```

Then start the service from the `main/xiaozhi-server` directory (do not change directories: the provider is located using the relative path `core/providers/tts/`; see `core/utils/tts.py:35`):
```bash
# The previous section already changed to main/xiaozhi-server, so there is no need to cd again here.
# In a new terminal, run cd main/xiaozhi-server first.
python app.py
```

To verify the actual synthesized audio, open another terminal and run the digital-human page from the repository root (this code has a separate dependency list in `main/digital-human/wakeword_runtime/requirements.txt`; missing packages will cause import errors. The wake-word component also requires numpy: `core/detector.py:7` and `core/microphone.py:4` import numpy at module level. Running it with the `xiaozhi-esp32-server` environment created above already provides numpy):
```bash
cd main/digital-human
python start.py
```

Open `http://127.0.0.1:8006/index.html` and check whether PaddleSpeech logs output when you test the connection and send a message.

Example output:
```
INFO:     127.0.0.1:44312 - "WebSocket /paddlespeech/tts/streaming" [accepted]
INFO:     connection open
[2025-08-07 11:16:33,355] [    INFO] - sentence: Hey, what made you want to chat all of a sudden?
[2025-08-07 11:16:33,356] [    INFO] - The durations of audio is: 2.4625 s
[2025-08-07 11:16:33,356] [    INFO] - first response time: 0.1143045425415039 s
[2025-08-07 11:16:33,356] [    INFO] - final response time: 0.4777836799621582 s
[2025-08-07 11:16:33,356] [    INFO] - RTF: 0.19402382942625715
[2025-08-07 11:16:33,356] [    INFO] - Other info: front time: 0.06514096260070801 s, first am infer time: 0.008037090301513672 s, first voc infer time: 0.04112648963928223 s,
[2025-08-07 11:16:33,356] [    INFO] - Complete the synthesis of the audio streams
INFO:     connection closed

```

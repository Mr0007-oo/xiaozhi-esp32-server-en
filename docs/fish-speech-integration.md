Sign in to AutoDL and rent an instance.
Select an image:
```
PyTorch / 2.1.0 / 3.10(ubuntu22.04) / cuda 12.1
```

After the instance starts, enable academic acceleration.
```
source /etc/network_turbo
```

Change to the working directory.
```
cd autodl-tmp/
```

Clone the project.
```
git clone https://gitclone.com/github.com/fishaudio/fish-speech.git ; cd fish-speech
```

Install dependencies.
```
pip install -e.
```

If an error occurs, install PortAudio.
```
apt-get install portaudio19-dev -y
```

Run the command after installation.
```
pip install torch==2.3.1 torchvision==0.18.1 torchaudio==2.3.1 --index-url https://download.pytorch.org/whl/cu121
```

Download the model.
```
cd tools
python download_models.py 
```

After downloading the model, start the API.
```
python -m tools.api_server --listen 0.0.0.0:6006 
```

Then open the AutoDL instance page in a browser.
```
https://autodl.com/console/instance/list
```

As shown below, click `Custom Service` for your instance to enable port forwarding.
![Custom service](images/fishspeech/autodl-01.png)

After configuring port forwarding, open `http://localhost:6006/` on your local computer to access the FishSpeech API.
![Service preview](images/fishspeech/autodl-02.png)


For a single-module deployment, the key configuration is:
```
selected_module:
  TTS: FishSpeech
TTS:
  FishSpeech:
    reference_audio: ["config/assets/wakeup_words.wav",]
    reference_text: ["Hi, I'm Xiaozhi. It's so nice to meet you! What have you been up to lately? Tell me something interesting; I love hearing a good story.",]
    api_key: "123"
    api_url: "http://127.0.0.1:6006/v1/tts"
```

Then restart the service.
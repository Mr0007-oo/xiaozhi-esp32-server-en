# IndexStreamTTS Guide

## Environment Setup
### 1. Clone the Project
```bash 
git clone https://github.com/Ksuriuri/index-tts-vllm.git
```
Change to the extracted directory:
```bash
cd index-tts-vllm
```
Switch to the specified version (a historical version using VLLM 0.10.2):
```bash
git checkout 224e8d5e5c8f66801845c66b30fa765328fd0be3
```

### 2. Create and Activate a conda Environment
```bash 
conda create -n index-tts-vllm python=3.12
conda activate index-tts-vllm
```

### 3. Install PyTorch 2.8.0 (Latest)
#### Check the Maximum Supported and Installed Versions
```bash
nvidia-smi
nvcc --version
``` 
#### Maximum CUDA Version Supported by the Driver
```bash
CUDA Version: 12.8
```
#### Installed CUDA Compiler Version
```bash
Cuda compilation tools, release 12.8, V12.8.89
```
#### Corresponding Installation Command (PyTorch Defaults to the CUDA 12.8 Driver Version)
```bash
pip install torch torchvision
```
PyTorch 2.8.0 is required (for vLLM 0.10.2). See the [PyTorch website](https://pytorch.org/get-started/locally/) for the specific installation command.

### 4. Install Dependencies
```bash 
pip install -r requirements.txt
```

### 5. Download Model Weights
### Option 1: Download and Convert the Official Weights
Download the official weights to any local path. IndexTTS-1.5 weights are supported.
| HuggingFace                                                   | ModelScope                                                          |
|---------------------------------------------------------------|---------------------------------------------------------------------|
| [IndexTTS](https://huggingface.co/IndexTeam/Index-TTS)        | [IndexTTS](https://modelscope.cn/models/IndexTeam/Index-TTS)        |
| [IndexTTS-1.5](https://huggingface.co/IndexTeam/IndexTTS-1.5) | [IndexTTS-1.5](https://modelscope.cn/models/IndexTeam/IndexTTS-1.5) |

The following example uses ModelScope.
#### Note: Install and initialize Git LFS (skip if it is already installed)
```bash
sudo apt-get install git-lfs
git lfs install
```
Create a model directory and clone the model:
```bash 
mkdir model_dir
cd model_dir
git clone https://www.modelscope.cn/IndexTeam/IndexTTS-1.5.git
```

#### Convert the Model Weights
```bash 
bash convert_hf_format.sh /path/to/your/model_dir
```
For example, if the downloaded IndexTTS-1.5 model is in `model_dir`, run:
```bash
bash convert_hf_format.sh model_dir/IndexTTS-1.5
```
This converts the official model weights into a format compatible with the transformers library and saves them in the `vllm` folder under the model weights directory, where the vLLM library can load them.

### 6. Adapt the API to This Project
The API response is not compatible with this project, so update it to return audio data directly:
```bash
vi api_server.py
```
```bash 
@app.post("/tts", responses={
    200: {"content": {"application/octet-stream": {}}},
    500: {"content": {"application/json": {}}}
})
async def tts_api(request: Request):
    try:
        data = await request.json()
        text = data["text"]
        character = data["character"]

        global tts
        sr, wav = await tts.infer_with_ref_audio_embed(character, text)

        return Response(content=wav.tobytes(), media_type="application/octet-stream")
        
    except Exception as ex:
        tb_str = ''.join(traceback.format_exception(type(ex), ex, ex.__traceback__))
        print(tb_str)
        return JSONResponse(
            status_code=500,
            content={
                "status": "error",
                "error": str(tb_str)
            }
        )
```

### 7. Write a Shell Startup Script (Run It in the Corresponding conda Environment)
```bash 
vi start_api.sh
```
### Paste the following content and enter `:wq` to save.
#### Replace `/home/system/index-tts-vllm/model_dir/IndexTTS-1.5` in the script with the actual path.
```bash
# Activate the conda environment
conda activate index-tts-vllm 
echo "Activated the project conda environment"
sleep 2
# Find the process ID using port 11996
PID_VLLM=$(sudo netstat -tulnp | grep 11996 | awk '{print $7}' | cut -d'/' -f1)

# Check whether a process ID was found
if [ -z "$PID_VLLM" ]; then
  echo "No process found using port 11996"
else
  echo "Found a process using port 11996, PID: $PID_VLLM"
  # Try a regular kill first and wait 2 seconds
  kill $PID_VLLM
  sleep 2
  # Check whether the process is still running
  if ps -p $PID_VLLM > /dev/null; then
    echo "Process is still running; force-terminating..."
    kill -9 $PID_VLLM
  fi
  echo "Terminated process $PID_VLLM"
fi

# Find VLLM::EngineCore processes
GPU_PIDS=$(ps aux | grep -E "VLLM|EngineCore" | grep -v grep | awk '{print $2}')

# Check whether any process IDs were found
if [ -z "$GPU_PIDS" ]; then
  echo "No VLLM-related processes found"
else
  echo "Found VLLM-related processes, PIDs: $GPU_PIDS"
  # Try a regular kill first and wait 2 seconds
  kill $GPU_PIDS
  sleep 2
  # Check whether the processes are still running
  if ps -p $GPU_PIDS > /dev/null; then
    echo "Processes are still running; force-terminating..."
    kill -9 $GPU_PIDS
  fi
  echo "Terminated processes $GPU_PIDS"
fi

# Create the tmp directory if it does not exist
mkdir -p tmp

# Run api_server.py in the background and redirect logs to tmp/server.log
nohup python api_server.py --model_dir /home/system/index-tts-vllm/model_dir/IndexTTS-1.5 --port 11996 > tmp/server.log 2>&1 &
echo "api_server.py is running in the background; see tmp/server.log for logs"
```
Make the script executable and run it:
```bash 
chmod +x start_api.sh
./start_api.sh
```
Logs are written to `tmp/server.log`. View them with:
```bash
tail -f tmp/server.log
```
If GPU memory is sufficient, add the `--gpu_memory_utilization` startup parameter to adjust memory usage. The default is 0.25.

## Voice Configuration
`index-tts-vllm` supports registering custom voices through a configuration file, including single and mixed voice configurations.
Configure custom voices in `assets/speaker.json` in the project root.
### Configuration Format
```bash
{
    "SpeakerName1": [
        "audio_file_path_1.wav",
        "audio_file_path_2.wav"
    ],
    "SpeakerName2": [
        "audio_file_path_3.wav"
    ]
}
```
### Note (Restart the Service to Register Voices After Configuring the Role)
After adding a voice, add the corresponding speaker in the control panel (for a single-module deployment, change the corresponding `voice`).
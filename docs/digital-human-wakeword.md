# Starting the `digital-human` Application

## Overview

The test page includes high-accuracy voice wake-word detection based on **Sherpa-ONNX**, with support for custom wake words and real-time detection. It uses a lightweight keyword detection model for millisecond-level response times.

## Wake-Word Model

### Download the Model (Required)

**Important:** The project does not include model files; download and configure them first.

### Official Model Downloads

- **Official model list**: <https://csukuangfj.github.io/sherpa/onnx/kws/pretrained_models/index.html>
- **Recommended model**: `sherpa-onnx-kws-zipformer-wenetspeech-3.3M-2024-01-01`

### Download and Configure

#### 1. Download the Model Package

```bash
# Option 1: Download directly (recommended)
cd main/digital-human/wakeword_runtime/
wget https://github.com/k2-fsa/sherpa-onnx/releases/download/kws-models/sherpa-onnx-kws-zipformer-wenetspeech-3.3M-2024-01-01.tar.bz2

# Extract the archive
tar xvf sherpa-onnx-kws-zipformer-wenetspeech-3.3M-2024-01-01.tar.bz2

# Option 2: Use ModelScope
pip install modelscope
python -c "
from modelscope import snapshot_download
snapshot_download('pkufool/sherpa-onnx-kws-zipformer-wenetspeech-3.3M-2024-01-01', cache_dir='./models')
"
```

#### 2. Configure the Model Files

The downloaded package contains the following files:

```
sherpa-onnx-kws-zipformer-wenetspeech-3.3M-2024-01-01/
├── encoder-epoch-12-avg-2-chunk-16-left-64.int8.onnx    # Optimized for speed
├── encoder-epoch-12-avg-2-chunk-16-left-64.onnx
├── encoder-epoch-99-avg-1-chunk-16-left-64.int8.onnx    # Optimized for speed
├── encoder-epoch-99-avg-1-chunk-16-left-64.onnx         # Optimized for accuracy
├── decoder-epoch-12-avg-2-chunk-16-left-64.onnx
├── decoder-epoch-99-avg-1-chunk-16-left-64.onnx         # Optimized for accuracy
├── joiner-epoch-12-avg-2-chunk-16-left-64.int8.onnx     # Optimized for speed
├── joiner-epoch-12-avg-2-chunk-16-left-64.onnx
├── joiner-epoch-99-avg-1-chunk-16-left-64.int8.onnx     # Optimized for speed
├── joiner-epoch-99-avg-1-chunk-16-left-64.onnx          # Optimized for accuracy
├── tokens.txt                    # Token mapping table (required)
├── keywords_raw.txt              # May be included in the package (optional; not used by runtime)
├── keywords.txt                  # Included
├── test_wavs/                    # Test audio (optional)
├── configuration.json            # Model metadata (optional)
└── README.md                     # Documentation (optional)
```

#### 3. Choose a Configuration

**Option 1: Prioritize accuracy (recommended)**

```bash
cd sherpa-onnx-kws-zipformer-wenetspeech-3.3M-2024-01-01

# Create the model directory
mkdir -p ../models

# Copy the accuracy-optimized epoch-99 fp32 model set
cp encoder-epoch-99-avg-1-chunk-16-left-64.onnx ../models/encoder.onnx
cp decoder-epoch-99-avg-1-chunk-16-left-64.onnx ../models/decoder.onnx
cp joiner-epoch-99-avg-1-chunk-16-left-64.onnx ../models/joiner.onnx

# Copy the supporting files
cp tokens.txt ../models/tokens.txt
# You may keep keywords_raw.txt if it is included in the package; runtime does not depend on it.
```

**Option 2: Prioritize speed**

```bash
cd sherpa-onnx-kws-zipformer-wenetspeech-3.3M-2024-01-01

# Create the model directory
mkdir -p ../models

# Copy the speed-optimized epoch-99 int8 model set
cp encoder-epoch-99-avg-1-chunk-16-left-64.int8.onnx ../models/encoder.onnx
cp decoder-epoch-99-avg-1-chunk-16-left-64.onnx ../models/decoder.onnx
cp joiner-epoch-99-avg-1-chunk-16-left-64.int8.onnx ../models/joiner.onnx

# Copy the supporting files
cp tokens.txt ../models/tokens.txt
```

**Notes:**

- **Do not mix fp32 and int8:** all three model files must use the same precision.
- **Prefer epoch-99:** it is more thoroughly trained and more accurate than epoch-12.
- **Required files:** `encoder.onnx` + `decoder.onnx` + `joiner.onnx` + `tokens.txt` + `keywords.txt`

### Final Model Directory Structure

After configuration, place the model files in `wakeword_runtime/models/`, at the full path `main/digital-human/wakeword_runtime/models/`:

```
wakeword_runtime/models/
├── encoder.onnx      # Encoder model (renamed)
├── decoder.onnx      # Decoder model (renamed)
├── joiner.onnx       # Joiner model (renamed)
├── tokens.txt        # Pinyin token mapping (228-line version)
├── keywords.txt      # Keyword configuration (generated on first startup)
└── keywords_raw.txt  # Optional; not used by runtime
```

## Start the Application

Run from the `main/digital-human` directory:

```bash
pip install -r wakeword_runtime/requirements.txt
python start.py
```

Default addresses after startup:

- Page: `http://127.0.0.1:8006/index.html`
- Event bridge: `ws://127.0.0.1:8006/wakeword-ws`
- Health check: `http://127.0.0.1:8006/health`

To stop the application:

- Press `Ctrl+C` in the terminal.
- This stops the static page service, event bridge, and wake-word detection process.

## Configuration File

The configuration file is located at [main/digital-human/wakeword_runtime/config.json](../main/digital-human/wakeword_runtime/config.json).

Main configuration options:

```json
{
  "wakeword": {
    "enabled": true
  },
  "model_dir": "models",
  "audio": {
    "input_device": null,
    "sample_rate": 16000,
    "channels": 1
  },
  "detector": {
    "num_threads": 4,
    "provider": "cpu",
    "max_active_paths": 2,
    "keywords_score": 1.8,
    "keywords_threshold": 0.1,
    "num_trailing_blanks": 1,
    "cooldown_seconds": 1.5
  },
  "logging": {
    "level": "INFO",
    "dir": "logs",
    "file": "wakeword-runtime.log"
  }
}
```

Field descriptions:

| Parameter | Description |
| --- | --- |
| `wakeword.enabled` | Whether local wake-word detection is enabled |
| `model_dir` | Directory containing the model and token list |
| `audio.input_device` | Microphone input device; defaults to the system default |
| `audio.sample_rate` | Sample rate; defaults to `16000` |
| `audio.channels` | Number of audio channels; defaults to `1` |
| `detector.num_threads` | Number of detector threads |
| `detector.provider` | Inference provider; usually `cpu` |
| `detector.max_active_paths` | Number of search paths |
| `detector.keywords_score` | Keyword boosting score |
| `detector.keywords_threshold` | Detection threshold |
| `detector.num_trailing_blanks` | Number of trailing blanks |
| `detector.cooldown_seconds` | Cooldown between consecutive triggers |
| `logging.level` | Log level |
| `logging.dir` | Log directory |
| `logging.file` | Log filename |

## Recommended Workflow

### First Use

1. Prepare the model files and `tokens.txt` in the `models/` directory.
2. Confirm that `models/keywords.txt` exists.
3. Run `python start.py` from the `digital-human` directory.
4. Open `http://127.0.0.1:8006/index.html` in a browser.
5. Open the settings page and check the "Wake Word" configuration.

### Change the Wake Word

1. Open the digital-human page settings.
2. Switch to the "Wake Word" tab.
3. Change the enabled state or wake-word list.
4. Click "Apply Wake Word".
5. Follow the prompt to decide whether to restart immediately.

### Disable Wake-Word Detection

1. Disable "Enable Local Wake Word".
2. Click "Apply Wake Word".
3. Restart the application immediately.

After disabling it:

- The page and event bridge remain available.
- Wake-word detection no longer runs.

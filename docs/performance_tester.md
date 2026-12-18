# Performance Testing Guide for ASR, Streaming ASR, LLMs, Non-Streaming TTS, Streaming TTS, and Vision Models

0. Install dependencies first (run from the repository root)
```
cd main/xiaozhi-server
pip install -r requirements.txt
```
The test script imports `yaml`, `aiohttp`, and `tabulate`; it will not start if any of them are missing. `tabulate` is not listed in requirements.txt; it is installed indirectly by `edge-tts`.

1. Create a `data` directory under `main/xiaozhi-server`.
2. Create a `.config.yaml` file in the `data` directory.
3. Add your ASR, streaming ASR, LLM, non-streaming TTS, streaming TTS, and vision model settings to `data/.config.yaml`.
For example:
```
LLM:
  ChatGLMLLM:
    # Define the LLM API type
    type: openai
    # glm-4-flash is free, but you still need to register and provide an api_key
    # Find your API key here: https://bigmodel.cn/usercenter/proj-mgmt/apikeys
    model_name: glm-4-flash
    url: https://open.bigmodel.cn/api/paas/v4/
    api_key: your-chat-glm-web-key

TTS:
  EdgeTTS:
    # Define the TTS API type
    type: edge
    voice: zh-CN-XiaoxiaoNeural

VLLM:
  ChatGLMVLLM:
    # Define the vision model API type
    type: openai
    # glm-4v-flash is Zhipu's vision model; request an api_key on the Zhipu platform
    model_name: glm-4v-flash
    url: https://open.bigmodel.cn/api/paas/v4/
    api_key: your-api-key

ASR:
  FunASR:
    type: fun_local
    model_dir: models/SenseVoiceSmall
    language: auto
```
4. Run `performance_tester.py` from the `main/xiaozhi-server` directory:
```
python performance_tester.py
```

## Notes

- The `docs/performance_tester.md` path mentioned on the first line of the script refers to this document in the repository's `docs/` directory. The script itself runs from `main/xiaozhi-server/`; these are different directories.
- The LLM, VLLM, and non-streaming TTS tests merge `config.yaml` with `data/.config.yaml` before iterating, so they test **all providers with configured api_keys**, not just the one in `.config.yaml`. Providers with placeholder api_keys are skipped.
- Non-streaming ASR reads configuration differently: it scans `*.config.yaml` files in `data/` and reads only their `ASR` sections. It **does not** use defaults from `config.yaml`. To test ASR, add the provider to `data/.config.yaml`.
- Streaming ASR uses the merged configuration and always tests `DoubaoStreamASR`, `Qwen3ASRFlash`, and `XunfeiStreamASR`. Their keys in `config.yaml` are placeholders; add your own keys under `ASR` in `data/.config.yaml` to measure latency.
- Configure vision models in the `VLLM:` section of `data/.config.yaml`. **Do not leave this section as an empty key**: after merging, the entire section will be empty and the test will be skipped.
- Each streaming TTS run tests these providers:

| Provider | Description |
|---|---|
| `AliyunStreamTTS` | Aliyun streaming TTS; always invoked |
| `HuoshanDoubleStreamTTS` | Volcengine streaming TTS; always invoked |
| `PaddleSpeechTTS` | PaddleSpeech streaming TTS; always invoked |
| `IndexStreamTTS` | IndexStream streaming TTS; always invoked |
| `LinkeraiTTS` | This provider is not in the `TTS` section of `config.yaml`, so it is skipped by default. Add it to `.config.yaml` to test it. |
| `AliBLTTS` | Alibaba Cloud Bailian streaming TTS; tested by default because it is included in `config.yaml`, which is part of the merged configuration. |
| `XunFeiTTS` | iFlytek streaming TTS; tested by default as above. |

The default keys for `AliBLTTS` and `XunFeiTTS` are placeholders. Unless you replace them with your own keys in `.config.yaml`, these tests will fail. To skip them, leave their entries empty in `.config.yaml` (with no values under the keys).

For the providers marked “always invoked” (`AliyunStreamTTS`, `HuoshanDoubleStreamTTS`, `PaddleSpeechTTS`, and `IndexStreamTTS`), a missing or empty configuration causes an error. The test method catches it and records a failure, adding a failed row to the results table without affecting other tests. The guarded providers (`AliBLTTS`, `XunFeiTTS`, and `LinkeraiTTS`) are skipped entirely when unconfigured, with no error or results-table row.

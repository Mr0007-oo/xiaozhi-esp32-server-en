# PowerMem Memory Component Integration Guide

## Introduction

[PowerMem](https://www.powermem.ai/) is an open-source agent memory component from OceanBase. It uses a local LLM to summarize memories and perform intelligent retrieval, providing AI agents with efficient memory management.

Cost: PowerMem itself is open source and free. Actual costs depend on your choice of LLM and database:
- SQLite + a free LLM (such as Zhipu's glm-4-flash) = **completely free**
- Cloud LLMs or cloud databases = charged according to the corresponding service

> 💡 **Performance tip:** PowerMem achieves the best performance with OceanBase. SQLite is recommended only when resources are limited.

- **GitHub**: https://github.com/oceanbase/powermem
- **Website**: https://www.powermem.ai/
- **Examples**: https://github.com/oceanbase/powermem/tree/main/examples

## Features

- **Local summarization:** Summarize and extract memories locally using an LLM.
- **User profiles:** Automatically extract user information (name, occupation, interests, etc.) through `UserMemory` and update the profile over time.
- **Intelligent forgetting:** Automatically "forget" outdated, noisy information based on the Ebbinghaus forgetting curve.
- **Multiple storage backends:** OceanBase (recommended for best performance), SeekDB (recommended for integrated AI application storage), PostgreSQL, and SQLite (lightweight alternative).
- **Multiple LLMs:** Qwen, Zhipu (free glm-4-flash), OpenAI, and others.
- **Intelligent retrieval:** Semantic retrieval using vector search.
- **Private deployment:** Fully supports local, private deployment.
- **Asynchronous operations:** Efficient asynchronous memory management.

## Installation

PowerMem is included in the project dependencies. To install it manually:

```bash
pip install powermem
```

## Configuration

### Basic Configuration

Configure PowerMem in `config.yaml`:

```yaml
selected_module:
  Memory: powermem

Memory:
  powermem:
    type: powermem
    # Enable or disable user profiles
    # User profiles are supported with oceanbase, seekdb, and sqlite (powermem 0.3.0+)
    enable_user_profile: true
    
    # ========== LLM configuration ==========
    llm:
      provider: openai  # Options: qwen, openai, zhipu, etc.
      config:
        api_key: your-LLM-API-key
        model: qwen-plus
        # openai_base_url: https://api.openai.com/v1  # Optional custom service URL
    
    # ========== Embedding configuration ==========
    embedder:
      provider: openai  # Options: qwen, openai, etc.
      config:
        api_key: your-embedding-model-API-key
        model: text-embedding-v4
        openai_base_url: https://dashscope.aliyuncs.com/compatible-mode/v1
        # embedding_dims: 1024  # Vector dimensions; configure this if not 1536
    
    # ========== Database configuration ==========
    vector_store:
      provider: sqlite  # Options: oceanbase (recommended), seekdb (recommended), postgres, sqlite (lightweight)
      config: {}  # No additional configuration is needed for SQLite
```

### Configuration Parameter Details

#### LLM Configuration

| Parameter | Description | Options |
|------|------|--------|
| `llm.provider` | LLM provider | `qwen`, `openai`, `zhipu`, etc. |
| `llm.config.api_key` | API key | - |
| `llm.config.model` | Model name | Select based on the provider |
| `llm.config.openai_base_url` | Custom service URL (optional) | - |

#### Embedding Configuration

| Parameter | Description | Options |
|------|------|--------|
| `embedder.provider` | Embedding provider | `qwen`, `openai`, etc. |
| `embedder.config.api_key` | API key | - |
| `embedder.config.model` | Model name | Select based on the provider |
| `embedder.config.openai_base_url` | Custom service URL (optional) | - |

#### Database Configuration

| Parameter | Description | Options |
|------|------|--------|
| `vector_store.provider` | Storage backend | `oceanbase` (recommended), `seekdb` (recommended), `postgres`, `sqlite` (lightweight) |
| `vector_store.config` | Database connection settings | Configure based on the provider |

### Memory Modes

PowerMem supports two memory modes:

| Mode | Configuration | Function | Storage Requirements |
|------|------|------|----------|
| **Regular memory** | `enable_user_profile: false` | Store and retrieve conversation memories | Supported by all databases |
| **User profile** | `enable_user_profile: true` | Memory + automatic user profile extraction | oceanbase, seekdb, sqlite |

> 📌 **Version note:** PowerMem 0.3.0+ supports user profiles with OceanBase, SeekDB, and SQLite storage backends.

### Use Qwen (Recommended)

1. Register an account on the [Alibaba Cloud Bailian platform](https://bailian.console.aliyun.com/).
2. Get an API key from the [API Key Management](https://bailian.console.aliyun.com/?apiKey=1#/api-key) page.
3. Configure it as follows:

```yaml
Memory:
  powermem:
    type: powermem
    enable_user_profile: true
    llm:
      provider: qwen
      config:
        api_key: sk-xxxxxxxxxxxxxxxx
        model: qwen-plus
    embedder:
      provider: openai
      config:
        api_key: sk-xxxxxxxxxxxxxxxx
        model: text-embedding-v4
        openai_base_url: https://dashscope.aliyuncs.com/compatible-mode/v1
    vector_store:
      provider: sqlite
      config: {}
```

### Use Zhipu's Free LLM (Completely Free Option)

Zhipu offers the free glm-4-flash model, which can be used with SQLite at no cost:

1. Register an account on the [Zhipu AI Open Platform](https://bigmodel.cn/).
2. Get an API key from the [API Keys](https://bigmodel.cn/usercenter/proj-mgmt/apikeys) page.
3. Configure it as follows:

```yaml
Memory:
  powermem:
    type: powermem
    enable_user_profile: true
    llm:
      provider: openai  # Use OpenAI-compatible mode
      config:
        api_key: xxxxxxxxxxxxxxxx.xxxxxxxxxxxxxxxx
        model: glm-4-flash
        openai_base_url: https://open.bigmodel.cn/api/paas/v4/
    embedder:
      provider: openai
      config:
        api_key: xxxxxxxxxxxxxxxx.xxxxxxxxxxxxxxxx
        model: embedding-3
        openai_base_url: https://open.bigmodel.cn/api/paas/v4/
    vector_store:
      provider: sqlite
      config: {}
```

### Using OpenAI

```yaml
Memory:
  powermem:
    type: powermem
    enable_user_profile: true
    llm:
      provider: openai
      config:
        api_key: sk-xxxxxxxxxxxxxxxx
        model: gpt-4o-mini
        openai_base_url: https://api.openai.com/v1
    embedder:
      provider: openai
      config:
        api_key: sk-xxxxxxxxxxxxxxxx
        model: text-embedding-3-small
        openai_base_url: https://api.openai.com/v1
    vector_store:
      provider: sqlite
      config: {}
```

### Use OceanBase (Best Performance)

OceanBase is the ideal companion for PowerMem and provides the best performance:

1. Deploy an OceanBase database, either locally using the open-source edition or as a cloud service:
   - Open-source deployment: https://github.com/oceanbase/oceanbase
   - Cloud service: https://www.oceanbase.com/
2. Configure it as follows:

```yaml
Memory:
  powermem:
    type: powermem
    enable_user_profile: true
    llm:
      provider: qwen
      config:
        api_key: sk-xxxxxxxxxxxxxxxx
        model: qwen-plus
    embedder:
      provider: openai
      config:
        api_key: sk-xxxxxxxxxxxxxxxx
        model: text-embedding-v4
        openai_base_url: https://dashscope.aliyuncs.com/compatible-mode/v1
    vector_store:
      provider: oceanbase
      config:
        host: 127.0.0.1
        port: 2881
        user: root@test
        password: your_password
        db_name: powermem
        collection_name: memories  # Default value
        embedding_model_dims: 1536  # Required embedding vector dimension
```

## Per-Device Memory Isolation

PowerMem automatically uses the device ID (`device_id`) as the `user_id` for memory isolation. This means:

- Each device has its own memory space.
- Memories are completely isolated between devices.
- Multiple conversations on the same device can share memory context.

## User Profiles (`UserMemory`)

PowerMem provides the `UserMemory` class, which automatically extracts user profile information from conversations.

> 📌 **Version note:** PowerMem 0.3.0+ supports user profiles with OceanBase, SeekDB, and SQLite storage backends.

### Enable User Profiles

Enable user profiles by setting `enable_user_profile: true` in the configuration:

```yaml
Memory:
  powermem:
    type: powermem
    enable_user_profile: true  # Enable user profiles
    llm:
      provider: qwen
      config:
        api_key: sk-xxxxxxxxxxxxxxxx
        model: qwen-plus
    embedder:
      provider: openai
      config:
        api_key: sk-xxxxxxxxxxxxxxxx
        model: text-embedding-v4
        openai_base_url: https://dashscope.aliyuncs.com/compatible-mode/v1
    vector_store:
      provider: sqlite  # Supported for user profiles: oceanbase, seekdb, sqlite
      config: {}
```

### User Profile Features

| Feature | Description |
|------|------|
| **Information extraction** | Automatically extract name, age, occupation, interests, and other details from conversations |
| **Continuous updates** | Refine the user profile as conversations continue |
| **Profile retrieval** | Combine profile information with memory search to improve relevance |
| **Intelligent forgetting** | Fade outdated information based on the Ebbinghaus forgetting curve |

### How It Works

After user profiles are enabled, Xiaozhi automatically returns the following when searching memory:
1. **User profile:** Basic information, interests, and other details.
2. **Relevant memories:** Past memories related to the current conversation.

> ✅ **Version note:** PowerMem 0.3.0+ supports user profiles with OceanBase, SeekDB, and SQLite storage backends.

## Comparison with Other Memory Components

| Feature | PowerMem | mem0ai | mem_local_short |
|------|----------|--------|-----------------|
| Operation | Local summarization | Cloud API | Local summarization |
| Storage | Local/cloud DB | Cloud | Local YAML |
| Cost | Depends on LLM and DB | 1,000 free requests/month | Completely free |
| Intelligent retrieval | ✅ Vector search | ✅ Vector search | ❌ Returns all memories |
| User profiles | ✅ UserMemory | ❌ | ❌ |
| Intelligent forgetting | ✅ Forgetting curve | ❌ | ❌ |
| Private deployment | ✅ Supported | ❌ Cloud only | ✅ Supported |
| Database support | OceanBase (recommended)/SeekDB/PostgreSQL/SQLite | - | YAML file |

## Troubleshooting

### 1. Invalid API Key

If you see an `API key is required` error, check:
- Whether `llm_api_key` and `embedding_api_key` are set correctly.
- Whether the API key is valid.

### 2. Model Not Found

If you see a model-not-found error, check:
- Whether `llm_model` and `embedding_model` are named correctly.
- Whether the corresponding model service has been enabled.

### 3. Connection Timeout

If a connection times out, try:
- Checking your network connection.
- If you use a proxy, configuring `llm_base_url` and `embedding_base_url`.

## Verification

Test whether PowerMem is working correctly in a virtual environment:

```bash
# Activate the virtual environment
source .venv/bin/activate

# Test importing PowerMem
python -c "from powermem import AsyncMemory; print('PowerMem import successful')"

# Test importing UserMemory (user profile feature)
python -c "from powermem import UserMemory; print('UserMemory import successful')"
```

## Additional Resources

- [PowerMem documentation](https://www.powermem.ai/)
- [PowerMem GitHub repository](https://github.com/oceanbase/powermem)
- [PowerMem examples](https://github.com/oceanbase/powermem/tree/main/examples)
- [OceanBase website](https://www.oceanbase.com/)
- [OceanBase GitHub](https://github.com/oceanbase/oceanbase)
- [SeekDB GitHub](https://github.com/oceanbase/seekdb) (AI-native search database)
- [Alibaba Cloud Bailian platform](https://bailian.console.aliyun.com/)


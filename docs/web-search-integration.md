# Web Search Plugin Guide

## Overview

The `web_search` plugin can search the web in real time during a conversation and return results. It supports five search providers: Metaso, Tavily, Serply, Outcrawl, and SpecStream. Choose one based on your needs.

## API Key Application Guide

We currently support `Metaso Search`, `Tavily Search`, `Serply Search`, `Outcrawl Search`, and `SpecStream Search`.
- Tavily Search: 1,000 free searches per month.
- Metaso Search: high-quality domestic data sources.
- Serply Search: returns Google search results; registration includes 2,500 free searches, after which the service is paid.
- Outcrawl Search: a web search API for AI agents, with 1,000 free credits per month.
- SpecStream Search: registration includes $10 in credit. Each result includes a source link and summary, and a publication date when available. It costs $5 per 1,000 searches, with up to 10 results per search.

## API Key Application Guide

### Option 1: Metaso Search

- Visit [Metaso Search API](https://metaso.cn/search-api/api-keys), register, and sign in.
- On the API key management page, click "Create New Key".
- Copy the generated API Key (it starts with `mk-`); you will need it for configuration.

### Option 2: Tavily Search

- Visit the [Tavily console](https://app.tavily.com/home), register, and sign in.
- Create an API Key in the console.
- Copy the generated API Key (it starts with `tvly-`); you will need it for configuration.

### Option 3: Serply Search

- Visit [Serply](https://serply.io), register, and sign in.
- Create an API Key in the console.
- Copy the generated API Key; you will need it for configuration.
- See the [Serply documentation](https://serply.io/docs) for API details.

### Option 4: Outcrawl Search

- Visit [Outcrawl](https://outcrawl.ai), register, and sign in.
- Create an API Key in the console.
- Copy the generated API Key; you will need it for configuration.
- See the [Outcrawl documentation](https://outcrawl.ai/docs/search/overview) for API details.

### Option 5: SpecStream Search

- Visit [SpecStream](https://specstream.ai/signup?src=xiaozhi-esp32-server), register, and sign in.
- Create an API Key on the Agents & API page in your workspace.
- Copy the generated API Key; you will need it for configuration.
- See the [SpecStream documentation](https://specstream.ai/search-api) for API details.

## Configuration

### Option 1: Control panel deployment (recommended)

- Sign in to the control panel.
- Open the "Configure Role" page and select the agent to configure.
- Click "Edit Functions" and find the "Web Search" plugin in the parameter configuration panel on the right.
- Enable "Web Search".
- Enter a search provider (`metaso`, `tavily`, `serply`, `outcrawl`, or `specstream`) and its corresponding `API Key`.
- Save the configuration, then save the agent configuration.

### Option 2: Single-module `xiaozhi-server` deployment

Configure `data/.config.yaml` as follows:

- Set `provider` to `metaso`, `tavily`, `serply`, `outcrawl`, or `specstream`.
- Set `api_key` to the API Key you obtained.

```yaml
plugins:
  web_search:
    provider: "metaso"
    api_key: "your-API-key"
```

To customize the number of results and the tool description, you can also set `max_results` and `description`:

```yaml
plugins:
  web_search:
    provider: "metaso"
    description: "Web search tool. Use this tool when the user explicitly asks for a web search."
    max_results: 5
    api_key: "your-API-key"
```

Also make sure `web_search` is enabled in the `functions` list:

```yaml
plugins:
  functions:
    - web_search
```

Restart the service to apply the configuration.

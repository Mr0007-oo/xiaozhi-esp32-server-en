# Configuring News Sources for the `get_news_from_newsnow` Plugin

## Overview

The `get_news_from_newsnow` plugin now supports dynamically configuring news sources through the web management interface, so no code changes are needed. Users can configure different news sources for each agent in the control panel.

## Configuration

### 1. Configure through the web management interface (recommended)

1. Sign in to the control panel.
2. Open the "Role Configuration" page.
3. Select the agent to configure.
4. Click the "Edit Functions" button.
5. Find the "newsnow News Aggregation" plugin in the parameter configuration panel on the right.
6. Enter semicolon-separated source names in the "News Source Configuration" field. Use the exact names defined in `CHANNEL_MAP`.

### 2. Configure in a file

Add the following to `config.yaml`:

```yaml
plugins:
  get_news_from_newsnow:
    url: "https://newsnow.busiyi.world/api/s?id="
    news_sources: "source_1;source_2"
```

## News Source Format

News sources are specified as names separated by semicolons, in this format:

```
SourceName1;SourceName2;SourceName3
```

### Example

```
The Paper;Baidu Trending;CLS;Weibo;Douyin;Zhihu;36Kr
```

## Supported News Sources

The plugin supports the following news sources. The labels below are English translations for readability; configuration must use the exact names defined in `CHANNEL_MAP`:

- The Paper
- Baidu Trending
- CLS
- Weibo
- Douyin
- Zhihu
- 36Kr
- Wallstreetcn
- IT Home
- Toutiao
- Hupu
- Bilibili
- Kuaishou
- Xueqiu
- Gelonghui
- Fabu Finance
- Jin10
- Nowcoder
- SSPAI
- Juejin
- Phoenix News
- Chongbuluo
- Lianhe Zaobao
- Coolapk
- Yuanjing Forum
- Reference News
- Sputnik News Agency
- Baidu Tieba
- Kaopu News
- And more...

## Default Configuration

If no news sources are configured, the plugin uses these defaults:

```
The Paper;Baidu Trending;CLS
```

## Usage

1. **Configure news sources**: Set the source names in the web interface or configuration file, separated by semicolons.
2. **Call the plugin**: Users can say "Read the news" or "Get the news."
3. **Specify a source**: Users can say "Read The Paper news" or "Get Baidu Trending."
4. **Get details**: Users can say "Tell me more about this news story."

## How It Works

1. The plugin accepts a source name as a parameter (for example, "source_1"; replace it with an exact name from `CHANNEL_MAP`).
2. It converts the name to the corresponding English ID (such as "thepaper") based on the configured news source list.
3. It calls the API with the English ID to retrieve news data.
4. It returns the news content to the user.

## Notes

1. Source names in the configuration must exactly match the names defined in `CHANNEL_MAP`.
2. Restart the service or reload the configuration after making changes.
3. If a configured news source is invalid, the plugin automatically uses the default sources.
4. Separate news sources with English semicolons (`;`), not Chinese semicolons (`；`).
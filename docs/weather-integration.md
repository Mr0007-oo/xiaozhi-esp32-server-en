# Weather Plugin Guide

## Overview

The `get_weather` plugin is a core feature of the Xiaozhi ESP32 voice assistant. It lets users ask for weather information in locations across China by voice. Based on the QWeather API, it provides current conditions and a seven-day forecast.

## Get an API Key

### 1. Create a QWeather Account

1. Visit the [QWeather console](https://console.qweather.com/).
2. Register an account and verify your email.
3. Sign in to the console.

### 2. Create an Application and Get an API Key

1. In the console, click ["Project Management"](https://console.qweather.com/project?lang=zh) on the right, then select “Create Project”.
2. Enter the project details:
   - **Project name**: for example, “Xiaozhi Voice Assistant”.
3. Click Save.
4. After creating the project, click “Create Credentials” within it.
5. Enter the credential details:
    - **Credential name**: for example, “Xiaozhi Voice Assistant”.
    - **Authentication method**: select “API Key”.
6. Click Save.
7. Copy the `API Key` from the credentials. This is the first required configuration value.

### 3. Get the API Host

1. In the console, click ["Settings"](https://console.qweather.com/setting?lang=zh), then select “API Host”.
2. Find the dedicated `API Host` address assigned to you. This is the second required configuration value.

These steps provide the two required configuration values: `API Key` and `API Host`.

## Choose One Configuration Method
### Method 1: Control Panel Deployment (Recommended)

1. Sign in to the control panel.
2. Open the “Role Configuration” page.
3. Select the agent to configure.
4. Click “Edit Functions”.
5. Find the “Weather” plugin in the parameter settings on the right.
6. Enable “Weather”.
7. Enter the copied `API Key` in `Weather Plugin API Key`.
8. Enter the copied `API Host` in `Developer API Host`.
9. Save the settings, then save the agent configuration.

### Method 2: Single-Module `xiaozhi-server` Deployment
Configure `data/.config.yaml`:

1. Enter the copied `API Key` in `api_key`.
2. Enter the copied `API Host` in `api_host`.
3. Set `default_location` to your city, for example, `Guangzhou`.

```yaml
plugins:
  get_weather:
    api_key: "your QWeather API key"
    api_host: "your QWeather API host"
    default_location: "your default city"
```


# Voiceprint Recognition Setup Guide

This guide has three parts:
- 1. Deploy the voiceprint recognition service
- 2. Configure the voiceprint recognition endpoint for a full-module deployment
- 3. Configure voiceprint recognition for a minimal deployment

# 1. Deploy the Voiceprint Recognition Service

## Step 1: Download the Voiceprint Project Source Code

Open the [voiceprint project](https://github.com/xinnan-tech/voiceprint-api) in a browser.

Find the green `Code` button on the page and click it. Then click `Download ZIP`.

Download the source code archive and extract it on your computer. The extracted directory may be named `voiceprint-api-main`; rename it to `voiceprint-api`.

## Step 2: Confirm That MySQL Is Accessible

Voiceprint recognition requires a `mysql` database. If you have already deployed the `control panel`, you have `mysql` installed and can reuse it.

On the host machine, use the `telnet` command to check whether the `mysql` `3306` port is accessible:
```
telnet 127.0.0.1 3306
```
If port 3306 is accessible, skip the rest of this section and go directly to Step 3.

If it is not accessible, check how you installed `mysql`.

If you installed MySQL using an installer, it may be isolated from the network. Resolve access to its `3306` port first.

If you installed `mysql` using this project's `docker-compose_all.yml`, locate the compose file you used to create the database and change the following:

Before:
```
  xiaozhi-esp32-server-db:
    ...
    networks:
      - default
    expose:
      - 3306
```

After:
```
  xiaozhi-esp32-server-db:
    ...
    networks:
      - default
    ports:
      - "3306:3306"
```

Change `expose` to `ports` under `xiaozhi-esp32-server-db`. Restart MySQL after making the change:

```
# Change to the directory containing docker-compose_all.yml; for example, mine is xiaozhi-server
cd xiaozhi-server
docker compose -f docker-compose_all.yml down
docker compose -f docker-compose_all.yml up -d
```
The database service `xiaozhi-esp32-server-db` is defined in `docker-compose_all.yml`; the minimal `docker-compose.yml` contains only the server itself, so use `docker-compose_all.yml` for both commands.

After starting MySQL, use `telnet` on the host machine again to check whether port `3306` is accessible:
```
telnet 127.0.0.1 3306
```
The port should now be accessible.

## Step 3: Create the Database and Table
If the host machine can access MySQL, create a database named `voiceprint_db` and a `voiceprints` table:

```
CREATE DATABASE voiceprint_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE voiceprint_db;

CREATE TABLE voiceprints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    speaker_id VARCHAR(255) NOT NULL UNIQUE,
    feature_vector LONGBLOB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_speaker_id (speaker_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

## Step 4: Configure the Database Connection

Open the `voiceprint-api` directory and create a directory named `data`.

Copy `voiceprint.yaml` from the root of `voiceprint-api` into `data` and rename it to `.voiceprint.yaml`.

Next, configure the database connection in `.voiceprint.yaml`.

```
mysql:
  host: "127.0.0.1"
  port: 3306
  user: "root"
  password: "your_password"
  database: "voiceprint_db"
```

**Note:** Since the voiceprint recognition service runs in Docker, set `host` to the LAN IP address of the machine running `mysql`.

**Note:** Since the voiceprint recognition service runs in Docker, set `host` to the LAN IP address of the machine running `mysql`.

**Note:** Since the voiceprint recognition service runs in Docker, set `host` to the LAN IP address of the machine running `mysql`.

## Step 5: Start the Service
This is a simple project, and running it with Docker is recommended. If you prefer to run it from source, see [this page](https://github.com/xinnan-tech/voiceprint-api/blob/main/README.md). The Docker instructions follow:

```
# Change to the project source root
cd voiceprint-api

# Clear the cache
docker compose -f docker-compose.yml down
docker stop voiceprint-api
docker rm voiceprint-api
docker rmi ghcr.nju.edu.cn/xinnan-tech/voiceprint-api:latest

# Start the Docker container
docker compose -f docker-compose.yml up -d
# View the logs
docker logs -f voiceprint-api
```

The logs should now include output similar to this:
```
250711 INFO-🚀 Starting: production service (Uvicorn), listening on 0.0.0.0:8005
250711 INFO-============================================================
250711 INFO-Voiceprint endpoint: http://127.0.0.1:8005/voiceprint/health?key=abcd
250711 INFO-============================================================
```

Copy the voiceprint endpoint:

Since you are using Docker, do not use the address above directly.

Since you are using Docker, do not use the address above directly.

Since you are using Docker, do not use the address above directly.

Copy the address into a draft first, and find your computer's LAN IP address. For example, if it is `192.168.1.25`, change the original endpoint:
```
http://127.0.0.1:8005/voiceprint/health?key=abcd

```
to:
```
http://192.168.1.25:8005/voiceprint/health?key=abcd
```

After updating the address, open the `voiceprint endpoint` directly in a browser. If you see output similar to this, it worked:
```
{"total_voiceprints":0,"status":"healthy"}
```

Keep the updated `voiceprint endpoint`; you will need it in the next step.

# 2. Configure Voiceprint Recognition for a Full-Module Deployment

## Step 1: Configure the Endpoint
First, enable voiceprint recognition. In the control panel, click `Parameter Dictionary` at the top, then choose the `System Feature Configuration` page from the dropdown menu. Select `Voiceprint Recognition` and click `Save Configuration`. The `Voiceprint Recognition` button will then appear on new agent cards.

For a full-module deployment, sign in to the control panel with an administrator account, click `Parameter Dictionary` at the top, and select `Parameter Management`.

Search for the `server.voice_print` parameter; its value should be `null`.
Click **Edit**, paste the `voiceprint endpoint` from the previous step into `Parameter Value`, and save.

The voiceprint similarity threshold is controlled by another system parameter, `server.voiceprint_similarity_threshold` (default `0.4`, range `0.0`–`1.0`; higher values are stricter). Change it on the same `Parameter Management` page if needed.

If the setting saves successfully, you can check the result in an agent. If it does not, the control panel cannot reach the voiceprint service, likely because of a network firewall or an incorrect LAN IP address.

## Step 2: Set the Agent Memory Mode

Open your agent's role configuration, set memory to `Local Short-Term Memory`, and make sure to enable `Report Text + Audio`.

## Step 3: Talk to Your Agent

Power on your device and speak to it at a normal speed and pitch.

## Step 4: Register a Voiceprint

In the control panel, open the `Agent Management` page and click the `Voiceprint Recognition` button on the agent's card. Click `Add` at the bottom to register a person's speech as a voiceprint.
It is recommended to fill in the `Description` field in the dialog with details such as the person's occupation, personality, or interests. This helps the agent analyze and understand the speaker.

## Step 5: Verify the Result

Power on your device and ask, "Do you know who I am?" If it can answer, voiceprint recognition is working.

# 3. Configure Voiceprint Recognition for a Minimal Deployment

## Step 1: Configure the Endpoint
Open `xiaozhi-server/data/.config.yaml` (create it if it does not exist), then add or edit the following:

```
# Voiceprint recognition configuration
voiceprint:
  # Voiceprint endpoint
  url: your-voiceprint-endpoint
  # Speaker configuration: speaker_id, name, description
  speakers:
    - "test1,Zhang San,Zhang San is a software developer"
    - "test2,Li Si,Li Si is a product manager"
    - "test3,Wang Wu,Wang Wu is a designer"
  # Voiceprint similarity threshold, range 0.0-1.0, default 0.4
  # Higher values are stricter, reducing false matches but potentially increasing rejections.
  similarity_threshold: 0.4
```

Paste the `voiceprint endpoint` from the previous step into `url`, then save.

Add entries to `speakers` as needed. Note the `speaker_id` value; you will need it when registering voiceprints.

## Step 2: Register a Voiceprint
If the voiceprint service is running, open `http://localhost:8005/voiceprint/docs` in a local browser to view the API documentation. This section explains only how to use the voiceprint registration API.

The voiceprint registration API is `http://localhost:8005/voiceprint/register` and uses the POST method.

The request header must include Bearer Token authentication. The token is the part of the `voiceprint endpoint` after `?key=`. For example, if the registration endpoint is `http://127.0.0.1:8005/voiceprint/health?key=abcd`, the token is `abcd`.

The request body contains a speaker ID (`speaker_id`) and a WAV audio file (`file`). For example:

```
curl -X POST \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "speaker_id=your_speaker_id_here" \
  -F "file=@/path/to/your/file" \
  http://localhost:8005/voiceprint/register
```

Here, `file` is an audio recording of the speaker to register, and `speaker_id` must match the value configured in Step 1. For example, if Zhang San's `speaker_id` in `.config.yaml` is `test1`, use `test1` in the request body when registering Zhang San's voiceprint, and provide an audio recording of Zhang San speaking in `file`.

 ## Step 3: Start the Services

Start the Xiaozhi server and the voiceprint service.

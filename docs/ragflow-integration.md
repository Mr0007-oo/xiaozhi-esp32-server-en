# RAGFlow Integration Guide

This guide has two main parts:

- 1. Deploy RAGFlow.
- 2. Configure the RAGFlow endpoint in the control panel.

If you are familiar with RAGFlow and have already deployed it, skip Part 1 and go directly to Part 2. If you need help deploying RAGFlow so that it can share the `mysql` and `redis` services with `xiaozhi-esp32-server` and reduce resource costs, start with Part 1.

# Part 1: Deploy RAGFlow
## Step 1: Check That MySQL and Redis Are Available

RAGFlow requires a `mysql` database. If you have already deployed the `control panel`, you have `mysql` installed and can reuse it.

On the host machine, use `telnet` to check whether the `mysql` `3306` port and Redis `6379` port are accessible:
``` shell
telnet 127.0.0.1 3306

telnet 127.0.0.1 6379
```
If both ports `3306` and `6379` are accessible, skip the rest of this section and go directly to Step 2.

If they are not accessible, check how you installed `mysql`.

If you installed MySQL using an installer, it may be isolated from the network. Resolve access to its `3306` port first.

If you installed `mysql` using this project's `docker-compose_all.yml`, locate the compose file you used to create the database and change the following:

Before:
``` yaml
  xiaozhi-esp32-server-db:
    ...
    networks:
      - default
    expose:
      - "3306:3306"
  xiaozhi-esp32-server-redis:
    ...
    expose:
      - 6379
```

After:
``` yaml
  xiaozhi-esp32-server-db:
    ...
    networks:
      - default
    ports:
      - "3306:3306"
  xiaozhi-esp32-server-redis:
    ...
    ports:
      - "6379:6379"
```

Change `expose` to `ports` under `xiaozhi-esp32-server-db` and `xiaozhi-esp32-server-redis`. Restart the services after making the change:

``` shell
# Change to the directory containing docker-compose_all.yml; for example, mine is xiaozhi-server
cd xiaozhi-server
docker compose -f docker-compose_all.yml down
docker compose -f docker-compose.yml up -d
```

After starting the services, use `telnet` on the host machine again to check whether ports `3306` and `6379` are accessible:
``` shell
telnet 127.0.0.1 3306

telnet 127.0.0.1 6379
```
The ports should now be accessible.

## Step 2: Create the Database and User
If the host machine can access MySQL, create a database named `rag_flow` and a user named `rag_flow` with the password `infini_rag_flow`.

``` sql
-- Create the database
CREATE DATABASE IF NOT EXISTS rag_flow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create the user and grant privileges
CREATE USER IF NOT EXISTS 'rag_flow'@'%' IDENTIFIED BY 'infini_rag_flow';
GRANT ALL PRIVILEGES ON rag_flow.* TO 'rag_flow'@'%';

-- Refresh privileges
FLUSH PRIVILEGES;
```

## Step 3: Download the RAGFlow Project

Choose a directory on your computer to store the RAGFlow project. For example, I use `/home/system/xiaozhi`.

Use `git` to download the RAGFlow project into this directory. This guide uses version `v0.22.0`.
```
git clone https://ghfast.top/https://github.com/infiniflow/ragflow.git
cd ragflow
git checkout v0.22.0
```
After downloading it, change to the `docker` directory.
``` shell
cd docker
```
Edit `docker-compose.yml` in `ragflow/docker` and remove the `depends_on` configuration from the `ragflow-cpu` and `ragflow-gpu` services to remove the `ragflow-cpu` service's dependency on `mysql`.

Before:
``` yaml
  ragflow-cpu:
    depends_on:
      mysql:
        condition: service_healthy
    profiles:
      - cpu
  ...
  ragflow-gpu:
    depends_on:
      mysql:
        condition: service_healthy
    profiles:
      - gpu
```
After:
``` yaml
  ragflow-cpu:
    profiles:
      - cpu
  ...
  ragflow-gpu:
    profiles:
      - gpu
```

Next, edit `docker-compose-base.yml` in `ragflow/docker` and remove the `mysql` and `redis` configuration.

For example, before removal:
``` yaml
services:
  minio:
    image: quay.io/minio/minio:RELEASE.2025-06-13T11-33-47Z
    ...
  mysql:
    image: mysql:8.0
    ...
  redis:
    image: redis:6.2-alpine
    ...
```

After removal:
``` yaml
services:
  minio:
    image: quay.io/minio/minio:RELEASE.2025-06-13T11-33-47Z
    ...
```
## Step 4: Edit the Environment Variable Configuration

Edit `.env` in the `ragflow/docker` directory. Find and update each of the settings below, one at a time.

Many users overlook the `MYSQL_USER` setting below, which prevents RAGFlow from starting, so this is especially important:

If your `.env` file does not have a `MYSQL_USER` setting, add it.

If your `.env` file does not have a `MYSQL_USER` setting, add it.

``` env
# Port settings
SVR_WEB_HTTP_PORT=8008           # HTTP port
SVR_WEB_HTTPS_PORT=8009          # HTTPS port
# MySQL configuration - update with your local MySQL details
MYSQL_HOST=host.docker.internal  # Use host.docker.internal to let the container access the host service
MYSQL_PORT=3306                  # Local MySQL port
MYSQL_USER=rag_flow              # Username created above; add this setting if it is missing
MYSQL_PASSWORD=infini_rag_flow   # Password set above
MYSQL_DBNAME=rag_flow            # Database name

# Redis configuration - update with your local Redis details
REDIS_HOST=host.docker.internal  # Use host.docker.internal to let the container access the host service
REDIS_PORT=6379                  # Local Redis port
REDIS_PASSWORD=                  # Leave empty if Redis has no password; otherwise, enter its password
```

Note: If Redis does not have a password, also edit `service_conf.yaml.template` in `ragflow/docker` and replace `infini_rag_flow` with an empty string.

Before:
``` shell
redis:
  db: 1
  password: '${REDIS_PASSWORD:-infini_rag_flow}'
  host: '${REDIS_HOST:-redis}:6379'
```
After:
``` shell
redis:
  db: 1
  password: '${REDIS_PASSWORD:-}'
  host: '${REDIS_HOST:-redis}:6379'
```

## Step 5: Start the RAGFlow Service
Run:
``` shell
docker-compose -f docker-compose.yml up -d
```
After it starts, use `docker logs -n 20 -f docker-ragflow-cpu-1` to view the `docker-ragflow-cpu-1` service logs.

If the logs contain no errors, the RAGFlow service started successfully.

# Step 6: Register an Account
Open `http://127.0.0.1:8008` in a browser and click `Sign Up` to register an account.

After registering, click `Sign In` to access RAGFlow. To disable registration and prevent other people from creating accounts, set `REGISTER_ENABLED` to `0` in `.env` under `ragflow/docker`.

``` dotenv
REGISTER_ENABLED=0
```
After making the change, restart the RAGFlow service:
``` shell
docker-compose -f docker-compose.yml down
docker-compose -f docker-compose.yml up -d
```

# Step 7: Configure Models in RAGFlow
Open `http://127.0.0.1:8008` in a browser, click `Sign In`, and log in to RAGFlow. Click the `profile icon` in the upper-right corner to open the settings.
In the left navigation, click `Model Providers` to open the model configuration page. Under `Available Models` on the right, select `LLM`, choose your model provider from the list, click `Add`, and enter your API key.
Then select `TEXT EMBEDDING`, choose your model provider from the list, click `Add`, and enter your API key.
Finally, refresh the page, open the LLM and Embedding lists under `Set Default Models`, and select the models you want to use. Confirm that your API key has access to the relevant service. For example, check the provider's website to see whether using its embedding model requires purchasing a resource package.


# Part 2: Configure the RAGFlow Service

# Step 1: Sign In to RAGFlow
Open `http://127.0.0.1:8008` in a browser and click `Sign In` to log in to RAGFlow.

Click the `profile icon` in the upper-right corner to open the settings. In the left navigation, click `API`, then click the `API Key` button. A dialog appears.

Click `Create new Key` in the dialog to generate an API key. Copy this `API Key`; you will need it later.

# Step 2: Configure RAGFlow in the Control Panel
Make sure your control panel version is `0.8.7` or later. Sign in to the control panel as the super administrator.

First, enable the knowledge base feature. In the top navigation, click `Parameter Dictionary`, then select the `System Feature Configuration` page from the dropdown menu. Check `Knowledge Base` and click `Save Configuration`. The `Knowledge Base` feature will then appear in the navigation.

In the top navigation, click `Model Configuration`, then click `Knowledge Base` in the left navigation. Find `RAG_RAGFlow` in the list and click `Edit`.

For `Service URL`, enter `http://your-RAGFlow-server-LAN-IP:8008`. For example, if the RAGFlow server's LAN IP is `192.168.1.100`, enter `http://192.168.1.100:8008`.

For `API Key`, enter the key you copied earlier.

Finally, click **Save**.

# Step 3: Create a Knowledge Base
Sign in to the control panel as the super administrator. In the top navigation, click `Knowledge Base`, then click `Add` in the lower-left corner of the list. Enter a name and description for the knowledge base, then save.

To help the LLM understand and retrieve knowledge effectively, use a meaningful name and description. For example, for a knowledge base about a `Company Overview`, use that as the name and describe it as containing company information such as general details, services, contact numbers, and addresses.

After saving, the knowledge base appears in the list. Click `View` for the one you just created to open its details.

On the knowledge base details page, click `Add` in the lower-left corner to upload documents.

After uploading, the document appears on the details page. Click `Parse` next to it to process the document.

When parsing is complete, you can review the generated chunks. Click `Retrieval Test` on the details page to test knowledge base retrieval.

# Step 4: Connect an Agent to the RAGFlow Knowledge Base
Sign in to the control panel. In the top navigation, click `Agents`, find the agent you want to configure, and click `Configure Role`.

Click `Edit Functions` to the left of Intent Recognition. In the dialog, select the knowledge base to add, then save.

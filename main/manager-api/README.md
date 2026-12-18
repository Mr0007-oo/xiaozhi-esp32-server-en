This is a development document. To deploy the Xiaozhi server, [see the deployment guide here](../../README.md#%E9%83%A8%E7%BD%B2%E6%96%87%E6%A1%A3).

# Project Overview

`manager-api` is developed using the Spring Boot framework.

Use a code editor for development. When importing the project, select the `manager-api` folder as the project directory.

# Development Environment
JDK 21
Maven 3.8+
MySQL 8.0+
Redis 5.0+
Vue 3.x

# API Documentation
After startup, open: http://localhost:8002/xiaozhi/doc.html

# Run Tests
There are two types of tests: unit tests and integration tests that require live MySQL and Redis connections (`DeviceTest`, `loginControllerTest`, and `ModelConfigPersistenceTest`).

Integration tests require MySQL 8 and Redis 8 to be running. If they are unavailable, the affected test classes are skipped so the build does not fail; the logs identify the missing dependency. CI behaves differently: if a dependency is unreachable, the build fails rather than skipping tests, preventing the checks from being silently bypassed.

Start both dependencies locally with Docker:

```bash
docker run -d --name xiaozhi-mysql -p 3306:3306 \
  -e MYSQL_ROOT_PASSWORD=123456 -e MYSQL_DATABASE=xiaozhi_esp32_server mysql:8.0
docker run -d --name xiaozhi-redis -p 6379:6379 redis:8.0
```

Run all tests:

```bash
mvn -B test -DskipTests=false
```

To build without running tests:

```bash
mvn -B package -DskipTests=true
```


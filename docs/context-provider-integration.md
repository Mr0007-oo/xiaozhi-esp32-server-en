# Context Provider Guide

## Overview

`Context providers` add data sources to the context in Xiaozhi's system prompt.

At the moment Xiaozhi is awakened, a `context provider` retrieves data from an external system and dynamically injects it into the large language model's system prompt.
This allows Xiaozhi to perceive the state of something in the world as it wakes up.

This differs fundamentally from MCP and memory: a `context provider` always supplies data about the world; `memory (Mem)` tells Xiaozhi what was discussed previously; `MCP(function_call)` is used when a capability or knowledge needs to be called.

With this feature, as soon as Xiaozhi wakes up it can "perceive":
- Human health sensor data (temperature, blood pressure, blood oxygen, etc.).
- Real-time business data (server load, tasks, stock information, etc.).
- Any text information available through an HTTP API.

**Note:** This feature lets Xiaozhi perceive the state of things when it wakes up. If you want it to retrieve current state information in real time after waking, combine this feature with MCP tool calls.

## How It Works

1. **Configure sources:** The user configures one or more HTTP API URLs.
2. **Trigger requests:** When building the prompt, the system requests data from all configured APIs if it finds the `{{ dynamic_context }}` placeholder in the template.
3. **Inject automatically:** The system formats the API responses as a Markdown list and replaces the `{{ dynamic_context }}` placeholder.

## API Requirements

For Xiaozhi to parse the data correctly, your API must meet these requirements:

- **HTTP method:** `GET`
- **Request header:** The system automatically adds a `device-id` field to the request header.
- **Response format:** Must be JSON and contain `code` and `data` fields.

### Response Examples

**Case 1: Return key-value pairs**
```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "\u5ba2\u5385\u6e29\u5ea6": "26\u2103",
    "\u5ba2\u5385\u6e7f\u5ea6": "45%",
    "\u5927\u95e8\u72b6\u6001": "Closed"
  }
}
```
*Injected result:*
```markdown
<context>
- **Living room temperature:** 26°C
- **Living room humidity:** 45%
- **Front door status:** Closed
</context>
```

**Case 2: Return a list**
```json
{
  "code": 0,
  "data": [
    "You have 10 tasks",
    "The car is currently traveling at 100 km/h"
  ]
}
```
*Injected result:*
```markdown
<context>
- You have 10 tasks
- The car is currently traveling at 100 km/h
</context>
```

## Configuration

### Option 1: Configure in the Control Panel (Full-Module Deployment)

1. Sign in to the control panel and open the **Role Configuration** page.
2. Find the **Context Provider** setting and click **Edit Sources**.
3. Click **Add** and enter your API URL.
4. If the API requires authentication, add `Authorization` or another header under **Request Headers**.
5. Save the configuration.

### Option 2: Configure in a File (Single-Module Deployment)

Edit `xiaozhi-server/data/.config.yaml` and add a `context_providers` section:

```yaml
# Context provider configuration
context_providers:
  - url: "http://api.example.com/data"
    headers:
      Authorization: "Bearer your-token"
  - url: "http://another-api.com/data"
```

## Enable the Feature

By default, the system prompt template file (`data/.agent-base-prompt.txt`) already contains the `{{ dynamic_context }}` placeholder, so you do not need to add it manually.

**Example:**

```markdown
<context>
Important: The following information is already up to date. Use it directly; there is no need to query it with a tool.
- **Device ID:** {{device_id}}
- **Current time:** {{current_time}}
...
{{ dynamic_context }}
</context>
```

**Note:** If you do not need this feature, either **leave all context providers unconfigured** or **remove** the `{{ dynamic_context }}` placeholder from the prompt template.

## Appendix: Mock Test Server Example

For testing and development, this guide includes a simple Python mock server script. Run it locally to simulate an API.

**mock_api_server.py**

```python
import http.server
import socketserver
import json
from urllib.parse import urlparse, parse_qs

# Set the port number
PORT = 8081

class MockRequestHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        # Parse the path and parameters
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        query = parse_qs(parsed_path.query)

        response_data = {}
        status_code = 200

        print(f"Request received: {path}, parameters: {query}")

        # Case 1: Simulate health data (return a dictionary)
        # Path: /health
        # Get device_id from the header
        if path == "/health":
            device_id = self.headers.get("device-id", "unknown_device")
            print(f"device_id: {device_id}")
            response_data = {
                "code": 0,
                "msg": "success",
                "data": {
                    "\u6d4b\u8bd5\u8bbe\u5907ID": device_id,
                    "\u5fc3\u7387": "80 bpm",
                    "\u8840\u538b": "120/80 mmHg",
                    "\u72b6\u6001": "Good"
                }
            }

        # Case 2: Simulate a news list (return a list)
        # No parameters: /news/list
        elif path == "/news/list":
            response_data = {
                "code": 0,
                "msg": "success",
                "data": [
                    "Top story: Python 3.14 released",
                    "Technology news: AI assistants are changing lives",
                    "Local news: Heavy rain is expected tomorrow; remember to bring an umbrella"
                ]
            }

        # Case 3: Simulate a weather summary (return a string)
        # No parameters: /weather/simple
        elif path == "/weather/simple":
            response_data = {
                "code": 0,
                "msg": "success",
                "data": "Sunny becoming cloudy today, temperatures 20-25 degrees, good air quality, suitable for going out."
            }

        # Case 4: Simulate device details (query parameter style)
        # Path: /device/info
        # Get device_id from the header
        elif path == "/device/info":
            device_id = self.headers.get("device-id", "unknown_device")
            response_data = {
                "code": 0,
                "msg": "success",
                "data": {
                    "\u67e5\u8be2\u65b9\u5f0f": "Header parameter",
                    "\u8bbe\u5907ID": device_id,
                    "\u7535\u91cf": "85%",
                    "\u56fa\u4ef6": "v2.0.1"
                }
            }
        
        # Case 5: 404 Not Found
        else:
            status_code = 404
            response_data = {"error": "Endpoint not found"}

        # Send the response
        self.send_response(status_code)
        self.send_header('Content-type', 'application/json; charset=utf-8')
        self.end_headers()
        self.wfile.write(json.dumps(response_data, ensure_ascii=False).encode('utf-8'))

# Start the server
# Allow address reuse to prevent errors when restarting quickly
socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(("", PORT), MockRequestHandler) as httpd:
    print(f"==================================================")
    print(f"Mock API server started: http://localhost:{PORT}")
    print(f"Available endpoints:")
    print(f"1. [Dictionary] http://localhost:{PORT}/health")
    print(f"2. [List] http://localhost:{PORT}/news/list")
    print(f"3. [Text] http://localhost:{PORT}/weather/simple")
    print(f"4. [Parameters] http://localhost:{PORT}/device/info")
    print(f"==================================================")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nService stopped")
```

This is a development document. To deploy the Xiaozhi server, [see the deployment guide here](../../README.md#%E9%83%A8%E7%BD%B2%E6%96%87%E6%A1%A3).

For all-in-one digital-human deployment, Kiosk full-screen startup, and system configuration, [see the all-in-one deployment guide](../../docs/all-in-one-digital-human-setup.md).

For wake-word model downloads, runtime configuration, and detailed usage instructions, [see the wake-word guide](../../docs/digital-human-wakeword.md).

# Project Overview

`digital-human` is a standalone digital-human testing module. It provides a local test page, frontend interaction resources, a wake-word runtime, and an event bridge for testing the complete digital-human interaction flow.

# Quick Start

Install the dependencies:

```bash
pip install -r wakeword_runtime/requirements.txt
```

Start the module:

```bash
python start.py
```

# Endpoints

After startup, these endpoints are available:

- Page: http://127.0.0.1:8006/index.html
- Event bridge: ws://127.0.0.1:8006/wakeword-ws
- Health check: http://127.0.0.1:8006/health

# Directory Structure

- `start.py`: module entry point
- `index.html`: entry point for the digital-human test page
- `wakeword_runtime`: local wake-word runtime and configuration
- `js`, `css`: frontend scripts and styles for the page
- `images`, `resources`: page assets

# Related Documentation

- All-in-one deployment guide: for deploying the complete system on x86 devices, Kiosk display, and startup configuration
	[../../docs/all-in-one-digital-human-setup.md](../../docs/all-in-one-digital-human-setup.md)
- Wake-word guide: for wake-word model downloads, runtime configuration, and local debugging
	[../../docs/digital-human-wakeword.md](../../docs/digital-human-wakeword.md)

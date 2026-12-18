# WebSocket Keepalive (ping / pong)

The client periodically sends `ping`; the server replies with `pong` and refreshes the connection activity timestamp. This keeps the connection alive and checks that the link is still active.

## Purpose

- By default, the server closes the connection if it receives no voice or activity data for 120 seconds (`close_connection_no_voice_time`). A client may otherwise be disconnected during silent periods; heartbeats prevent this.
- The client uses incoming `pong` messages to determine whether the link is alive, avoiding situations where the page shows “connected” but the connection is unusable.

## Message Format and Fields

Client → Server:

```json
{ "type": "ping" }
```

Server → Client:

```json
{ "type": "pong", "timestamp": "2026-11-24 10:20:30" }
```

| Field | Description |
| --- | --- |
| `type` | Always `ping` / `pong`; the server routes messages to `PingMessageHandler` based on this field |
| `timestamp` | Server local time, used only for log diagnostics. The client does not use this field to determine timeouts |

## Intervals

| Item | Value | Description |
| --- | --- | --- |
| `ping` interval | 10 seconds | Much shorter than the server's 120-second inactivity timeout |
| `pong` timeout | 30 seconds | About three heartbeat intervals; if no response arrives within this time, the link is considered dead |

- Heartbeats are WebSocket text frames (JSON) and do not use the binary audio channel.
- The client checks whether it has ever received a `pong`: if none has arrived, it does not forcibly disconnect on timeout (for compatibility with servers where heartbeats are disabled). A timeout is reported only after a `pong` has been received and the connection is subsequently lost.
- The server enables heartbeats after the handshake completes (when it receives `hello`) and stops and clears the timer when the connection closes or the user hangs up.

## Handling Disconnections

| Scenario | Trigger | Client behavior |
| --- | --- | --- |
| Heartbeat timeout | A `pong` has been received, then no further response arrives for over 30 seconds | Close the connection and prompt the user to reconnect |
| Server / network disconnect | The connection closes without the user hanging up | Release the connection, stop recording, clear timers, and prompt the user to reconnect |
| User hangs up | The user closes the connection | Close silently without reporting an error |

Each client defines its own message and reconnection behavior (for example, “Connection lost. Please dial again.”); the server does not prescribe specific wording.

## Enable Heartbeats

Heartbeats are disabled by default. The server ignores incoming `ping` messages and does not reply with `pong`. Enable the `enable_websocket_ping` setting and restart `xiaozhi-server` to apply the change.

In the control panel, open “Parameter Dictionary → Parameter Management”:

1. Search for the parameter code `enable_websocket_ping` (① in the image).
2. Set its value to `true` (② in the image) and confirm its type is boolean.
3. Save, then restart the `xiaozhi-server` service for the setting to take effect.

![Enable WebSocket keepalive](images/websocket-ping-enable.png)

### Verify

The following message in the service log (debug level) indicates that heartbeats are enabled:

```text
Received PING message; sending PONG response
```

If you see `WebSocket heartbeat is disabled; ignoring PING message`, the setting has not taken effect.

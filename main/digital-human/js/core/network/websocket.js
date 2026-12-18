// WebSocket message handling module
import { getConfig, saveConnectionUrls } from '../../config/manager.js?v=0207';
import { uiController } from '../../ui/controller.js?v=0207';
import { log } from '../../utils/logger.js?v=0207';
import { getAudioPlayer } from '../audio/player.js?v=0207';
import { getAudioRecorder } from '../audio/recorder.js?v=0207';
import { executeMcpTool, getMcpTools, setWebSocket as setMcpWebSocket } from '../mcp/tools.js?v=0207';
import { webSocketConnect } from './ota-connector.js?v=0207';

// WebSocket handler class
export class WebSocketHandler {
    constructor() {
        this.websocket = null;
        this.onConnectionStateChange = null;
        this.onRecordButtonStateChange = null;
        this.onChatMessage = null; // Added: chat message callback
        this.currentSessionId = null;
        this.isRemoteSpeaking = false;
    }

    // Send the hello handshake message.
    async sendHelloMessage() {
        if (!this.websocket || this.websocket.readyState !== WebSocket.OPEN) return false;

        try {
            const config = getConfig();

            const helloMessage = {
                type: 'hello',
                device_id: config.deviceId,
                device_name: config.deviceName,
                device_mac: config.deviceMac,
                token: config.token,
                // Raw PCM: both uplink and downlink use 16-bit little-endian streams; use the server's hello echo for the actual downlink sample rate.
                audio_params: {
                    format: 'pcm',
                    // Capture at a fixed 16 kHz; the server parses at 16 kHz. Do not send uplink audio if unsupported.
                    sample_rate: 16000,
                    channels: 1,
                    frame_duration: 60
                },
                features: {
                    mcp: true,
                    emoji: config.emojiEnabled
                }
            };

            log('Sending hello handshake message', 'info');
            this.websocket.send(JSON.stringify(helloMessage));

            return new Promise(resolve => {
                const timeout = setTimeout(() => {
                    log('Timed out waiting for hello response', 'error');
                    log('Tip: Try clicking "Test Authentication" to troubleshoot the connection', 'info');
                    resolve(false);
                }, 5000);

                const onMessageHandler = (event) => {
                    try {
                        const response = JSON.parse(event.data);
                        if (response.type === 'hello' && response.session_id) {
                            log(`Server handshake successful; session ID: ${response.session_id}`, 'success');
                            clearTimeout(timeout);
                            this.websocket.removeEventListener('message', onMessageHandler);
                            resolve(true);
                        }
                    } catch (e) {
                        // Ignore non-JSON messages.
                    }
                };

                this.websocket.addEventListener('message', onMessageHandler);
            });
        } catch (error) {
            log(`Error sending hello message: ${error.message}`, 'error');
            return false;
        }
    }

    _sendWakeupMessages(sessionId) {
        if (!this.websocket || this.websocket.readyState !== WebSocket.OPEN) return;

        // listen detect
        this.websocket.send(JSON.stringify({
            session_id: sessionId,
            type: 'listen',
            state: 'detect',
            text: '嘿，你好呀'
        }));
        log('Sending listen detect message; wake word: 嘿，你好呀', 'info');

        // listen start: begin listening.
        this.websocket.send(JSON.stringify({
            session_id: sessionId,
            type: 'listen',
            state: 'start',
            mode: 'auto'
        }));
        log('Sending listen start message', 'info');
    }

    // Handle a text message.
    handleTextMessage(message) {
        if (message.type === 'hello') {
            log(`Server response: ${JSON.stringify(message, null, 2)}`, 'success');
            // Get the downlink sample rate from the server's hello echo.
            const downlinkRate = message.audio_params?.sample_rate;
            if (downlinkRate) {
                getAudioPlayer().setDownlinkSampleRate(downlinkRate);
            }
            window.cameraAvailable = true;
            log('Connected successfully; the camera is available', 'success');
            uiController.updateDialButton(true);

            this._sendWakeupMessages(message.session_id);

            uiController.startAIChatSession();
        } else if (message.type === 'tts') {
            this.handleTTSMessage(message);
        } else if (message.type === 'audio') {
            log(`Received audio control message: ${JSON.stringify(message)}`, 'info');
        } else if (message.type === 'stt') {
            log(`Recognition result: ${message.text}`, 'info');
            // Check whether the device needs to be bound.
            if (message.text && (message.text.includes('绑定') || message.text.includes('bind'))) {
                log('Received a device binding prompt; updating camera status', 'warning');
                window.cameraAvailable = false;
                // Turn off the camera.
                if (typeof window.stopCamera === 'function') {
                    window.stopCamera();
                }
                // Update the camera button state.
                const cameraBtn = document.getElementById('cameraBtn');
                if (cameraBtn) {
                    cameraBtn.classList.remove('camera-active');
                    cameraBtn.querySelector('.btn-text').textContent = 'Camera';
                    cameraBtn.disabled = true;
                    cameraBtn.title = 'Bind the verification code first';
                }
            }
            // Use the new chat message callback to display STT messages.
            if (this.onChatMessage && message.text) {
                this.onChatMessage(message.text, true);
            }
        } else if (message.type === 'llm') {
            log(`LLM response: ${message.text}`, 'info');
            // Use the new chat message callback to display LLM responses.
            if (this.onChatMessage && message.text) {
                this.onChatMessage(message.text, false);
            }

            // If an emotion is included, update the sessionStatus emotion and trigger a Live2D action.
            if (message.text && /[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/u.test(message.text)) {
                // Trigger a Live2D emotion action.
                if (message.emotion) {
                    console.log(`Received emotion message: emotion=${message.emotion}, text=${message.text}`);
                    this.triggerLive2DEmotionAction(message.emotion);
                }
            }

            // Add the text to the conversation only if it contains more than an emotion.
            // Remove the emotion from the text and check whether any content remains.
            const textWithoutEmoji = message.text ? message.text.replace(/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, '').trim() : '';
            if (textWithoutEmoji && this.onChatMessage) {
                this.onChatMessage(message.text, false);
            }
        } else if (message.type === 'mcp') {
            this.handleMCPMessage(message);
        } else {
            log(`Unknown message type: ${message.type}`, 'info');
            if (this.onChatMessage) {
                this.onChatMessage(`Unknown message type: ${message.type}\n${JSON.stringify(message, null, 2)}`, false);
            }
        }
    }

    // Handle a TTS message.
    handleTTSMessage(message) {
        if (message.state === 'start') {
            log('Server started sending speech', 'info');
            this.currentSessionId = message.session_id;
            this.isRemoteSpeaking = true;

            // Start the Live2D speaking animation.
            this.startLive2DTalking();
        } else if (message.state === 'sentence_start') {
            log(`Server sent a speech segment: ${message.text}`, 'info');
            this.ttsSentenceCount = (this.ttsSentenceCount || 0) + 1;

            if (message.text && this.onChatMessage) {
                this.onChatMessage(message.text, false);
            }

            // Ensure the animation runs when a sentence starts.
            const live2dManager = window.chatApp?.live2dManager;
            if (live2dManager && !live2dManager.isTalking) {
                this.startLive2DTalking();
            }
        } else if (message.state === 'sentence_end') {
            log(`Speech segment ended: ${message.text}`, 'info');

            // Do not clear the animation at the end of a sentence; wait for the next sentence or final stop.
        } else if (message.state === 'stop') {
            log('Server speech transmission ended; clearing all audio buffers', 'info');

            // Clear all audio buffers and stop playback.
            const audioPlayer = getAudioPlayer();
            audioPlayer.clearAllAudio();

            this.isRemoteSpeaking = false;
            if (this.onRecordButtonStateChange) {
                this.onRecordButtonStateChange(false);
            }

            // Delay stopping the Live2D speaking animation so all sentences can finish playing.
            setTimeout(() => {
                this.stopLive2DTalking();
                this.ttsSentenceCount = 0; // Reset the counter.
            }, 1000); // 1-second delay to ensure all sentences have finished.
        }
    }

    // Start the Live2D speaking animation.
    startLive2DTalking() {
        try {
            // Get the Live2D manager instance.
            const live2dManager = window.chatApp?.live2dManager;
            if (live2dManager && live2dManager.live2dModel) {
                // Use the audio player's analyser node.
                live2dManager.startTalking();
                log('Live2D speaking animation started', 'info');
            }
        } catch (error) {
            log(`Failed to start Live2D speaking animation: ${error.message}`, 'error');
        }
    }

    // Stop the Live2D speaking animation.
    stopLive2DTalking() {
        try {
            const live2dManager = window.chatApp?.live2dManager;
            if (live2dManager) {
                live2dManager.stopTalking();
                log('Live2D speaking animation stopped', 'info');
            }
        } catch (error) {
            log(`Failed to stop Live2D speaking animation: ${error.message}`, 'error');
        }
    }

    // Initialize the Live2D audio analyser.
    initializeLive2DAudioAnalyzer() {
        try {
            const live2dManager = window.chatApp?.live2dManager;
            if (live2dManager) {
                // Initialize the audio analyser (using the audio player's context).
                if (live2dManager.initializeAudioAnalyzer()) {
                    log('Live2D audio analyser initialized and connected to the audio player', 'success');
                } else {
                    log('Live2D audio analyser initialization failed; using simulated animation', 'warning');
                }
            }
        } catch (error) {
            log(`Failed to initialize the Live2D audio analyser: ${error.message}`, 'error');
        }
    }

    // Handle an MCP message.
    handleMCPMessage(message) {
        const payload = message.payload || {};
        log(`Received from server: ${JSON.stringify(message)}`, 'info');

        if (payload.method === 'tools/list') {
            const tools = getMcpTools();

            const replyMessage = JSON.stringify({
                "session_id": message.session_id || "",
                "type": "mcp",
                "payload": {
                    "jsonrpc": "2.0",
                    "id": payload.id,
                    "result": {
                        "tools": tools
                    }
                }
            });
            log(`Client report: ${replyMessage}`, 'info');
            this.websocket.send(replyMessage);
            log(`Replied with MCP tool list: ${tools.length} tools`, 'info');

        } else if (payload.method === 'tools/call') {
            const toolName = payload.params?.name;
            const toolArgs = payload.params?.arguments;

            log(`Calling tool: ${toolName}; parameters: ${JSON.stringify(toolArgs)}`, 'info');

            executeMcpTool(toolName, toolArgs).then(result => {
                const replyMessage = JSON.stringify({
                    "session_id": message.session_id || "",
                    "type": "mcp",
                    "payload": {
                        "jsonrpc": "2.0",
                        "id": payload.id,
                        "result": {
                            "content": [
                                {
                                    "type": "text",
                                    "text": JSON.stringify(result)
                                }
                            ],
                            "isError": false
                        }
                    }
                });

                log(`Client report: ${replyMessage}`, 'info');
                this.websocket.send(replyMessage);
            }).catch(error => {
                log(`Tool execution failed: ${error.message}`, 'error');
                const errorReply = JSON.stringify({
                    "session_id": message.session_id || "",
                    "type": "mcp",
                    "payload": {
                        "jsonrpc": "2.0",
                        "id": payload.id,
                        "error": {
                            "code": -32603,
                            "message": error.message
                        }
                    }
                });
                this.websocket.send(errorReply);
            });
        } else if (payload.method === 'initialize') {
            log(`Received tool initialization request: ${JSON.stringify(payload.params)}`, 'info');
            // Save the vision analysis endpoint URL.
            const visionUrl = document.getElementById('visionUrl');
            const visionConfig = payload?.params?.capabilities?.vision;
            if (visionConfig && typeof visionConfig === 'object' && visionConfig.url && visionConfig.token) {
                const visionConfigStr = JSON.stringify(visionConfig);
                localStorage.setItem('xz_tester_vision', visionConfigStr);
                if (visionUrl) visionUrl.value = visionConfig.url;
            } else {
                localStorage.removeItem('xz_tester_vision');
                if (visionUrl) visionUrl.value = '';
            }

            const replyMessage = JSON.stringify({
                "session_id": message.session_id || "",
                "type": "mcp",
                "payload": {
                    "jsonrpc": "2.0",
                    "id": payload.id,
                    "result": {
                        "protocolVersion": "2024-11-05",
                        "capabilities": {
                            "tools": {}
                        },
                        "serverInfo": {
                            "name": "xiaozhi-web-test",
                            "version": "2.1.0"
                        }
                    }
                }
            });
            log(`Replied with initialization response`, 'info');
            this.websocket.send(replyMessage);
        } else {
            log(`Unknown MCP method: ${payload.method}`, 'warning');
        }
    }

    // Handle a binary message.
    async handleBinaryMessage(data) {
        try {
            let arrayBuffer;
            if (data instanceof ArrayBuffer) {
                arrayBuffer = data;
            } else if (data instanceof Blob) {
                arrayBuffer = await data.arrayBuffer();
                log(`Received Blob audio data, size: ${arrayBuffer.byteLength} bytes`, 'debug');
            } else {
                log(`Received binary data of an unknown type: ${typeof data}`, 'warning');
                return;
            }

            const pcmData = new Uint8Array(arrayBuffer);
            const audioPlayer = getAudioPlayer();
            audioPlayer.enqueueAudioData(pcmData);
        } catch (error) {
            log(`Error handling binary message: ${error.message}`, 'error');
        }
    }

    // Connect to the WebSocket server.
    async connect() {
        const config = getConfig();
        log('Checking OTA status...', 'info');
        saveConnectionUrls();

        try {
            const otaUrl = document.getElementById('otaUrl').value.trim();
            const ws = await webSocketConnect(otaUrl, config);
            if (ws === undefined) {
                return false;
            }
            this.websocket = ws;

            // Set the binary data type to ArrayBuffer.
            this.websocket.binaryType = 'arraybuffer';

            // Set the WebSocket instance for the MCP module.
            setMcpWebSocket(this.websocket);

            // Set the recorder's WebSocket.
            const audioRecorder = getAudioRecorder();
            audioRecorder.setWebSocket(this.websocket);

            this.setupEventHandlers();

            return true;
        } catch (error) {
            log(`Connection error: ${error.message}`, 'error');
            if (this.onConnectionStateChange) {
                this.onConnectionStateChange(false);
            }
            return false;
        }
    }

    // Set up event handlers.
    setupEventHandlers() {
        this.websocket.onopen = async () => {
            const url = document.getElementById('serverUrl').value;
            log(`Connected to server: ${url}`, 'success');

            if (this.onConnectionStateChange) {
                this.onConnectionStateChange(true);
            }

            // After connecting, the default state is listening.
            this.isRemoteSpeaking = false;

            // Initialize the Live2D audio analyser after the WebSocket connection succeeds.
            this.initializeLive2DAudioAnalyzer();

            await this.sendHelloMessage();
        };

        this.websocket.onclose = () => {
            log('Disconnected', 'info');

            if (this.onConnectionStateChange) {
                this.onConnectionStateChange(false);
            }

            const audioRecorder = getAudioRecorder();
            audioRecorder.stop();

            // Turn off the camera.
            if (typeof window.stopCamera === 'function') {
                window.stopCamera();
            }

            // Hide the camera display area.
            const cameraContainer = document.getElementById('cameraContainer');
            if (cameraContainer) {
                cameraContainer.classList.remove('active');
            }
        };

        this.websocket.onerror = (error) => {
            log(`WebSocket error: ${error.message || 'Unknown error'}`, 'error');
            uiController.addChatMessage(`⚠️ WebSocket error: ${error.message || 'Unknown error'}`, false);
            if (this.onConnectionStateChange) {
                this.onConnectionStateChange(false);
            }
        };

        this.websocket.onmessage = (event) => {
            try {
                if (typeof event.data === 'string') {
                    const message = JSON.parse(event.data);
                    this.handleTextMessage(message);
                } else {
                    this.handleBinaryMessage(event.data);
                }
            } catch (error) {
                log(`Error handling WebSocket message: ${error.message}`, 'error');
                // Do not use the old addMessage function because conversationDiv does not exist.
                // Error messages are displayed another way.
            }
        };
    }

    // Disconnect.
    disconnect() {
        if (!this.websocket) return;

        this.websocket.close();
        const audioRecorder = getAudioRecorder();
        audioRecorder.stop();

        // Turn off the camera.
        if (typeof window.stopCamera === 'function') {
            window.stopCamera();
        }

        // Hide the camera display area.
        const cameraContainer = document.getElementById('cameraContainer');
        if (cameraContainer) {
            cameraContainer.classList.remove('active');
        }
    }

    // Send a text message.
    sendTextMessage(text) {
        if (text === '' || !this.websocket || this.websocket.readyState !== WebSocket.OPEN) {
            return false;
        }

        try {
            // If the other side is speaking, send an interruption message first.
            if (this.isRemoteSpeaking && this.currentSessionId) {
                const abortMessage = {
                    session_id: this.currentSessionId,
                    type: 'abort',
                    reason: 'wake_word_detected'
                };
                this.websocket.send(JSON.stringify(abortMessage));
                log('Sending interruption message', 'info');
            }

            const listenMessage = {
                type: 'listen',
                state: 'detect',
                text: text
            };

            this.websocket.send(JSON.stringify(listenMessage));
            log(`Sending text message: ${text}`, 'info');

            return true;
        } catch (error) {
            log(`Error sending message: ${error.message}`, 'error');
            return false;
        }
    }

    /**
     * Trigger a Live2D emotion action.
     * @param {string} emotion - Emotion name
     */
    triggerLive2DEmotionAction(emotion) {
        try {
            const live2dManager = window.chatApp?.live2dManager;
            if (live2dManager && typeof live2dManager.triggerEmotionAction === 'function') {
                live2dManager.triggerEmotionAction(emotion);
                log(`Triggering Live2D emotion action: ${emotion}`, 'info');
            } else {
                log(`Cannot trigger Live2D emotion action: manager not found or method unavailable`, 'warning');
            }
        } catch (error) {
            log(`Failed to trigger Live2D emotion action: ${error.message}`, 'error');
        }
    }

    // Get the WebSocket instance.
    getWebSocket() {
        return this.websocket;
    }

    // Check whether connected.
    isConnected() {
        return this.websocket && this.websocket.readyState === WebSocket.OPEN;
    }
}

// Create a singleton.
let wsHandlerInstance = null;

export function getWebSocketHandler() {
    if (!wsHandlerInstance) {
        wsHandlerInstance = new WebSocketHandler();
    }
    return wsHandlerInstance;
}

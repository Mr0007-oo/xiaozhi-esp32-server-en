// Audio playback module (raw PCM downlink: the server sends 16-bit little-endian streams directly).
import BlockingQueue from '../../utils/blocking-queue.js?v=0207';
import { log } from '../../utils/logger.js?v=0207';
import { createStreamingContext } from './stream-context.js?v=0207';

// Audio player class
export class AudioPlayer {
    constructor() {
        // Audio parameters
        this.SAMPLE_RATE = 16000;           // Capture/uplink sample rate and AudioContext rate
        this.DOWNLINK_SAMPLE_RATE = 16000;  // Downlink sample rate, based on the server's hello echo
        this.CHANNELS = 1;
        this.MIN_AUDIO_DURATION = 0.12;

        // State
        this.audioContext = null;
        this.streamingContext = null;
        this.queue = new BlockingQueue();
        this.isPlaying = false;
    }

    // Get or create an AudioContext.
    getAudioContext() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)({
                sampleRate: this.SAMPLE_RATE,
                latencyHint: 'interactive'
            });
            log('Creating audio context, sample rate: ' + this.SAMPLE_RATE + 'Hz', 'debug');
        }
        return this.audioContext;
    }

    // Update the downlink sample rate from the server echo (raw PCM has no container header).
    setDownlinkSampleRate(rate) {
        if (!rate || rate === this.DOWNLINK_SAMPLE_RATE) return;
        this.DOWNLINK_SAMPLE_RATE = rate;
        if (this.streamingContext) {
            this.streamingContext.sampleRate = rate;
        }
        log(`Downlink sample rate set to ${rate}Hz`, 'info');
    }

    // Start audio buffering.
    async startAudioBuffering() {
        log("Starting audio buffering...", 'info');

        const timeout = 400;
        while (true) {
            const packets = await this.queue.dequeue(
                6,
                timeout,
                (count) => {
                    log(`Buffering timed out with ${count} packets; starting playback`, 'info');
                }
            );
            if (packets.length) {
                log(`Buffered ${packets.length} audio packets; starting playback`, 'info');
                this.streamingContext.pushAudioBuffer(packets);
            }

            while (true) {
                const data = await this.queue.dequeue(99, 30);
                if (data.length) {
                    this.streamingContext.pushAudioBuffer(data);
                } else {
                    break;
                }
            }
        }
    }

    // Play buffered audio.
    async playBufferedAudio() {
        try {
            this.audioContext = this.getAudioContext();

            if (!this.streamingContext) {
                this.streamingContext = createStreamingContext(
                    this.audioContext,
                    this.DOWNLINK_SAMPLE_RATE,
                    this.CHANNELS,
                    this.MIN_AUDIO_DURATION
                );
            }

            this.streamingContext.decodePcmFrames();
            this.streamingContext.startPlaying();

        } catch (error) {
            log(`Error playing buffered audio: ${error.message}`, 'error');
            this.isPlaying = false;
            this.streamingContext = null;
        }
    }

    // Add audio data to the queue.
    enqueueAudioData(pcmData) {
        if (pcmData.length > 0) {
            this.queue.enqueue(pcmData);
        } else {
            log('Received an empty audio frame, possibly an end marker', 'warning');
            if (this.isPlaying && this.streamingContext) {
                this.streamingContext.endOfStream = true;
            }
        }
    }

    // Start the playback system.
    async start() {
        this.playBufferedAudio();
        this.startAudioBuffering();
    }

    // Get audio packet statistics.
    getAudioStats() {
        if (!this.streamingContext) {
            return {
                pendingDecode: 0,
                pendingPlay: 0,
                totalPending: 0
            };
        }

        const pendingDecode = this.streamingContext.getPendingDecodeCount();
        const pendingPlay = this.streamingContext.getPendingPlayCount();

        return {
            pendingDecode,  // Number of packets pending processing
            pendingPlay,    // Number of packets pending playback
            totalPending: pendingDecode + pendingPlay  // Total number of pending packets
        };
    }

    // Clear all audio buffers and stop playback.
    clearAllAudio() {
        log('AudioPlayer: Clearing all audio', 'info');

        // Clear the receive queue (use clear to preserve the object reference).
        this.queue.clear();

        // Clear all buffers in the stream context.
        if (this.streamingContext) {
            this.streamingContext.clearAllBuffers();
        }

        log('AudioPlayer: Audio cleared', 'success');
    }
}

// Create a singleton.
let audioPlayerInstance = null;

export function getAudioPlayer() {
    if (!audioPlayerInstance) {
        audioPlayerInstance = new AudioPlayer();
    }
    return audioPlayerInstance;
}

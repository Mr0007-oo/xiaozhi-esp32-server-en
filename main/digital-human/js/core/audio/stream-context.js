import BlockingQueue from '../../utils/blocking-queue.js?v=0207';
import { log } from '../../utils/logger.js?v=0207';

// Audio stream playback context: queued data consists of raw PCM frames (16-bit little-endian), so no decoding is required.
export class StreamingContext {
    constructor(audioContext, sampleRate, channels, minAudioDuration) {
        this.audioContext = audioContext;

        // Audio parameters
        this.sampleRate = sampleRate;   // Server-echoed downlink sample rate
        this.channels = channels;
        this.minAudioDuration = minAudioDuration;

        // Initialize queues and state
        this.queue = [];          // Converted PCM queue; currently playing
        this.activeQueue = new BlockingQueue(); // Converted PCM queue; ready to play
        this.pendingAudioBufferQueue = [];  // Buffer queue pending processing
        this.audioBufferQueue = new BlockingQueue();  // Buffer queue
        this.playing = false;     // Whether playback is active
        this.endOfStream = false; // Whether the end signal has been received
        this.source = null;       // Current audio source
        this.totalSamples = 0;    // Total accumulated samples
        this.lastPlayTime = 0;    // Timestamp of the previous playback
        this.scheduledEndTime = 0; // End time of scheduled audio

        // Initialize the analyser node (for Live2D).
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 256;
    }

    // Buffer the audio array.
    pushAudioBuffer(item) {
        this.audioBufferQueue.enqueue(...item);
    }

    // Get the buffer queue to process. Single-threaded: safe while audioBufferQueue is continuously updated.
    async getPendingAudioBufferQueue() {
        // Wait for data to arrive and retrieve it.
        const data = await this.audioBufferQueue.dequeue();
        // Assign to the pending queue.
        this.pendingAudioBufferQueue = data;
    }

    // Get the converted PCM queue for playback. Single-threaded: safe while activeQueue is continuously updated.
    async getQueue(minSamples) {
        const num = minSamples - this.queue.length > 0 ? minSamples - this.queue.length : 1;

        // Wait for data and retrieve it.
        const tempArray = await this.activeQueue.dequeue(num);
        this.queue.push(...tempArray);
    }

    // Get the number of frames pending processing.
    getPendingDecodeCount() {
        return this.audioBufferQueue.length + this.pendingAudioBufferQueue.length;
    }

    // Get the number of samples pending playback (calculated as 60 ms per frame).
    getPendingPlayCount() {
        // Calculate the samples already in the queue.
        const queuedSamples = this.activeQueue.length + this.queue.length;

        // Calculate scheduled but unplayed samples (in the Web Audio buffer).
        let scheduledSamples = 0;
        if (this.playing && this.scheduledEndTime) {
            const currentTime = this.audioContext.currentTime;
            const remainingTime = Math.max(0, this.scheduledEndTime - currentTime);
            scheduledSamples = Math.floor(remainingTime * this.sampleRate);
        }

        const totalSamples = queuedSamples + scheduledSamples;
        const samplesPerFrame = Math.floor(this.sampleRate * 0.06);
        return Math.ceil(totalSamples / samplesPerFrame);
    }

    // Clear all audio buffers.
    clearAllBuffers() {
        log('Clearing all audio buffers', 'info');

        // Clear all queues (use clear to preserve object references).
        this.audioBufferQueue.clear();
        this.pendingAudioBufferQueue = [];
        this.activeQueue.clear();
        this.queue = [];

        // Stop the current audio source.
        if (this.source) {
            try {
                this.source.stop();
                this.source.disconnect();
            } catch (e) {
                // Ignore errors if already stopped.
            }
            this.source = null;
        }

        // Reset the state.
        this.playing = false;
        this.scheduledEndTime = this.audioContext.currentTime;
        this.totalSamples = 0;

        log('Audio buffers cleared', 'success');
    }

    // Get the analyser node (for Live2D).
    getAnalyser() {
        return this.analyser;
    }

    // Convert raw PCM frames (16-bit little-endian) to Float32 samples.
    async decodePcmFrames() {
        while (true) {
            let sampleCount = 0;
            for (const frame of this.pendingAudioBufferQueue) {
                const int16Data = new Int16Array(
                    frame.buffer,
                    frame.byteOffset,
                    Math.floor(frame.byteLength / 2)
                );
                for (let i = 0; i < int16Data.length; i++) {
                    // Convert the range [-32768, 32767] to [-1, 1]; use 32768.0 consistently to avoid asymmetric distortion.
                    this.activeQueue.enqueue(int16Data[i] / 32768.0);
                }
                sampleCount += int16Data.length;
            }

            if (sampleCount === 0) {
                        log('No valid PCM samples received', 'debug');
            }
            this.totalSamples += sampleCount;

            await this.getPendingAudioBufferQueue();
        }
    }

    // Start audio playback.
    async startPlaying() {
        this.scheduledEndTime = this.audioContext.currentTime; // Track the end time of scheduled audio.

        while (true) {
            // Initial buffering: wait for enough samples before starting playback.
            const minSamples = this.sampleRate * this.minAudioDuration * 2;
            if (!this.playing && this.queue.length < minSamples) {
                await this.getQueue(minSamples);
            }
            this.playing = true;

            // Keep playing queued audio, one small chunk at a time.
            while (this.playing && this.queue.length > 0) {
                // Play 120 ms of audio each time (2 frames).
                const playDuration = 0.12;
                const targetSamples = Math.floor(this.sampleRate * playDuration);
                const actualSamples = Math.min(this.queue.length, targetSamples);

                if (actualSamples === 0) break;

                const currentSamples = this.queue.splice(0, actualSamples);
                // Create the buffer at the server sample rate; AudioContext resamples automatically.
                const audioBuffer = this.audioContext.createBuffer(this.channels, currentSamples.length, this.sampleRate);
                audioBuffer.copyToChannel(new Float32Array(currentSamples), 0);

                // Create the audio source.
                this.source = this.audioContext.createBufferSource();
                this.source.buffer = audioBuffer;

                // Schedule the playback time precisely.
                const currentTime = this.audioContext.currentTime;
                const startTime = Math.max(this.scheduledEndTime, currentTime);

                // Connect to the analyser and output.
                this.source.connect(this.analyser);
                this.source.connect(this.audioContext.destination);

                log(`Scheduled ${currentSamples.length} samples for playback, about ${(currentSamples.length / this.sampleRate).toFixed(2)} seconds`, 'debug');
                this.source.start(startTime);

                // Update the scheduled time for the next audio chunk.
                const duration = audioBuffer.duration;
                this.scheduledEndTime = startTime + duration;
                this.lastPlayTime = startTime;

                // If there is not enough data in the queue, wait for more.
                if (this.queue.length < targetSamples) {
                    break;
                }
            }

            // Wait for new data.
            await this.getQueue(minSamples);
        }
    }
}

// Factory function to create a streamingContext instance.
export function createStreamingContext(audioContext, sampleRate, channels, minAudioDuration) {
    return new StreamingContext(audioContext, sampleRate, channels, minAudioDuration);
}

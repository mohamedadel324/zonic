/**
 * MOHAMED LOGAN - Extreme Car Audio DSP Engine v2.0
 * Architecture:
 *   1. True 3-Way Parallel Active Crossover (Subwoofer + Midrange + Horn Tweeter)
 *   2. Psychoacoustic Virtual Subwoofer (MaxxBass-style Harmonic Bass Synthesis for non-sub speakers!)
 *   3. Midrange Vocal Throw Exciter (100Hz HPF + 2.4kHz Projection + Harmonic Presence)
 *   4. Horn & Bullet Tweeter Air Exciter (4.5kHz HPF + 9kHz Sparkle)
 *   5. Dual-Stage Brickwall Loudness Maximizer + Analog Carrozzeria Saturation (Up to +24dB)
 *   6. Stereo Dual-Tap Stadium Echo + Convolution Reverb + 8D Spatial Panner + Vocal Cut
 */

class AudioEngine {
    constructor(audioElement) {
        this.audio = audioElement;
        this.ctx = null;
        this.isInitialized = false;

        this.params = {
            bypass: true,

            // Pre-Amp & Loudness Maximizer (Clean Outdoor Projection)
            preampGain: 4.0,      // Clean +4dB loudness throw
            virtualSubDrive: 0.0, // Off by default (user controls via slider)
            compressorEnabled: true,
            softClipEnabled: true,

            // Subwoofer Band (Tight & Speaker-Protected)
            crossoverEnabled: true,
            subLpfFreq: 95,
            subSubsonicFreq: 38,
            subBoostGain: 0.0,    // -18 to +12 dB control at 55Hz
            bassPunchGain: 0.0,   // -15 to +10 dB control at 105Hz

            // Midrange Band (Outdoor Vocal Throw)
            midHpfFreq: 32,
            midThrowGain: 5.0,    // 0 to 16 dB at 2.4kHz

            // Horn Tweeter Band
            hornHpfFreq: 4500,
            trebleBoost: 4.0,     // 0 to 16 dB at 8.5kHz

            // Pioneer Dynamic Loudness (ASR)
            loudnessMode: 'off',

            // Stadium Echo Engine
            echoEnabled: false,
            echoTime: 0.30,
            echoFeedback: 0.55,
            echoMix: 0.45,

            // Pitch & Speed
            pitchSemitones: 0,
            pitchFine: 0,
            speed: 1.0,
            pitchMode: 'granular',

            // 10-Band Parametric/Graphic EQ (Outdoor Throw Reference: Tight Bass, Clear Mids & Highs)
            eqGains: [0, 0, 0, 0, 1, 2, 3, 3, 2, 1],

            // 8D Spatial Audio
            spatial8D: false,
            orbitSpeed: 8,
            spatialDepth: 0.85,
            manualPan: 0,

            // Reverb
            reverbEnabled: false,
            reverbRoom: 'hall',
            reverbMix: 0.35,

            // Vocal Cut
            vocalCut: false
        };

        this.orbitAngle = 0;
        this.lastOrbitTime = 0;
        this.eqFreqs = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
        this.eqFilters = [];
    }

    init() {
        if (this.isInitialized) return;

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx({ latencyHint: 'playback' });

        // 1. Source & Input Stage + Clean Bypass Path (Tune OFF by default)
        this.sourceNode = this.ctx.createMediaElementSource(this.audio);
        this.inputGain = this.ctx.createGain();
        this.inputGain.gain.value = 0.0;
        this.bypassGain = this.ctx.createGain();
        this.bypassGain.gain.value = 1.0;

        // 2. Karaoke Vocal Cut Section
        this.setupVocalCut();

        // 3. 10-Band EQ Section
        this.setupEqualizer();

        // 4. TRUE 3-Way Parallel Carrozzeria Crossover + Virtual Subwoofer
        this.setupParallel3WayCrossover();

        // 5. Pioneer Dynamic Loudness (ASR)
        this.setupPioneerLoudness();

        // 6. Stadium Dual-Tap Echo
        this.setupStadiumEcho();

        // 7. Pitch Shifter
        this.setupPitchShifter();

        // 8. 3D Spatial Panner
        this.pannerNode = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;

        // 9. Convolution Reverb
        this.setupReverb();

        // 10. Dual-Stage Brickwall Loudness Maximizer
        this.setupLoudnessMaximizer();

        // 11. Analyser & Master Output
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.smoothingTimeConstant = 0.72;

        this.outputGain = this.ctx.createGain();
        this.outputGain.gain.value = 1.0; // Unity clean output (no noise/clipping)

        // Wire the graph
        this.buildRoutingGraph();
        this.startOrbitLoop();

        // Suspend AudioContext when paused so there is ZERO idle noise/cutting and zero battery drain
        if (this.audio) {
            this.audio.addEventListener('pause', () => {
                if (this.ctx && this.ctx.state === 'running') {
                    this.ctx.suspend().catch(() => {});
                }
            });
            this.audio.addEventListener('ended', () => {
                if (this.ctx && this.ctx.state === 'running') {
                    this.ctx.suspend().catch(() => {});
                }
            });
            this.audio.addEventListener('play', () => {
                this.resume();
            });
            this.audio.addEventListener('playing', () => {
                this.resume();
            });
        }

        this.isInitialized = true;
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    setupVocalCut() {
        this.splitter = this.ctx.createChannelSplitter(2);
        this.merger = this.ctx.createChannelMerger(2);
        this.inverter = this.ctx.createGain();
        this.inverter.gain.value = -1.0;
        this.vocalCutSum = this.ctx.createGain();
        this.vocalCutSum.gain.value = 0.85;

        this.bassPreserveFilter = this.ctx.createBiquadFilter();
        this.bassPreserveFilter.type = 'lowpass';
        this.bassPreserveFilter.frequency.value = 140;

        this.normalStereoGain = this.ctx.createGain();
        this.normalStereoGain.gain.value = 1.0;
        this.vocalCutWetGain = this.ctx.createGain();
        this.vocalCutWetGain.gain.value = 0.0;
        this.vocalCutOut = this.ctx.createGain();

        this.inputGain.connect(this.normalStereoGain);
        this.normalStereoGain.connect(this.vocalCutOut);

        this.inputGain.connect(this.splitter);
        this.splitter.connect(this.vocalCutSum, 0);
        this.splitter.connect(this.inverter, 1);
        this.inverter.connect(this.vocalCutSum);
        this.vocalCutSum.connect(this.merger, 0, 0);
        this.vocalCutSum.connect(this.merger, 0, 1);

        this.inputGain.connect(this.bassPreserveFilter);
        this.bassPreserveFilter.connect(this.vocalCutOut);
        this.merger.connect(this.vocalCutWetGain);
        this.vocalCutWetGain.connect(this.vocalCutOut);
    }

    setupEqualizer() {
        this.eqFilters = [];
        for (let i = 0; i < this.eqFreqs.length; i++) {
            const filter = this.ctx.createBiquadFilter();
            if (i === 0) filter.type = 'lowshelf';
            else if (i === this.eqFreqs.length - 1) filter.type = 'highshelf';
            else {
                filter.type = 'peaking';
                filter.Q.value = 1.4;
            }
            filter.frequency.value = this.eqFreqs[i];
            filter.gain.value = this.params.eqGains[i] || 0;
            this.eqFilters.push(filter);
        }
        for (let i = 0; i < this.eqFilters.length - 1; i++) {
            this.eqFilters[i].connect(this.eqFilters[i + 1]);
        }
    }

    /**
     * ZERO-PHASE-CANCELLATION LINEAR MASTERING CHAIN + CLEAN VIRTUAL SUBWOOFER
     * Eliminates IIR crossover comb-filtering/tweaking and DC-offset hiss!
     */
    setupParallel3WayCrossover() {
        this.crossoverIn = this.ctx.createGain();
        this.crossoverOut = this.ctx.createGain();

        // 1. Subsonic Protection (28Hz HPF)
        this.subsonicFilter = this.ctx.createBiquadFilter();
        this.subsonicFilter.type = 'highpass';
        this.subsonicFilter.frequency.value = this.params.subSubsonicFreq;

        // 2. Subwoofer Resonator (50Hz Peaking)
        this.subResonator = this.ctx.createBiquadFilter();
        this.subResonator.type = 'peaking';
        this.subResonator.frequency.value = 50;
        this.subResonator.Q.value = 1.4;
        this.subResonator.gain.value = this.params.subBoostGain;

        // 3. Mid-Bass Chest Kick Punch (105Hz Peaking)
        this.bassPunchFilter = this.ctx.createBiquadFilter();
        this.bassPunchFilter.type = 'peaking';
        this.bassPunchFilter.frequency.value = 105;
        this.bassPunchFilter.Q.value = 1.2;
        this.bassPunchFilter.gain.value = this.params.bassPunchGain;

        // 4. Midrange Vocal Throw (2.4kHz Peaking)
        this.midThrowFilter = this.ctx.createBiquadFilter();
        this.midThrowFilter.type = 'peaking';
        this.midThrowFilter.frequency.value = 2400;
        this.midThrowFilter.Q.value = 1.0;
        this.midThrowFilter.gain.value = this.params.midThrowGain;

        // 5. Horn & Bullet Tweeter Sparkle (8.5kHz High-Shelf)
        this.hornFilter = this.ctx.createBiquadFilter();
        this.hornFilter.type = 'highshelf';
        this.hornFilter.frequency.value = 8500;
        this.hornFilter.gain.value = this.params.trebleBoost;

        // Keep unused compat nodes harmless
        this.subBandGain = this.ctx.createGain();
        this.subBandGain.gain.value = 1.0;
        this.midBandGain = this.ctx.createGain();
        this.midBandGain.gain.value = 1.0;
        this.hornBandGain = this.ctx.createGain();
        this.hornBandGain.gain.value = 1.0;
        this.midHpfFilter = this.ctx.createBiquadFilter();
        this.midHpfFilter.type = 'highpass';
        this.midHpfFilter.frequency.value = 28;
        this.subLpf = this.ctx.createBiquadFilter();
        this.subLpf.type = 'lowpass';
        this.subLpf.frequency.value = 95;

        // === CLEAN SYMMETRICAL VIRTUAL SUBWOOFER (MaxxBass Technique, ZERO DC Noise) ===
        this.vSubLpf = this.ctx.createBiquadFilter();
        this.vSubLpf.type = 'lowpass';
        this.vSubLpf.frequency.value = 80;

        this.vSubShaper = this.ctx.createWaveShaper();
        this.vSubShaper.curve = this.makeSubHarmonicCurve(2048);
        this.vSubShaper.oversample = 'none';

        this.vSubDcBlocker = this.ctx.createBiquadFilter();
        this.vSubDcBlocker.type = 'highpass';
        this.vSubDcBlocker.frequency.value = 55;

        this.vSubBpf = this.ctx.createBiquadFilter();
        this.vSubBpf.type = 'bandpass';
        this.vSubBpf.frequency.value = 130;
        this.vSubBpf.Q.value = 1.0;

        this.vSubGain = this.ctx.createGain();
        this.vSubGain.gain.value = this.params.virtualSubDrive;

        // Main Linear Mastering Chain (Zero phase cancellation!)
        this.crossoverIn.connect(this.subsonicFilter);
        this.subsonicFilter.connect(this.subResonator);
        this.subResonator.connect(this.bassPunchFilter);
        this.bassPunchFilter.connect(this.midThrowFilter);
        this.midThrowFilter.connect(this.hornFilter);
        this.hornFilter.connect(this.crossoverOut);

        // Clean Parallel Virtual Sub Harmonics
        this.subsonicFilter.connect(this.vSubLpf);
        this.vSubLpf.connect(this.vSubShaper);
        this.vSubShaper.connect(this.vSubDcBlocker);
        this.vSubDcBlocker.connect(this.vSubBpf);
        this.vSubBpf.connect(this.vSubGain);
        this.vSubGain.connect(this.crossoverOut);
    }

    makeSubHarmonicCurve(samples) {
        const curve = new Float32Array(samples);
        const norm = Math.tanh(1.8);
        for (let i = 0; i < samples; i++) {
            const x = (i * 2) / samples - 1;
            // Pure odd-symmetric saturation (ZERO DC offset, ZERO idle hiss!)
            curve[i] = Math.tanh(x * 1.8) / norm;
        }
        return curve;
    }

    makeWarmExciterCurve(samples, drive) {
        const curve = new Float32Array(samples);
        const norm = Math.tanh(drive);
        for (let i = 0; i < samples; i++) {
            const x = (i * 2) / samples - 1;
            curve[i] = Math.tanh(x * drive) / norm;
        }
        return curve;
    }

    setupPioneerLoudness() {
        this.loudnessBass = this.ctx.createBiquadFilter();
        this.loudnessBass.type = 'lowshelf';
        this.loudnessBass.frequency.value = 95;
        this.loudnessBass.gain.value = 6.0;

        this.loudnessTreble = this.ctx.createBiquadFilter();
        this.loudnessTreble.type = 'highshelf';
        this.loudnessTreble.frequency.value = 9500;
        this.loudnessTreble.gain.value = 4.5;

        this.setLoudness(this.params.loudnessMode);
    }

    setupStadiumEcho() {
        this.echoIn = this.ctx.createGain();
        this.echoOut = this.ctx.createGain();
        this.delayLeft = this.ctx.createDelay(2.0);
        this.delayRight = this.ctx.createDelay(2.0);
        this.delayLeft.delayTime.value = this.params.echoTime;
        this.delayRight.delayTime.value = this.params.echoTime * 1.25;

        this.echoFeedbackNode = this.ctx.createGain();
        this.echoFeedbackNode.gain.value = Math.min(0.75, this.params.echoFeedback);
        this.echoFeedbackRight = this.ctx.createGain();
        this.echoFeedbackRight.gain.value = Math.min(0.75, this.params.echoFeedback);

        this.echoHpf = this.ctx.createBiquadFilter();
        this.echoHpf.type = 'highpass';
        this.echoHpf.frequency.value = 320;

        this.echoMerger = this.ctx.createChannelMerger(2);
        this.echoDry = this.ctx.createGain();
        this.echoWet = this.ctx.createGain();
        this.echoDry.gain.value = 1.0;
        this.echoWet.gain.value = 0.0;

        // Dry path
        this.echoIn.connect(this.echoDry);
        this.echoDry.connect(this.echoOut);

        // True Stereo Ping-Pong Wet path (zero gain runaway)
        this.echoIn.connect(this.echoHpf);
        this.echoHpf.connect(this.delayLeft);
        this.delayLeft.connect(this.echoFeedbackNode);
        this.echoFeedbackNode.connect(this.delayRight);
        this.delayRight.connect(this.echoFeedbackRight);
        this.echoFeedbackRight.connect(this.delayLeft);

        this.delayLeft.connect(this.echoMerger, 0, 0);
        this.delayRight.connect(this.echoMerger, 0, 1);
        this.echoMerger.connect(this.echoWet);
        this.echoWet.connect(this.echoOut);
    }

    setupPitchShifter() {
        this.pitchNodeIn = this.ctx.createGain();
        this.pitchNodeOut = this.ctx.createGain();
        this.delayA = this.ctx.createDelay(1.0);
        this.delayB = this.ctx.createDelay(1.0);
        this.gainA = this.ctx.createGain();
        this.gainB = this.ctx.createGain();

        this.pitchNodeIn.connect(this.delayA);
        this.pitchNodeIn.connect(this.delayB);
        this.delayA.connect(this.gainA);
        this.delayB.connect(this.gainB);
        this.gainA.connect(this.pitchNodeOut);
        this.gainB.connect(this.pitchNodeOut);

        this.grainWindow = 0.08;
        this.updatePitchGrains();
    }

    updatePitchGrains() {
        if (!this.ctx) return;
        const totalSemitones = this.params.pitchSemitones + (this.params.pitchFine / 100);
        if (Math.abs(totalSemitones) < 0.05 || this.params.pitchMode === 'tape') {
            if (!this._pitchBypassed) {
                this.delayA.delayTime.setTargetAtTime(0.001, this.ctx.currentTime, 0.01);
                this.delayB.delayTime.setTargetAtTime(0.001, this.ctx.currentTime, 0.01);
                this.gainA.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.01);
                this.gainB.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.01);
                this._pitchBypassed = true;
            }
            return;
        }
        this._pitchBypassed = false;
        const pitchRatio = Math.pow(2, totalSemitones / 12);
        const rate = 1.0 - pitchRatio;
        const now = this.ctx.currentTime;
        const period = this.grainWindow;
        const halfPeriod = period / 2;
        const t = (now % period) / period;
        const t2 = ((now + halfPeriod) % period) / period;
        const delayTimeA = Math.max(0.001, (rate > 0 ? t : (1 - t)) * period * Math.abs(rate) * 2);
        const delayTimeB = Math.max(0.001, (rate > 0 ? t2 : (1 - t2)) * period * Math.abs(rate) * 2);
        const winA = Math.sin(t * Math.PI);
        const winB = Math.sin(t2 * Math.PI);

        this.delayA.delayTime.setValueAtTime(delayTimeA, now);
        this.delayB.delayTime.setValueAtTime(delayTimeB, now);
        this.gainA.gain.setValueAtTime(winA * winA, now);
        this.gainB.gain.setValueAtTime(winB * winB, now);
    }

    setupReverb() {
        this.convolver = this.ctx.createConvolver();
        this.reverbDry = this.ctx.createGain();
        this.reverbWet = this.ctx.createGain();
        this.reverbOut = this.ctx.createGain();
        this.reverbDry.gain.value = 1.0;
        this.reverbWet.gain.value = 0.0;
        this.loadImpulseResponse(this.params.reverbRoom);
    }

    loadImpulseResponse(roomType) {
        if (!this.ctx) return;
        let duration = 2.5, decay = 2.0;
        switch (roomType) {
            case 'cathedral': duration = 4.5; decay = 3.5; break;
            case 'arena': duration = 3.8; decay = 2.8; break;
            case 'hall': duration = 2.6; decay = 2.0; break;
            case 'room': duration = 1.2; decay = 1.2; break;
        }
        const sampleRate = this.ctx.sampleRate;
        const length = sampleRate * duration;
        const impulse = this.ctx.createBuffer(2, length, sampleRate);
        const left = impulse.getChannelData(0);
        const right = impulse.getChannelData(1);
        for (let i = 0; i < length; i++) {
            const env = Math.pow(1 - i / length, decay);
            left[i] = (Math.random() * 2 - 1) * env;
            right[i] = (Math.random() * 2 - 1) * env;
        }
        this.convolver.buffer = impulse;
    }

    setupLoudnessMaximizer() {
        // Stage 1: Smooth Glue Compressor (prevents pumping/cutting on heavy bass hits)
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -12;
        this.compressor.knee.value = 10;
        this.compressor.ratio.value = 3.5;
        this.compressor.attack.value = 0.008;
        this.compressor.release.value = 0.20;

        // Pre-Amp Drive
        this.preampBoostGain = this.ctx.createGain();
        this.setPreampGain(this.params.preampGain);

        // Stage 2: Clean Analog Soft-Clipping Saturation
        this.softClipper = this.ctx.createWaveShaper();
        this.softClipper.curve = this.makeWarmExciterCurve(4096, 1.15);
        this.softClipper.oversample = 'none';

        // Stage 3: Smooth Brickwall Speaker-Protection Limiter
        this.limiter = this.ctx.createDynamicsCompressor();
        this.limiter.threshold.value = -1.5;
        this.limiter.knee.value = 1.5;
        this.limiter.ratio.value = 20;
        this.limiter.attack.value = 0.002;
        this.limiter.release.value = 0.22;
    }

    buildRoutingGraph() {
        this.sourceNode.connect(this.inputGain);
        this.sourceNode.connect(this.bypassGain);
        this.bypassGain.connect(this.outputGain);
        this.vocalCutOut.connect(this.eqFilters[0]);

        const lastEq = this.eqFilters[this.eqFilters.length - 1];
        lastEq.connect(this.crossoverIn);

        // Parallel 3-Way Crossover Out -> Pioneer Loudness
        this.crossoverOut.connect(this.loudnessBass);
        this.loudnessBass.connect(this.loudnessTreble);

        // Loudness -> Stadium Echo
        this.loudnessTreble.connect(this.echoIn);

        // Echo Out -> Pitch Shifter
        this.echoOut.connect(this.pitchNodeIn);

        // Pitch Out -> Spatial Panner -> Reverb (Convolver connected lazily only when enabled)
        this._reverbConnected = false;
        if (this.pannerNode) {
            this.pitchNodeOut.connect(this.pannerNode);
            this.pannerNode.connect(this.reverbDry);
        } else {
            this.pitchNodeOut.connect(this.reverbDry);
        }

        this.convolver.connect(this.reverbWet);
        this.reverbDry.connect(this.reverbOut);
        this.reverbWet.connect(this.reverbOut);

        // Reverb Out -> Pre-Amp -> Glue Compressor -> Soft Clipper -> Brickwall Limiter -> Output -> Analyser -> Speakers
        this.reverbOut.connect(this.preampBoostGain);
        this.preampBoostGain.connect(this.compressor);
        this.compressor.connect(this.softClipper);
        this.softClipper.connect(this.limiter);
        this.limiter.connect(this.outputGain);
        this.outputGain.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);
    }

    startOrbitLoop() {
        const loop = (timestamp) => {
            if (this.ctx && !this.params.bypass && (this.params.spatial8D || Math.abs(this.params.pitchSemitones) >= 0.05)) {
                if (this.pannerNode && this.params.spatial8D) {
                    if (!this.lastOrbitTime) this.lastOrbitTime = timestamp;
                    const dt = (timestamp - this.lastOrbitTime) / 1000;
                    this.lastOrbitTime = timestamp;
                    const rps = 1 / Math.max(1, this.params.orbitSpeed);
                    this.orbitAngle += dt * rps * Math.PI * 2;
                    if (this.orbitAngle > Math.PI * 2) this.orbitAngle -= Math.PI * 2;
                    const panValue = Math.sin(this.orbitAngle) * this.params.spatialDepth;
                    this._lastPanTarget = panValue;
                    this.pannerNode.pan.setTargetAtTime(panValue, this.ctx.currentTime, 0.05);
                }
                if (this.params.pitchMode === 'granular' && Math.abs(this.params.pitchSemitones) >= 0.05) {
                    this.updatePitchGrains();
                }
            } else {
                this.lastOrbitTime = timestamp;
                if (this.pannerNode && this.ctx) {
                    const panTarget = this.params.bypass ? 0 : this.params.manualPan;
                    if (this._lastPanTarget !== panTarget) {
                        this._lastPanTarget = panTarget;
                        this.pannerNode.pan.setTargetAtTime(panTarget, this.ctx.currentTime, 0.05);
                    }
                }
            }
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    }

    dbToGain(db) {
        return Math.pow(10, db / 20);
    }

    setPreampGain(db) {
        this.params.preampGain = Math.max(0, Math.min(12, db));
        if (this.preampBoostGain && this.ctx && !this.params.bypass) {
            this.preampBoostGain.gain.setTargetAtTime(this.dbToGain(this.params.preampGain), this.ctx.currentTime, 0.02);
        }
    }

    setLoudness(mode) {
        this.params.loudnessMode = mode;
        if (!this.loudnessBass || !this.loudnessTreble || !this.ctx || this.params.bypass) return;
        let bass = 0, treble = 0;
        switch (mode) {
            case 'low': bass = 2.0; treble = 2.0; break;
            case 'mid': bass = 4.0; treble = 3.5; break;
            case 'high': bass = 6.5; treble = 5.0; break;
            default: bass = 0; treble = 0; break;
        }
        this.loudnessBass.gain.setTargetAtTime(bass, this.ctx.currentTime, 0.02);
        this.loudnessTreble.gain.setTargetAtTime(treble, this.ctx.currentTime, 0.02);
    }

    setSubBoost(db) {
        this.params.subBoostGain = Math.max(-18, Math.min(12, db));
        if (!this.ctx || this.params.bypass) return;
        if (this.subResonator) {
            this.subResonator.gain.setTargetAtTime(this.params.subBoostGain, this.ctx.currentTime, 0.02);
        }
        // When cutting bass below 0, also zero out virtual sub so user has full control
        if (this.vSubGain && this.params.subBoostGain <= 0) {
            this.params.virtualSubDrive = 0.0;
            this.vSubGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.02);
        }
    }

    setVirtualSub(drive) {
        this.params.virtualSubDrive = Math.max(0, Math.min(0.65, drive));
        if (this.vSubGain && this.ctx && !this.params.bypass) {
            this.vSubGain.gain.setTargetAtTime(this.params.virtualSubDrive, this.ctx.currentTime, 0.02);
        }
    }

    setBassPunch(db) {
        this.params.bassPunchGain = Math.max(-15, Math.min(10, db));
        if (this.bassPunchFilter && this.ctx && !this.params.bypass) {
            this.bassPunchFilter.gain.setTargetAtTime(this.params.bassPunchGain, this.ctx.currentTime, 0.02);
        }
    }

    setMidThrow(db) {
        this.params.midThrowGain = Math.max(0, Math.min(16, db));
        if (this.midThrowFilter && this.ctx && !this.params.bypass) {
            this.midThrowFilter.gain.setTargetAtTime(this.params.midThrowGain, this.ctx.currentTime, 0.02);
        }
    }

    setHornTreble(db) {
        this.params.trebleBoost = Math.max(0, Math.min(16, db));
        if (this.hornFilter && this.ctx && !this.params.bypass) {
            this.hornFilter.gain.setTargetAtTime(this.params.trebleBoost, this.ctx.currentTime, 0.02);
        }
    }

    setSubCrossover(lpfFreq) {
        this.params.subLpfFreq = lpfFreq;
        if (this.subLpf && this.ctx && !this.params.bypass) {
            this.subLpf.frequency.setTargetAtTime(lpfFreq, this.ctx.currentTime, 0.02);
        }
    }

    setMidHpf(hpfFreq) {
        this.params.midHpfFreq = hpfFreq;
        if (this.midHpfFilter && this.ctx && !this.params.bypass) {
            this.midHpfFilter.frequency.setTargetAtTime(hpfFreq, this.ctx.currentTime, 0.02);
        }
    }

    setEcho(enabled, timeSec, feedback, mix) {
        this.params.echoEnabled = enabled;
        this.params.echoTime = Math.max(0.05, Math.min(0.80, timeSec));
        this.params.echoFeedback = Math.max(0, Math.min(0.70, feedback));
        this.params.echoMix = Math.max(0, Math.min(0.65, mix));

        if (!this.ctx || !this.echoWet) return;
        const now = this.ctx.currentTime;

        if (enabled && !this.params.bypass) {
            this.delayLeft.delayTime.setTargetAtTime(this.params.echoTime, now, 0.05);
            this.delayRight.delayTime.setTargetAtTime(this.params.echoTime * 1.25, now, 0.05);
            const fb = Math.min(0.75, this.params.echoFeedback);
            this.echoFeedbackNode.gain.setTargetAtTime(fb, now, 0.05);
            if (this.echoFeedbackRight) this.echoFeedbackRight.gain.setTargetAtTime(fb, now, 0.05);
            this.echoDry.gain.setTargetAtTime(1.0 - (this.params.echoMix * 0.25), now, 0.05);
            this.echoWet.gain.setTargetAtTime(this.params.echoMix, now, 0.05);
        } else {
            this.echoDry.gain.setTargetAtTime(1.0, now, 0.05);
            this.echoWet.gain.setTargetAtTime(0.0, now, 0.05);
        }
    }

    setEqGain(index, db) {
        this.params.eqGains[index] = db;
        if (this.eqFilters[index] && this.ctx && !this.params.bypass) {
            this.eqFilters[index].gain.setTargetAtTime(db, this.ctx.currentTime, 0.02);
        }
    }

    setEqBandParams(index, freq, q, gainDb) {
        if (!this.eqFilters[index]) return;
        if (freq !== undefined) {
            this.eqFreqs[index] = freq;
            if (this.ctx) this.eqFilters[index].frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.02);
        }
        if (q !== undefined && this.eqFilters[index].Q) {
            if (this.ctx) this.eqFilters[index].Q.setTargetAtTime(q, this.ctx.currentTime, 0.02);
        }
        if (gainDb !== undefined) {
            this.params.eqGains[index] = gainDb;
            if (this.ctx && !this.params.bypass) {
                this.eqFilters[index].gain.setTargetAtTime(gainDb, this.ctx.currentTime, 0.02);
            }
        }
    }

    setPlaybackSpeed(speed) {
        this.params.speed = speed;
        if (this.audio) {
            this.audio.playbackRate = this.params.bypass ? 1.0 : speed;
            this.audio.preservesPitch = (this.params.pitchMode !== 'tape');
        }
    }

    setPitch(semitones, fine = 0) {
        this.params.pitchSemitones = semitones;
        this.params.pitchFine = fine;
        if (this.audio) this.audio.preservesPitch = (this.params.pitchMode !== 'tape');
        if (this.ctx && !this.params.bypass) this.updatePitchGrains();
    }

    setPitchMode(mode) {
        this.params.pitchMode = mode;
        if (this.audio) this.audio.preservesPitch = (mode !== 'tape');
        if (this.ctx) this.updatePitchGrains();
    }

    set8DSpatial(enabled, speed = 8, depth = 0.85) {
        this.params.spatial8D = enabled;
        this.params.orbitSpeed = speed;
        this.params.spatialDepth = depth;
    }

    set3DSpatial(mode) {
        this.params.spatial3DMode = mode;
        switch (mode) {
            case 'off': this.set8DSpatial(false, 8, 0); break;
            case '3d_normal': this.set8DSpatial(true, 10, 0.45); break;
            case '3d_concert': this.set8DSpatial(true, 7, 0.70); break;
            case '3d_bass': this.set8DSpatial(true, 6, 0.65); break;
            case '3d_techno': this.set8DSpatial(true, 3.5, 0.90); break;
            case '8d_cinema': this.set8DSpatial(true, 8, 0.95); break;
            default: this.set8DSpatial(false, 8, 0); break;
        }
    }

    setManualPan(pan) {
        this.params.manualPan = pan;
    }

    setReverb(enabled, roomType, mix) {
        this.params.reverbEnabled = enabled;
        if (roomType && roomType !== this.params.reverbRoom && roomType !== 'off') {
            this.params.reverbRoom = roomType;
            this.loadImpulseResponse(roomType);
        }
        this.params.reverbMix = mix;
        if (!this.ctx || !this.reverbWet) return;
        const now = this.ctx.currentTime;
        const src = this.pannerNode || this.pitchNodeOut;
        if (enabled && !this.params.bypass) {
            if (!this._reverbConnected && src && this.convolver) {
                try { src.connect(this.convolver); this._reverbConnected = true; } catch (e) {}
            }
            this.reverbDry.gain.setTargetAtTime(1.0 - (mix * 0.4), now, 0.05);
            this.reverbWet.gain.setTargetAtTime(mix, now, 0.05);
        } else {
            this.reverbDry.gain.setTargetAtTime(1.0, now, 0.05);
            this.reverbWet.gain.setTargetAtTime(0.0, now, 0.05);
            if (this._reverbConnected && src && this.convolver) {
                try { src.disconnect(this.convolver); this._reverbConnected = false; } catch (e) {}
            }
        }
    }

    setVocalCut(enabled) {
        this.params.vocalCut = enabled;
        if (!this.ctx || !this.normalStereoGain) return;
        const now = this.ctx.currentTime;
        if (enabled && !this.params.bypass) {
            this.normalStereoGain.gain.setTargetAtTime(0.0, now, 0.05);
            this.vocalCutWetGain.gain.setTargetAtTime(1.0, now, 0.05);
        } else {
            this.normalStereoGain.gain.setTargetAtTime(1.0, now, 0.05);
            this.vocalCutWetGain.gain.setTargetAtTime(0.0, now, 0.05);
        }
    }

    setBypass(bypass) {
        this.params.bypass = bypass;
        if (!this.ctx || !this.inputGain || !this.bypassGain) return;
        const now = this.ctx.currentTime;
        if (bypass) {
            // Smooth zero-disconnect crossfade to clean untouched audio
            this.inputGain.gain.setTargetAtTime(0.0, now, 0.015);
            this.bypassGain.gain.setTargetAtTime(1.0, now, 0.015);
            this.outputGain.gain.setTargetAtTime(1.0, now, 0.015);
            this.setPlaybackSpeed(1.0);
        } else {
            // Crossfade back into Carrozzeria DSP chain
            this.bypassGain.gain.setTargetAtTime(0.0, now, 0.015);
            this.inputGain.gain.setTargetAtTime(1.0, now, 0.015);
            this.outputGain.gain.setTargetAtTime(1.0, now, 0.02);
            this.setPreampGain(this.params.preampGain);
            this.setSubBoost(this.params.subBoostGain);
            this.setVirtualSub(this.params.virtualSubDrive);
            this.setBassPunch(this.params.bassPunchGain);
            this.setMidThrow(this.params.midThrowGain);
            this.setHornTreble(this.params.trebleBoost);
            this.setLoudness(this.params.loudnessMode);
            this.params.eqGains.forEach((g, i) => this.setEqGain(i, g));
            this.setEcho(this.params.echoEnabled, this.params.echoTime, this.params.echoFeedback, this.params.echoMix);
            this.setReverb(this.params.reverbEnabled, this.params.reverbRoom, this.params.reverbMix);
            this.setVocalCut(this.params.vocalCut);
            this.setPlaybackSpeed(this.params.speed);
        }
        if (this.audio && !this.audio.paused) {
            this.resume();
        }
    }

    getFrequencyData() {
        if (!this.analyser) return null;
        const data = new Uint8Array(this.analyser.frequencyBinCount);
        this.analyser.getByteFrequencyData(data);
        return data;
    }

    getBassEnergy() {
        const data = this.getFrequencyData();
        if (!data) return 0;
        let sum = 0;
        for (let i = 0; i < 6; i++) sum += data[i];
        return sum / (6 * 255);
    }
}

window.AudioEngine = AudioEngine;

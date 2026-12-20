/**
 * MOHAMED LOGAN - Capriccio-Level Sound Effects Library (50+ Effects)
 * Organized by category like Capriccio: Sound Effects, Additional Effects, 3D/Spatial, Car Audio
 * Each preset has: id, name, category, subcategory, description, and all DSP parameters
 */

const EFFECT_CATEGORIES = [
    { id: 'car_audio',   name: 'Car Audio',      icon: 'car' },
    { id: 'sound_fx',    name: 'Sound Effects',   icon: 'waveform' },
    { id: '3d_spatial',  name: '3D & Spatial',    icon: 'spatial' },
    { id: 'genre',       name: 'Genre Presets',   icon: 'music' },
    { id: 'environment', name: 'Environments',    icon: 'room' },
    { id: 'vocal',       name: 'Vocal & Radio',   icon: 'mic' },
    { id: 'extreme',     name: 'Extreme SPL',     icon: 'bolt' },
    { id: 'custom',      name: 'My Custom',       icon: 'star' }
];

const DEFAULT_PRESETS = [

    // =====================================================
    // CATEGORY 1: CAR AUDIO (Pioneer / Carrozzeria / SPL)
    // =====================================================
    {
        id: 'street_blast', category: 'car_audio',
        name: 'Street Blast (+16dB)', badge: 'Outdoor Throw',
        description: 'Maximum SPL for open trunks and street meets. +16dB pre-amp, 2.4kHz vocal throw, heavy bass punch.',
        preampGain: 16.0, subBoostGain: 14.0, bassPunchGain: 10.0,
        midThrowGain: 10.0, trebleBoost: 8.0, loudnessMode: 'high',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [8, 9, 7, 4, 6, 8, 9, 8, 8, 7]
    },
    {
        id: 'sub_earthquake', category: 'car_audio',
        name: 'Subwoofer Earthquake (+22dB)', badge: 'SPL Groundpounder',
        description: 'Skull-rattling 45Hz sub-bass (+22dB) with 25Hz subsonic protection for 12"-18" subwoofers.',
        preampGain: 10.0, subBoostGain: 22.0, bassPunchGain: 14.0,
        midThrowGain: 3.0, trebleBoost: 3.0, loudnessMode: 'high',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [16, 14, 10, 5, 2, 0, 1, 3, 4, 3]
    },
    {
        id: 'car_meet_echo', category: 'car_audio',
        name: 'Car Meet Stadium Echo', badge: 'Heavy Dub Echo',
        description: 'Stereo dual-tap delay (320ms) with 65% feedback. Echoes across parking lots and open car meets.',
        preampGain: 8.0, subBoostGain: 8.0, bassPunchGain: 6.0,
        midThrowGain: 6.0, trebleBoost: 5.0, loudnessMode: 'mid',
        echoEnabled: true, echoTime: 0.32, echoFeedback: 0.65, echoMix: 0.60,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [4, 5, 3, 2, 4, 6, 7, 6, 6, 5]
    },
    {
        id: 'bass_echo_monster', category: 'car_audio',
        name: 'Bass + Echo Monster', badge: 'Hybrid Flex',
        description: 'The ultimate car flex: +18dB sub-bass paired with rolling 50% vocal delay.',
        preampGain: 12.0, subBoostGain: 18.0, bassPunchGain: 10.0,
        midThrowGain: 7.0, trebleBoost: 6.0, loudnessMode: 'high',
        echoEnabled: true, echoTime: 0.30, echoFeedback: 0.55, echoMix: 0.50,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [12, 10, 7, 4, 4, 6, 7, 6, 6, 5]
    },
    {
        id: 'turbo_loudness', category: 'car_audio',
        name: 'Turbo Overdrive (+22dB)', badge: 'Max Volume',
        description: 'Pre-amp to maximum (+22dB) with analog tanh saturation. For weak AUX outputs or maxing out amps.',
        preampGain: 22.0, subBoostGain: 8.0, bassPunchGain: 8.0,
        midThrowGain: 8.0, trebleBoost: 8.0, loudnessMode: 'high',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [6, 6, 5, 4, 5, 7, 8, 8, 7, 6]
    },
    {
        id: 'chuchero_midrange', category: 'car_audio',
        name: 'Chuchero Horns & Midranges', badge: 'Door Arrays',
        description: '100Hz HPF to protect midranges, +12dB vocal throw and +10dB horn sparkle.',
        preampGain: 10.0, subBoostGain: 0, bassPunchGain: 4.0,
        midThrowGain: 12.0, trebleBoost: 10.0, loudnessMode: 'mid',
        echoEnabled: true, echoTime: 0.22, echoFeedback: 0.40, echoMix: 0.30,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [-4, -1, 3, 6, 8, 10, 9, 9, 10, 8]
    },
    {
        id: 'carrozzeria_jdm', category: 'car_audio',
        name: 'Carrozzeria Master JDM', badge: 'JDM Reference',
        description: 'Pioneer Carrozzeria reference active staging: balanced 3-way crossover with punchy kick.',
        preampGain: 6.0, subBoostGain: 8.0, bassPunchGain: 6.0,
        midThrowGain: 5.0, trebleBoost: 5.0, loudnessMode: 'mid',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [5, 6, 4, 2, 3, 5, 6, 5, 6, 5]
    },
    {
        id: 'carrozzeria_6600', category: 'car_audio',
        name: 'Carrozzeria 6600 Roshdy', badge: 'Egyptian Street',
        description: 'Egyptian car audio legend Roshdy\'s Carrozzeria 6600 reference tune. Heavy mids with clean bass.',
        preampGain: 14.0, subBoostGain: 16.0, bassPunchGain: 12.0,
        midThrowGain: 14.0, trebleBoost: 8.0, loudnessMode: 'high',
        echoEnabled: true, echoTime: 0.28, echoFeedback: 0.50, echoMix: 0.40,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [10, 12, 8, 6, 8, 10, 12, 10, 8, 6]
    },
    {
        id: 'darwish_6600', category: 'car_audio',
        name: 'Darwish 6600', badge: 'Egyptian SPL',
        description: 'Darwish\'s legendary 6600 tune for maximum throw and bass impact on Egyptian streets.',
        preampGain: 16.0, subBoostGain: 18.0, bassPunchGain: 14.0,
        midThrowGain: 12.0, trebleBoost: 6.0, loudnessMode: 'high',
        echoEnabled: true, echoTime: 0.35, echoFeedback: 0.60, echoMix: 0.50,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [14, 12, 10, 6, 6, 8, 10, 8, 6, 4]
    },
    {
        id: 'dsp9200_surround', category: 'car_audio',
        name: 'DSP9200 Surround', badge: 'DSP Processor',
        description: 'Full DSP processor simulation with surround staging, time alignment, and 3D spatial field.',
        preampGain: 8.0, subBoostGain: 10.0, bassPunchGain: 8.0,
        midThrowGain: 8.0, trebleBoost: 7.0, loudnessMode: 'mid',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'hall', reverbMix: 0.20,
        spatial3D: '3d_normal',
        eqGains: [6, 7, 5, 3, 4, 6, 7, 6, 7, 6]
    },
    {
        id: 'dsp_eco_normal', category: 'car_audio',
        name: 'DSP ECO Normal', badge: 'Balanced',
        description: 'Eco-friendly balanced DSP tune for daily driving. Clear sound without excessive power draw.',
        preampGain: 4.0, subBoostGain: 6.0, bassPunchGain: 4.0,
        midThrowGain: 4.0, trebleBoost: 4.0, loudnessMode: 'low',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [3, 4, 3, 1, 2, 3, 4, 3, 3, 2]
    },
    {
        id: 'dsp_pioneer', category: 'car_audio',
        name: 'DSP Pioneer Reference', badge: 'Pioneer',
        description: 'Pioneer\'s factory reference DSP tune for DEH-X and AVH series head units.',
        preampGain: 6.0, subBoostGain: 8.0, bassPunchGain: 6.0,
        midThrowGain: 6.0, trebleBoost: 5.0, loudnessMode: 'mid',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [5, 6, 4, 2, 3, 5, 6, 5, 5, 4]
    },
    {
        id: 'beato_v2', category: 'car_audio',
        name: 'Beato 2', badge: 'Italian SPL',
        description: 'Beato v2 Italian SPL competition tune. Extreme low-end with controlled mids.',
        preampGain: 14.0, subBoostGain: 20.0, bassPunchGain: 12.0,
        midThrowGain: 6.0, trebleBoost: 4.0, loudnessMode: 'high',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [14, 12, 8, 4, 2, 4, 6, 4, 3, 2]
    },
    {
        id: 'car_concert', category: 'car_audio',
        name: 'Car Concert', badge: 'Live Sound',
        description: 'Transform your car into a concert hall with spacious staging and warm reverb.',
        preampGain: 8.0, subBoostGain: 8.0, bassPunchGain: 6.0,
        midThrowGain: 8.0, trebleBoost: 6.0, loudnessMode: 'mid',
        echoEnabled: true, echoTime: 0.18, echoFeedback: 0.30, echoMix: 0.25,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'hall', reverbMix: 0.30,
        spatial3D: '3d_concert',
        eqGains: [4, 5, 4, 3, 5, 6, 7, 6, 6, 5]
    },

    // =====================================================
    // CATEGORY 2: SOUND EFFECTS (Echo, Delay, Flanger, etc.)
    // =====================================================
    {
        id: 'echo_light', category: 'sound_fx',
        name: 'Light Echo', badge: 'Subtle',
        description: 'Soft background echo for adding warmth. 150ms delay with 25% feedback.',
        preampGain: 4.0, subBoostGain: 4.0, bassPunchGain: 4.0,
        midThrowGain: 4.0, trebleBoost: 4.0, loudnessMode: 'off',
        echoEnabled: true, echoTime: 0.15, echoFeedback: 0.25, echoMix: 0.20,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    {
        id: 'echo_medium', category: 'sound_fx',
        name: 'Medium Echo', badge: 'Standard',
        description: 'Classic slapback echo at 250ms. Great for vocals and percussion.',
        preampGain: 6.0, subBoostGain: 4.0, bassPunchGain: 4.0,
        midThrowGain: 6.0, trebleBoost: 5.0, loudnessMode: 'low',
        echoEnabled: true, echoTime: 0.25, echoFeedback: 0.40, echoMix: 0.35,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [0, 1, 0, 0, 2, 3, 4, 3, 2, 1]
    },
    {
        id: 'echo_heavy', category: 'sound_fx',
        name: 'Heavy Dub Echo', badge: 'Dub Delay',
        description: 'Deep dub echo with 70% feedback and long tails. Music echoes for seconds.',
        preampGain: 8.0, subBoostGain: 6.0, bassPunchGain: 6.0,
        midThrowGain: 6.0, trebleBoost: 4.0, loudnessMode: 'mid',
        echoEnabled: true, echoTime: 0.40, echoFeedback: 0.70, echoMix: 0.60,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [2, 3, 2, 0, 2, 4, 5, 4, 3, 2]
    },
    {
        id: 'echo_infinity', category: 'sound_fx',
        name: 'Infinite Echo', badge: 'Self-Oscillating',
        description: 'Near-infinite feedback (78%) with 500ms delay. Sound spirals into space.',
        preampGain: 6.0, subBoostGain: 4.0, bassPunchGain: 4.0,
        midThrowGain: 6.0, trebleBoost: 5.0, loudnessMode: 'low',
        echoEnabled: true, echoTime: 0.50, echoFeedback: 0.78, echoMix: 0.55,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [0, 1, 0, -1, 1, 3, 4, 3, 2, 1]
    },
    {
        id: 'reverb_room', category: 'sound_fx',
        name: 'Room Reverb', badge: 'Small Room',
        description: 'Intimate room acoustics. Short reverb tail for natural vocal warmth.',
        preampGain: 4.0, subBoostGain: 2.0, bassPunchGain: 2.0,
        midThrowGain: 4.0, trebleBoost: 3.0, loudnessMode: 'off',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'room', reverbMix: 0.35,
        spatial3D: 'off',
        eqGains: [0, 0, 0, 1, 2, 3, 2, 1, 0, 0]
    },
    {
        id: 'reverb_hall', category: 'sound_fx',
        name: 'Concert Hall Reverb', badge: 'Large Hall',
        description: 'Spacious concert hall with long, lush reverb tails.',
        preampGain: 6.0, subBoostGain: 4.0, bassPunchGain: 4.0,
        midThrowGain: 5.0, trebleBoost: 5.0, loudnessMode: 'low',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'hall', reverbMix: 0.45,
        spatial3D: 'off',
        eqGains: [1, 2, 1, 0, 2, 4, 5, 4, 3, 2]
    },
    {
        id: 'reverb_cathedral', category: 'sound_fx',
        name: 'Cathedral Reverb', badge: 'Massive Space',
        description: 'Enormous cathedral reverb with 4.5-second decay. Epic and spiritual.',
        preampGain: 6.0, subBoostGain: 4.0, bassPunchGain: 4.0,
        midThrowGain: 5.0, trebleBoost: 5.0, loudnessMode: 'low',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'cathedral', reverbMix: 0.55,
        spatial3D: 'off',
        eqGains: [2, 3, 2, 1, 3, 5, 6, 5, 4, 3]
    },
    {
        id: 'reverb_arena', category: 'sound_fx',
        name: 'Arena Reverb', badge: 'Stadium',
        description: 'Open-air stadium reverb. Like performing live for 50,000 people.',
        preampGain: 8.0, subBoostGain: 6.0, bassPunchGain: 6.0,
        midThrowGain: 6.0, trebleBoost: 5.0, loudnessMode: 'mid',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'arena', reverbMix: 0.50,
        spatial3D: 'off',
        eqGains: [4, 5, 3, 2, 4, 6, 7, 6, 5, 4]
    },
    {
        id: 'echo_reverb_combo', category: 'sound_fx',
        name: 'Echo + Reverb Combo', badge: 'Dual FX',
        description: 'Stacked echo delay AND hall reverb for massive atmospheric sound.',
        preampGain: 8.0, subBoostGain: 6.0, bassPunchGain: 6.0,
        midThrowGain: 6.0, trebleBoost: 5.0, loudnessMode: 'mid',
        echoEnabled: true, echoTime: 0.28, echoFeedback: 0.50, echoMix: 0.40,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'hall', reverbMix: 0.35,
        spatial3D: 'off',
        eqGains: [2, 3, 2, 1, 3, 5, 6, 5, 4, 3]
    },
    {
        id: 'slowed_reverb', category: 'sound_fx',
        name: 'Slowed + Reverb', badge: 'TikTok Vibe',
        description: 'The viral TikTok vibe: 0.85x speed with heavy reverb and -2 pitch.',
        preampGain: 6.0, subBoostGain: 8.0, bassPunchGain: 6.0,
        midThrowGain: 4.0, trebleBoost: 3.0, loudnessMode: 'low',
        echoEnabled: false, speed: 0.85, pitchSemitones: -2,
        reverbEnabled: true, reverbRoom: 'cathedral', reverbMix: 0.50,
        spatial3D: 'off',
        eqGains: [4, 6, 4, 2, 2, 3, 4, 3, 2, 1]
    },
    {
        id: 'nightcore', category: 'sound_fx',
        name: 'Nightcore', badge: 'Sped Up',
        description: 'Classic nightcore: 1.25x speed with +3 semitones pitch up and bright EQ.',
        preampGain: 6.0, subBoostGain: 4.0, bassPunchGain: 4.0,
        midThrowGain: 6.0, trebleBoost: 8.0, loudnessMode: 'low',
        echoEnabled: false, speed: 1.25, pitchSemitones: 3,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [-2, -1, 0, 2, 4, 6, 8, 8, 6, 4]
    },
    {
        id: 'chipmunk', category: 'sound_fx',
        name: 'Chipmunk Voice', badge: 'Fun',
        description: 'Funny chipmunk pitch shift (+6 semitones up) with speed boost.',
        preampGain: 4.0, subBoostGain: 2.0, bassPunchGain: 2.0,
        midThrowGain: 4.0, trebleBoost: 6.0, loudnessMode: 'off',
        echoEnabled: false, speed: 1.15, pitchSemitones: 6,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [-4, -2, 0, 2, 4, 6, 8, 8, 6, 4]
    },
    {
        id: 'deep_voice', category: 'sound_fx',
        name: 'Deep Voice', badge: 'Bass Voice',
        description: 'Deep pitch shift (-5 semitones) for bass-heavy voice effect.',
        preampGain: 6.0, subBoostGain: 8.0, bassPunchGain: 6.0,
        midThrowGain: 2.0, trebleBoost: 2.0, loudnessMode: 'low',
        echoEnabled: false, speed: 0.95, pitchSemitones: -5,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [8, 6, 4, 2, 0, -2, -4, -4, -2, 0]
    },
    {
        id: 'telephone', category: 'sound_fx',
        name: 'Telephone Filter', badge: 'Lo-Fi',
        description: 'Old telephone bandpass effect. Cuts all bass and treble, leaving only mids.',
        preampGain: 6.0, subBoostGain: 0, bassPunchGain: 0,
        midThrowGain: 8.0, trebleBoost: 0, loudnessMode: 'off',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [-12, -10, -6, 2, 8, 10, 8, 2, -6, -12]
    },

    // =====================================================
    // CATEGORY 3: 3D & SPATIAL AUDIO
    // =====================================================
    {
        id: '3d_normal', category: '3d_spatial',
        name: '3D Normal', badge: 'Standard 3D',
        description: 'Standard 3D spatial effect. Sound gently orbits around your head.',
        preampGain: 6.0, subBoostGain: 6.0, bassPunchGain: 4.0,
        midThrowGain: 5.0, trebleBoost: 5.0, loudnessMode: 'low',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'room', reverbMix: 0.20,
        spatial3D: '3d_normal',
        eqGains: [2, 3, 2, 1, 3, 4, 5, 4, 3, 2]
    },
    {
        id: '3d_concert', category: '3d_spatial',
        name: '3D Concert', badge: 'Live 3D',
        description: 'Full 3D concert staging with wide stereo panning and hall reverb.',
        preampGain: 8.0, subBoostGain: 6.0, bassPunchGain: 6.0,
        midThrowGain: 6.0, trebleBoost: 6.0, loudnessMode: 'mid',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'hall', reverbMix: 0.35,
        spatial3D: '3d_concert',
        eqGains: [3, 4, 3, 2, 4, 6, 7, 6, 5, 4]
    },
    {
        id: '3d_bass', category: '3d_spatial',
        name: '3D Bass', badge: '3D + Bass',
        description: '3D spatial field focused on bass frequencies. Sub-bass orbits around you.',
        preampGain: 10.0, subBoostGain: 14.0, bassPunchGain: 10.0,
        midThrowGain: 4.0, trebleBoost: 4.0, loudnessMode: 'high',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'room', reverbMix: 0.15,
        spatial3D: '3d_bass',
        eqGains: [10, 12, 8, 4, 2, 3, 4, 3, 2, 1]
    },
    {
        id: '3d_techno', category: '3d_spatial',
        name: '3D Techno', badge: '3D Rave',
        description: 'Aggressive 3D techno staging with fast orbit, punchy kicks, and sharp hi-hats.',
        preampGain: 10.0, subBoostGain: 10.0, bassPunchGain: 10.0,
        midThrowGain: 6.0, trebleBoost: 8.0, loudnessMode: 'high',
        echoEnabled: true, echoTime: 0.12, echoFeedback: 0.30, echoMix: 0.25,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: '3d_techno',
        eqGains: [8, 10, 6, 2, 4, 6, 8, 10, 8, 6]
    },
    {
        id: '8d_cinema', category: '3d_spatial',
        name: '8D Cinema', badge: '8D Surround',
        description: 'Full 8D surround sound with slow wide panning for headphone immersion.',
        preampGain: 6.0, subBoostGain: 6.0, bassPunchGain: 4.0,
        midThrowGain: 5.0, trebleBoost: 5.0, loudnessMode: 'low',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'hall', reverbMix: 0.30,
        spatial3D: '8d_cinema',
        eqGains: [2, 3, 2, 1, 3, 4, 5, 4, 3, 2]
    },
    {
        id: 'surround_wide', category: '3d_spatial',
        name: 'Wide Surround', badge: 'Super Wide',
        description: 'Ultra-wide stereo spread. Sounds like speakers are 3 meters apart.',
        preampGain: 6.0, subBoostGain: 4.0, bassPunchGain: 4.0,
        midThrowGain: 6.0, trebleBoost: 5.0, loudnessMode: 'low',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'room', reverbMix: 0.20,
        spatial3D: 'surround_wide',
        eqGains: [1, 2, 1, 0, 2, 4, 5, 4, 3, 2]
    },

    // =====================================================
    // CATEGORY 4: GENRE PRESETS
    // =====================================================
    {
        id: 'genre_pop', category: 'genre',
        name: 'Pop', badge: 'Pop Music',
        description: 'Balanced pop music EQ with vocal presence and controlled bass.',
        preampGain: 4.0, subBoostGain: 4.0, bassPunchGain: 4.0,
        midThrowGain: 6.0, trebleBoost: 5.0, loudnessMode: 'low',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [1, 3, 4, 3, 5, 6, 5, 4, 3, 2]
    },
    {
        id: 'genre_hiphop', category: 'genre',
        name: 'Hip-Hop & Rap', badge: 'Trap Bass',
        description: 'Deep 808 bass, punchy kicks, and crisp hi-hats for hip-hop and trap.',
        preampGain: 8.0, subBoostGain: 14.0, bassPunchGain: 10.0,
        midThrowGain: 4.0, trebleBoost: 6.0, loudnessMode: 'mid',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [10, 12, 8, 4, 2, 4, 6, 6, 4, 2]
    },
    {
        id: 'genre_mahraganat', category: 'genre',
        name: 'Mahraganat', badge: 'Egyptian Street',
        description: 'Egyptian mahraganat / shaabi tuning. Heavy bass with loud midrange vocal throw.',
        preampGain: 14.0, subBoostGain: 16.0, bassPunchGain: 12.0,
        midThrowGain: 14.0, trebleBoost: 8.0, loudnessMode: 'high',
        echoEnabled: true, echoTime: 0.25, echoFeedback: 0.45, echoMix: 0.35,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [12, 10, 8, 6, 8, 10, 12, 10, 8, 6]
    },
    {
        id: 'genre_phonk', category: 'genre',
        name: 'Phonk / Drift', badge: 'Cowbell Bass',
        description: 'Dark phonk tuning with deep sub-bass, distorted mids, and cowbell presence.',
        preampGain: 12.0, subBoostGain: 16.0, bassPunchGain: 10.0,
        midThrowGain: 8.0, trebleBoost: 6.0, loudnessMode: 'high',
        echoEnabled: true, echoTime: 0.20, echoFeedback: 0.35, echoMix: 0.30,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [12, 10, 6, 2, 4, 8, 10, 8, 6, 4]
    },
    {
        id: 'genre_edm', category: 'genre',
        name: 'EDM & Dance', badge: 'Club Banger',
        description: 'Club-ready EDM tune. Hard-hitting bass drops with bright synths.',
        preampGain: 10.0, subBoostGain: 12.0, bassPunchGain: 10.0,
        midThrowGain: 6.0, trebleBoost: 8.0, loudnessMode: 'high',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [8, 10, 8, 4, 4, 6, 8, 10, 8, 6]
    },
    {
        id: 'genre_rock', category: 'genre',
        name: 'Rock & Metal', badge: 'Guitar Power',
        description: 'V-shaped EQ for rock. Heavy bass and treble with scooped mids for guitar crunch.',
        preampGain: 8.0, subBoostGain: 8.0, bassPunchGain: 8.0,
        midThrowGain: 2.0, trebleBoost: 8.0, loudnessMode: 'mid',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [8, 6, 4, -2, -4, -2, 4, 6, 8, 6]
    },
    {
        id: 'genre_rnb', category: 'genre',
        name: 'R&B & Soul', badge: 'Smooth Vibes',
        description: 'Warm, smooth R&B tuning with rich bass and vocal presence.',
        preampGain: 6.0, subBoostGain: 8.0, bassPunchGain: 6.0,
        midThrowGain: 6.0, trebleBoost: 4.0, loudnessMode: 'low',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'room', reverbMix: 0.20,
        spatial3D: 'off',
        eqGains: [6, 8, 6, 4, 4, 6, 6, 4, 2, 1]
    },
    {
        id: 'genre_reggaeton', category: 'genre',
        name: 'Reggaeton', badge: 'Perreo Bass',
        description: 'Hard-hitting reggaeton bass with vocal clarity for dembow rhythms.',
        preampGain: 10.0, subBoostGain: 14.0, bassPunchGain: 10.0,
        midThrowGain: 8.0, trebleBoost: 6.0, loudnessMode: 'high',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [10, 12, 8, 4, 4, 6, 8, 6, 4, 2]
    },
    {
        id: 'genre_classical', category: 'genre',
        name: 'Classical', badge: 'Orchestra',
        description: 'Natural, transparent EQ for classical orchestral music. Zero coloring.',
        preampGain: 4.0, subBoostGain: 2.0, bassPunchGain: 2.0,
        midThrowGain: 2.0, trebleBoost: 2.0, loudnessMode: 'off',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'hall', reverbMix: 0.25,
        spatial3D: 'off',
        eqGains: [0, 1, 0, 0, 1, 2, 3, 2, 1, 0]
    },
    {
        id: 'genre_jazz', category: 'genre',
        name: 'Jazz & Blues', badge: 'Warm Tone',
        description: 'Warm jazz tone with smooth bass and rolled-off treble. Like a smoky jazz club.',
        preampGain: 4.0, subBoostGain: 4.0, bassPunchGain: 4.0,
        midThrowGain: 4.0, trebleBoost: 2.0, loudnessMode: 'off',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'room', reverbMix: 0.25,
        spatial3D: 'off',
        eqGains: [4, 5, 4, 2, 2, 4, 5, 4, 2, 0]
    },

    // =====================================================
    // CATEGORY 5: ENVIRONMENT SIMULATIONS
    // =====================================================
    {
        id: 'env_bathroom', category: 'environment',
        name: 'Bathroom Reverb', badge: 'Small Tiles',
        description: 'That bathroom singing reverb. Short, bright reflections off tile walls.',
        preampGain: 4.0, subBoostGain: 2.0, bassPunchGain: 2.0,
        midThrowGain: 4.0, trebleBoost: 6.0, loudnessMode: 'off',
        echoEnabled: true, echoTime: 0.08, echoFeedback: 0.35, echoMix: 0.30,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'room', reverbMix: 0.40,
        spatial3D: 'off',
        eqGains: [-2, 0, 2, 3, 4, 6, 8, 8, 6, 4]
    },
    {
        id: 'env_tunnel', category: 'environment',
        name: 'Tunnel Echo', badge: 'Underground',
        description: 'Deep tunnel resonance like driving through an underpass with windows down.',
        preampGain: 6.0, subBoostGain: 8.0, bassPunchGain: 6.0,
        midThrowGain: 4.0, trebleBoost: 2.0, loudnessMode: 'low',
        echoEnabled: true, echoTime: 0.35, echoFeedback: 0.60, echoMix: 0.50,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'hall', reverbMix: 0.30,
        spatial3D: 'off',
        eqGains: [6, 8, 6, 4, 2, 2, 2, 0, -2, -4]
    },
    {
        id: 'env_underwater', category: 'environment',
        name: 'Underwater', badge: 'Deep Sea',
        description: 'Muffled underwater acoustics. Everything sounds deep and submerged.',
        preampGain: 4.0, subBoostGain: 8.0, bassPunchGain: 6.0,
        midThrowGain: 0, trebleBoost: 0, loudnessMode: 'off',
        echoEnabled: false, speed: 0.92, pitchSemitones: -3,
        reverbEnabled: true, reverbRoom: 'cathedral', reverbMix: 0.40,
        spatial3D: 'off',
        eqGains: [8, 10, 8, 4, 0, -4, -8, -10, -12, -12]
    },
    {
        id: 'env_cave', category: 'environment',
        name: 'Cave Echo', badge: 'Dark Cave',
        description: 'Deep cave reverb with long echoes bouncing off rock walls.',
        preampGain: 6.0, subBoostGain: 6.0, bassPunchGain: 4.0,
        midThrowGain: 4.0, trebleBoost: 2.0, loudnessMode: 'low',
        echoEnabled: true, echoTime: 0.45, echoFeedback: 0.65, echoMix: 0.55,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'cathedral', reverbMix: 0.45,
        spatial3D: 'off',
        eqGains: [4, 6, 4, 2, 2, 4, 4, 2, 0, -2]
    },
    {
        id: 'env_open_field', category: 'environment',
        name: 'Open Field', badge: 'Outdoor',
        description: 'Open outdoor acoustics with no reflections. Pure direct sound throw.',
        preampGain: 10.0, subBoostGain: 4.0, bassPunchGain: 4.0,
        midThrowGain: 10.0, trebleBoost: 8.0, loudnessMode: 'mid',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [2, 4, 2, 0, 4, 8, 10, 10, 8, 6]
    },

    // =====================================================
    // CATEGORY 6: VOCAL & RADIO EFFECTS
    // =====================================================
    {
        id: 'vocal_karaoke', category: 'vocal',
        name: 'Karaoke (Vocal Remove)', badge: 'Vocal Cut',
        description: 'Remove center vocals for karaoke. Works best on stereo tracks.',
        preampGain: 6.0, subBoostGain: 4.0, bassPunchGain: 4.0,
        midThrowGain: 2.0, trebleBoost: 4.0, loudnessMode: 'off',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'room', reverbMix: 0.20,
        spatial3D: 'off', vocalCut: true,
        eqGains: [2, 4, 2, -2, -4, -6, -4, -2, 2, 4]
    },
    {
        id: 'vocal_radio_am', category: 'vocal',
        name: 'AM Radio', badge: 'Vintage',
        description: 'Old AM radio bandwidth. Narrow, tinny sound with crackle character.',
        preampGain: 8.0, subBoostGain: 0, bassPunchGain: 0,
        midThrowGain: 10.0, trebleBoost: 0, loudnessMode: 'off',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [-12, -8, -4, 4, 8, 10, 8, 2, -6, -12]
    },
    {
        id: 'vocal_radio_fm', category: 'vocal',
        name: 'FM Radio', badge: 'Broadcast',
        description: 'FM radio broadcast processing with compression and bright presence.',
        preampGain: 8.0, subBoostGain: 4.0, bassPunchGain: 4.0,
        midThrowGain: 8.0, trebleBoost: 6.0, loudnessMode: 'mid',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [2, 4, 6, 6, 8, 10, 10, 8, 6, 4]
    },
    {
        id: 'vocal_megaphone', category: 'vocal',
        name: 'Megaphone', badge: 'PA System',
        description: 'Loud megaphone / PA system effect. Distorted mids with no bass.',
        preampGain: 14.0, subBoostGain: 0, bassPunchGain: 0,
        midThrowGain: 14.0, trebleBoost: 4.0, loudnessMode: 'high',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [-12, -8, -2, 6, 10, 12, 10, 4, -4, -10]
    },
    {
        id: 'vocal_podcast', category: 'vocal',
        name: 'Podcast / Talk', badge: 'Voice Clarity',
        description: 'Optimized for speech. Clear vocals with presence boost and de-ess.',
        preampGain: 6.0, subBoostGain: 0, bassPunchGain: 2.0,
        midThrowGain: 8.0, trebleBoost: 4.0, loudnessMode: 'low',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [-4, -2, 0, 4, 6, 8, 8, 6, 2, -2]
    },

    // =====================================================
    // CATEGORY 7: EXTREME SPL
    // =====================================================
    {
        id: 'spl_max_volume', category: 'extreme',
        name: 'Maximum Volume (+24dB)', badge: 'DANGER',
        description: 'ABSOLUTE MAXIMUM: +24dB pre-amp gain with analog soft-clipping. PROTECT YOUR EARS.',
        preampGain: 24.0, subBoostGain: 12.0, bassPunchGain: 10.0,
        midThrowGain: 10.0, trebleBoost: 8.0, loudnessMode: 'high',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [8, 8, 6, 4, 6, 8, 10, 8, 8, 6]
    },
    {
        id: 'spl_max_bass', category: 'extreme',
        name: 'Maximum Bass (+24dB Sub)', badge: 'EARTH SHAKER',
        description: 'MAXIMUM sub-bass boost (+24dB at 45Hz). Your trunk will vibrate loose.',
        preampGain: 12.0, subBoostGain: 24.0, bassPunchGain: 16.0,
        midThrowGain: 2.0, trebleBoost: 2.0, loudnessMode: 'high',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [16, 14, 10, 4, 0, -2, 0, 2, 2, 0]
    },
    {
        id: 'spl_wall_of_bass', category: 'extreme',
        name: 'Wall of Bass', badge: 'ALL BASS',
        description: 'Every frequency boosted from 20Hz to 200Hz. Pure bass wall that you feel in your chest.',
        preampGain: 14.0, subBoostGain: 20.0, bassPunchGain: 18.0,
        midThrowGain: 0, trebleBoost: 0, loudnessMode: 'high',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [16, 16, 14, 10, 0, -4, -4, -2, 0, 0]
    },
    {
        id: 'spl_bass_echo_max', category: 'extreme',
        name: 'Bass + Echo Extreme', badge: 'FLEX MODE',
        description: 'Maximum bass AND maximum echo simultaneously. The ultimate street flex.',
        preampGain: 16.0, subBoostGain: 22.0, bassPunchGain: 14.0,
        midThrowGain: 8.0, trebleBoost: 6.0, loudnessMode: 'high',
        echoEnabled: true, echoTime: 0.35, echoFeedback: 0.75, echoMix: 0.65,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [14, 12, 8, 4, 4, 6, 8, 6, 4, 2]
    },
    {
        id: 'spl_competition', category: 'extreme',
        name: 'SPL Competition', badge: 'dB DRAG',
        description: 'SPL meter competition setup. Pure sub-bass sine wave boost for maximum dB reading.',
        preampGain: 20.0, subBoostGain: 24.0, bassPunchGain: 10.0,
        midThrowGain: 0, trebleBoost: 0, loudnessMode: 'high',
        echoEnabled: false, speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [16, 14, 8, 2, -4, -6, -4, -2, 0, 0]
    },
    {
        id: 'fly_high', category: 'extreme',
        name: 'Fly High', badge: 'Elevated Sound',
        description: 'Elevated sound profile: boosted everything for maximum energy and presence.',
        preampGain: 14.0, subBoostGain: 12.0, bassPunchGain: 10.0,
        midThrowGain: 10.0, trebleBoost: 10.0, loudnessMode: 'high',
        echoEnabled: true, echoTime: 0.18, echoFeedback: 0.35, echoMix: 0.30,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'arena', reverbMix: 0.25,
        spatial3D: '3d_normal',
        eqGains: [8, 10, 8, 6, 8, 10, 12, 10, 8, 6]
    }
,
    {
        id: 'cairo_mahraganat_stage', category: 'car_audio',
        name: 'Cairo Mahraganat Street Stage', badge: 'Street Wedding',
        description: 'High SPL 2.4kHz midrange throw with snappy 85Hz kick drum. Cuts through roaring Egyptian street crowds.',
        preampGain: 16.0, subBoostGain: 14.0, bassPunchGain: 14.0,
        midThrowGain: 14.0, trebleBoost: 8.0, loudnessMode: 'high',
        echoEnabled: true, echoTime: 0.26, echoFeedback: 0.48, echoMix: 0.42,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [10, 12, 10, 6, 8, 12, 14, 10, 8, 6]
    },
    {
        id: 'alexandria_corniche_blast', category: 'car_audio',
        name: 'Alexandria Corniche Blast', badge: 'Open Air',
        description: 'Tuned specifically for open car windows along the breezy Alexandria sea front. High projection and deep bass.',
        preampGain: 15.0, subBoostGain: 16.0, bassPunchGain: 12.0,
        midThrowGain: 12.0, trebleBoost: 10.0, loudnessMode: 'high',
        echoEnabled: true, echoTime: 0.22, echoFeedback: 0.4, echoMix: 0.35,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'hall', reverbMix: 0.2,
        spatial3D: 'off',
        eqGains: [12, 10, 8, 4, 6, 9, 12, 10, 8, 7]
    },
    {
        id: 'taramps_brazilian_spl', category: 'car_audio',
        name: 'Brazilian Taramps Bass Cannon', badge: 'Taramps SPL',
        description: 'Emulation of Brazilian high-voltage Class D power. Super sharp 50Hz punch and bullet horn sizzle.',
        preampGain: 18.0, subBoostGain: 20.0, bassPunchGain: 16.0,
        midThrowGain: 10.0, trebleBoost: 12.0, loudnessMode: 'high',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [14, 16, 12, 6, 4, 8, 12, 12, 10, 8]
    },
    {
        id: 'stetsom_volcano', category: 'car_audio',
        name: 'Stetsom Volcano Bass', badge: 'Dual 15 Inch',
        description: 'Earth-quaking low end with steep subsonic roll-off. Built for dual 12 or 15 inch vented enclosures.',
        preampGain: 14.0, subBoostGain: 22.0, bassPunchGain: 14.0,
        midThrowGain: 4.0, trebleBoost: 4.0, loudnessMode: 'high',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [16, 15, 12, 6, 2, 0, 2, 4, 4, 2]
    },
    {
        id: 'horn_tweeter_sizzle', category: 'car_audio',
        name: 'Super Tweeter Sizzle (8.5kHz)', badge: 'Titanium Horns',
        description: 'Crystal sharp high frequency emphasis for titanium compression drivers and bullet tweeters.',
        preampGain: 8.0, subBoostGain: 4.0, bassPunchGain: 4.0,
        midThrowGain: 8.0, trebleBoost: 14.0, loudnessMode: 'mid',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [-2, 0, 2, 4, 6, 8, 10, 14, 14, 12]
    },
    {
        id: 'mid_bass_kick_slam', category: 'car_audio',
        name: '100Hz Mid-Bass Slam', badge: 'Chest Thump',
        description: 'Focused punch at 80-120Hz. Delivers that aggressive physical chest thump without muddying low vocals.',
        preampGain: 12.0, subBoostGain: 8.0, bassPunchGain: 18.0,
        midThrowGain: 6.0, trebleBoost: 5.0, loudnessMode: 'high',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [6, 10, 14, 10, 4, 2, 4, 5, 5, 4]
    },
    {
        id: 'open_trunk_throw', category: 'car_audio',
        name: 'Open Trunk Outdoor Throw', badge: 'Outdoor Staging',
        description: '+18dB outdoor vocal projection curve. Bypasses vehicle cabin gain to reach listeners 50 meters away.',
        preampGain: 18.0, subBoostGain: 14.0, bassPunchGain: 12.0,
        midThrowGain: 16.0, trebleBoost: 10.0, loudnessMode: 'high',
        echoEnabled: true, echoTime: 0.2, echoFeedback: 0.35, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [8, 10, 8, 6, 10, 14, 14, 10, 8, 6]
    },
    {
        id: 'pioneer_champion_tsw', category: 'car_audio',
        name: 'Pioneer TS-W Champion Series', badge: 'Pioneer 1400W',
        description: 'Replicates the famous Pioneer Champion Series TS-W311D4 tight bass response and punchy timbre.',
        preampGain: 10.0, subBoostGain: 16.0, bassPunchGain: 12.0,
        midThrowGain: 6.0, trebleBoost: 6.0, loudnessMode: 'high',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [12, 12, 10, 6, 4, 5, 6, 6, 5, 4]
    },
    {
        id: 'kenwood_hq718_sound', category: 'car_audio',
        name: 'Kenwood HQ 718 Oval Reference', badge: 'Kenwood 718',
        description: 'Signature Egyptian sound from the legendary Kenwood 718 3-way ovals. Warm mids, crisp treble, punchy low-mids.',
        preampGain: 10.0, subBoostGain: 8.0, bassPunchGain: 10.0,
        midThrowGain: 12.0, trebleBoost: 10.0, loudnessMode: 'mid',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [6, 8, 10, 8, 8, 10, 12, 12, 10, 8]
    },
    {
        id: 'dual_sub_phase_lock', category: 'car_audio',
        name: 'Dual Sub Phase Locked (40Hz)', badge: 'Phase Locked',
        description: 'Coherent in-phase 40Hz bass wave for multiple subwoofers in parallel. Eliminates phase cancellation.',
        preampGain: 12.0, subBoostGain: 20.0, bassPunchGain: 12.0,
        midThrowGain: 4.0, trebleBoost: 4.0, loudnessMode: 'high',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [16, 14, 10, 4, 2, 2, 3, 4, 3, 2]
    },
    {
        id: 'chopped_screwed_houston', category: 'sound_fx',
        name: 'Chopped & Screwed (0.75x)', badge: 'Houston Vibe',
        description: 'Classic southern chopped & screwed vibe: heavy 0.75x slow tempo, -4 semitones pitch, deep rumbling 808s.',
        preampGain: 10.0, subBoostGain: 18.0, bassPunchGain: 10.0,
        midThrowGain: 2.0, trebleBoost: 1.0, loudnessMode: 'high',
        echoEnabled: true, echoTime: 0.38, echoFeedback: 0.45, echoMix: 0.35,
        speed: 0.75, pitchSemitones: -4,
        reverbEnabled: true, reverbRoom: 'hall', reverbMix: 0.3,
        spatial3D: 'off',
        eqGains: [12, 10, 6, 2, 0, -2, -2, -1, 0, 0]
    },
    {
        id: 'nightcore_euphoria', category: 'sound_fx',
        name: 'Nightcore Euphoria (1.30x)', badge: 'Fast Beat',
        description: 'Ultra fast nightcore: 1.30x tempo, +4 semitones pitch, bright high-frequencies, and driving punch.',
        preampGain: 8.0, subBoostGain: 6.0, bassPunchGain: 8.0,
        midThrowGain: 8.0, trebleBoost: 10.0, loudnessMode: 'mid',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.3, pitchSemitones: 4,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [-2, 0, 2, 4, 6, 8, 10, 10, 8, 6]
    },
    {
        id: 'stadium_slapback_echo', category: 'sound_fx',
        name: 'Super Stadium 600ms Echo', badge: 'Arena Delay',
        description: 'Massive 600ms long arena echo with 72% feedback. Vocals linger in an endless stadium loop.',
        preampGain: 8.0, subBoostGain: 8.0, bassPunchGain: 6.0,
        midThrowGain: 8.0, trebleBoost: 6.0, loudnessMode: 'mid',
        echoEnabled: true, echoTime: 0.6, echoFeedback: 0.72, echoMix: 0.65,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [4, 5, 3, 2, 4, 6, 8, 6, 6, 5]
    },
    {
        id: 'warm_tape_saturation', category: 'sound_fx',
        name: 'Warm Tape Saturation (0.92x)', badge: 'Analog Tape',
        description: 'Subtle 0.92x speed, soft high-frequency roll-off, and fat analog harmonics from vintage magnetic tape.',
        preampGain: 10.0, subBoostGain: 8.0, bassPunchGain: 8.0,
        midThrowGain: 6.0, trebleBoost: 2.0, loudnessMode: 'mid',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 0.92, pitchSemitones: -1,
        reverbEnabled: true, reverbRoom: 'room', reverbMix: 0.18,
        spatial3D: 'off',
        eqGains: [6, 8, 6, 4, 4, 5, 4, 2, 0, -2]
    },
    {
        id: 'underwater_lowpass', category: 'sound_fx',
        name: 'Underwater Submerged (400Hz LPF)', badge: 'Muffled Sub',
        description: 'Muffled underwater party effect: sharp 400Hz high-cut filter with boomy sub-bass resonance.',
        preampGain: 8.0, subBoostGain: 14.0, bassPunchGain: 8.0,
        midThrowGain: -4.0, trebleBoost: -10.0, loudnessMode: 'off',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 0.95, pitchSemitones: -1,
        reverbEnabled: true, reverbRoom: 'hall', reverbMix: 0.45,
        spatial3D: 'off',
        eqGains: [12, 10, 4, -4, -10, -12, -12, -12, -12, -12]
    },
    {
        id: 'dolby_atmos_sim', category: '3d_spatial',
        name: 'Dolby Atmos 7.1 Emulation', badge: 'Atmos Car',
        description: 'Simulates 7.1 surround sound positioning with overhead height perception inside the vehicle cabin.',
        preampGain: 8.0, subBoostGain: 8.0, bassPunchGain: 6.0,
        midThrowGain: 6.0, trebleBoost: 7.0, loudnessMode: 'mid',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'hall', reverbMix: 0.25,
        spatial3D: '3d_concert',
        eqGains: [4, 6, 4, 3, 4, 6, 8, 7, 6, 5]
    },
    {
        id: 'binaural_stage_depth', category: '3d_spatial',
        name: 'Binaural Stage Depth', badge: '3D Immersion',
        description: 'Precise psychoacoustic stereo stage separation for both headphones and high-end car component systems.',
        preampGain: 6.0, subBoostGain: 6.0, bassPunchGain: 6.0,
        midThrowGain: 6.0, trebleBoost: 6.0, loudnessMode: 'mid',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'room', reverbMix: 0.2,
        spatial3D: '3d_normal',
        eqGains: [3, 4, 3, 2, 4, 5, 6, 6, 5, 4]
    },
    {
        id: 'dash_center_anchor', category: '3d_spatial',
        name: 'Dash Center Stage Anchor', badge: 'Car Dash Focus',
        description: 'Aligns the acoustic image directly on top of the car dashboard center, simulating a physical center speaker.',
        preampGain: 8.0, subBoostGain: 6.0, bassPunchGain: 6.0,
        midThrowGain: 10.0, trebleBoost: 8.0, loudnessMode: 'mid',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: '3d_normal',
        eqGains: [2, 4, 4, 6, 8, 10, 10, 8, 6, 5]
    },
    {
        id: 'ultra_wide_haas', category: '3d_spatial',
        name: 'Ultra-Wide Haas Expander', badge: 'Outside Doors',
        description: 'Haas effect stereo delay widening. Makes the audio stage feel like it\'s coming from outside the car windows.',
        preampGain: 8.0, subBoostGain: 8.0, bassPunchGain: 6.0,
        midThrowGain: 6.0, trebleBoost: 8.0, loudnessMode: 'mid',
        echoEnabled: true, echoTime: 0.04, echoFeedback: 0.25, echoMix: 0.35,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'room', reverbMix: 0.15,
        spatial3D: '3d_concert',
        eqGains: [4, 6, 4, 2, 4, 6, 8, 8, 7, 6]
    },
    {
        id: 'egyptian_shaabi_beat', category: 'genre',
        name: 'Egyptian Shaabi Street Beat', badge: 'Shaabi Drums',
        description: 'Punchy 90Hz darbuka & doholla response, snappy high percussion, and clear vocals for Egyptian shaabi tracks.',
        preampGain: 12.0, subBoostGain: 10.0, bassPunchGain: 14.0,
        midThrowGain: 12.0, trebleBoost: 8.0, loudnessMode: 'high',
        echoEnabled: true, echoTime: 0.22, echoFeedback: 0.35, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [6, 10, 12, 8, 8, 10, 12, 10, 8, 6]
    },
    {
        id: 'drift_phonk_cowbell', category: 'genre',
        name: 'Drift Phonk Cowbell & 808', badge: 'Drift Bass',
        description: 'Heavy saturated 808 sub kick, distorted bass harmonics, and piercing 800Hz-3kHz cowbell punch for drift tunes.',
        preampGain: 14.0, subBoostGain: 18.0, bassPunchGain: 14.0,
        midThrowGain: 8.0, trebleBoost: 10.0, loudnessMode: 'high',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [14, 14, 10, 4, 6, 8, 10, 12, 10, 8]
    },
    {
        id: 'atlanta_trap_808', category: 'genre',
        name: 'Atlanta Trap 808 Groundpounder', badge: 'Trap 808',
        description: 'Earthquake 35Hz sub-bass emphasis with ultra-crisp 10kHz hi-hat rolls and vocal presence.',
        preampGain: 12.0, subBoostGain: 20.0, bassPunchGain: 12.0,
        midThrowGain: 6.0, trebleBoost: 8.0, loudnessMode: 'high',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [16, 14, 8, 2, 2, 4, 6, 8, 10, 8]
    },
    {
        id: 'festival_mainstage_drop', category: 'genre',
        name: 'Festival Mainstage Big Room', badge: 'EDM Drop',
        description: 'Maximum festival energy: massive sub-drop slam, expansive synth lead presence, and stadium excitement.',
        preampGain: 14.0, subBoostGain: 16.0, bassPunchGain: 14.0,
        midThrowGain: 10.0, trebleBoost: 10.0, loudnessMode: 'high',
        echoEnabled: true, echoTime: 0.18, echoFeedback: 0.35, echoMix: 0.25,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'arena', reverbMix: 0.3,
        spatial3D: '3d_concert',
        eqGains: [10, 12, 10, 6, 6, 8, 10, 12, 12, 10]
    },
    {
        id: 'rock_stadium_live_pro', category: 'genre',
        name: 'Stadium Rock Live Overdrive', badge: 'Live Rock',
        description: 'Punchy electric bass guitar, biting guitar solo crunch in the mids, and live drum set dynamics.',
        preampGain: 10.0, subBoostGain: 8.0, bassPunchGain: 10.0,
        midThrowGain: 10.0, trebleBoost: 8.0, loudnessMode: 'mid',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'arena', reverbMix: 0.25,
        spatial3D: '3d_concert',
        eqGains: [6, 8, 8, 6, 8, 10, 10, 8, 7, 6]
    },
    {
        id: 'rnb_velvet_smooth_lows', category: 'genre',
        name: 'R&B Velvet Smooth Lows', badge: 'Velvet Bass',
        description: 'Deep 50Hz sub warmth, soft silky vocal presence, and gentle high frequencies for smooth modern R&B.',
        preampGain: 8.0, subBoostGain: 12.0, bassPunchGain: 8.0,
        midThrowGain: 6.0, trebleBoost: 4.0, loudnessMode: 'mid',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'room', reverbMix: 0.22,
        spatial3D: 'off',
        eqGains: [8, 10, 6, 3, 4, 5, 5, 4, 3, 2]
    },
    {
        id: 'metal_scoop_v_curve', category: 'genre',
        name: 'Heavy Metal Aggressive V-Scoop', badge: 'V-Curve',
        description: 'Legendary thrash & death metal scooped EQ: crushed 1kHz mids, roaring sub-bass, and razor-sharp treble.',
        preampGain: 12.0, subBoostGain: 14.0, bassPunchGain: 12.0,
        midThrowGain: 0, trebleBoost: 10.0, loudnessMode: 'high',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [12, 10, 6, 0, -6, -8, -4, 4, 10, 12]
    },
    {
        id: 'underground_garage_echo', category: 'environment',
        name: 'Underground Parking Garage', badge: 'Concrete Echo',
        description: 'Dense concrete reflections and boomy reverberations simulating an empty subterranean parking deck.',
        preampGain: 8.0, subBoostGain: 10.0, bassPunchGain: 8.0,
        midThrowGain: 6.0, trebleBoost: 4.0, loudnessMode: 'mid',
        echoEnabled: true, echoTime: 0.35, echoFeedback: 0.55, echoMix: 0.45,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'arena', reverbMix: 0.4,
        spatial3D: 'off',
        eqGains: [8, 8, 6, 4, 4, 6, 6, 4, 2, 0]
    },
    {
        id: 'olympic_dome_massive', category: 'environment',
        name: 'Olympic Dome Arena', badge: 'Cavernous',
        description: 'Lush 5-second acoustic decay replicating a massive indoor 80,000 capacity Olympic sports dome.',
        preampGain: 8.0, subBoostGain: 6.0, bassPunchGain: 6.0,
        midThrowGain: 6.0, trebleBoost: 6.0, loudnessMode: 'mid',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'cathedral', reverbMix: 0.55,
        spatial3D: '3d_concert',
        eqGains: [4, 6, 4, 2, 4, 6, 8, 7, 5, 4]
    },
    {
        id: 'car_cabin_intimate_sedan', category: 'environment',
        name: 'Sedan Cabin Intimate Tuned', badge: 'In-Car Staging',
        description: 'Compensates for glass reflections and cloth absorptions inside an enclosed 4-door vehicle interior.',
        preampGain: 6.0, subBoostGain: 8.0, bassPunchGain: 6.0,
        midThrowGain: 6.0, trebleBoost: 4.0, loudnessMode: 'low',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'room', reverbMix: 0.15,
        spatial3D: 'off',
        eqGains: [4, 6, 4, 2, 3, 4, 4, 3, 2, 1]
    },
    {
        id: 'fm_radio_broadcast_clean', category: 'vocal',
        name: 'FM Radio Broadcast Master', badge: 'Radio Airplay',
        description: 'Multi-band compressed FM broadcast processor sound with upfront crisp vocal clarity and round punch.',
        preampGain: 8.0, subBoostGain: 6.0, bassPunchGain: 8.0,
        midThrowGain: 8.0, trebleBoost: 8.0, loudnessMode: 'mid',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [4, 6, 6, 6, 8, 8, 8, 8, 6, 4]
    },
    {
        id: 'rap_lead_vocal_cut', category: 'vocal',
        name: 'Lead Vocal Cutter (Sing Along)', badge: 'Karaoke Lead',
        description: 'Attenuates center stage vocals so you can sing or rap along with full subwoofer backing track.',
        preampGain: 8.0, subBoostGain: 10.0, bassPunchGain: 8.0,
        midThrowGain: 4.0, trebleBoost: 6.0, loudnessMode: 'mid',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [6, 8, 6, -2, -6, -8, -4, 2, 4, 4]
    },
    {
        id: 'vintage_tube_warmth', category: 'vocal',
        name: 'Vintage Tube Warmth & Presence', badge: 'Warm Tube',
        description: 'Warm 2nd harmonic saturation emphasizing rich low vocal fundamentals and velvety high presence.',
        preampGain: 8.0, subBoostGain: 6.0, bassPunchGain: 6.0,
        midThrowGain: 8.0, trebleBoost: 6.0, loudnessMode: 'mid',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'room', reverbMix: 0.2,
        spatial3D: 'off',
        eqGains: [4, 6, 6, 4, 6, 8, 8, 6, 4, 2]
    },
    {
        id: 'subwoofer_1000w_rms_flex', category: 'extreme',
        name: '1000W RMS Subwoofer Flex', badge: '1000W RMS',
        description: 'Massive continuous low-end designed for high-power monoblock amplifiers. Flexes car windshields and doors.',
        preampGain: 16.0, subBoostGain: 24.0, bassPunchGain: 16.0,
        midThrowGain: 4.0, trebleBoost: 4.0, loudnessMode: 'high',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [16, 16, 12, 6, 2, 0, 2, 4, 4, 2]
    },
    {
        id: 'car_chassis_shaker_32hz', category: 'extreme',
        name: 'Car Chassis Shaker (32Hz Peak)', badge: '32Hz Sub-Low',
        description: 'Peak resonant frequency centered right at 32Hz. Shakes car seats, rear-view mirrors, and license plates.',
        preampGain: 14.0, subBoostGain: 24.0, bassPunchGain: 12.0,
        midThrowGain: 2.0, trebleBoost: 2.0, loudnessMode: 'high',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [16, 16, 14, 4, 0, -2, 0, 2, 2, 0]
    },
    {
        id: 'soundoff_street_champ', category: 'extreme',
        name: 'Sound-Off Street Champion', badge: 'dB Champion',
        description: 'All-out SPL competition tuning. Balanced for highest audio meter decibel scores outside the vehicle.',
        preampGain: 22.0, subBoostGain: 22.0, bassPunchGain: 16.0,
        midThrowGain: 12.0, trebleBoost: 10.0, loudnessMode: 'high',
        echoEnabled: true, echoTime: 0.24, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [14, 16, 12, 8, 8, 12, 14, 12, 10, 8]
    },
    {
        id: 'analog_tape_drive_max', category: 'extreme',
        name: 'Analog Tape Drive Overdrive', badge: 'Tape Crunch',
        description: 'Extreme analog tape overdrive for crunchy punch and warm, fat vintage bass saturation.',
        preampGain: 18.0, subBoostGain: 12.0, bassPunchGain: 14.0,
        midThrowGain: 10.0, trebleBoost: 6.0, loudnessMode: 'high',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [8, 10, 10, 6, 6, 8, 10, 8, 6, 4]
    }
,
    {
        id: 'cairo_microbus_boom', category: 'car_audio',
        name: 'Cairo Microbus Monster Bass', badge: 'Microbus SPL',
        description: 'High SPL sub-bass and snappy 2.4kHz horn throw typical of Cairo street microbus audio monsters.',
        preampGain: 16.0, subBoostGain: 20.0, bassPunchGain: 14.0,
        midThrowGain: 12.0, trebleBoost: 8.0, loudnessMode: 'high',
        echoEnabled: true, echoTime: 0.25, echoFeedback: 0.45, echoMix: 0.38,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [14, 14, 10, 6, 8, 10, 12, 10, 8, 6]
    },
    {
        id: 'shubra_spl_battle', category: 'car_audio',
        name: 'Shubra Street Battle Tuning', badge: 'Street Battle',
        description: 'Aggressive street car audio battle tuning with +20dB 45Hz punch and protected 100Hz HPF midranges.',
        preampGain: 18.0, subBoostGain: 20.0, bassPunchGain: 14.0,
        midThrowGain: 14.0, trebleBoost: 10.0, loudnessMode: 'high',
        echoEnabled: true, echoTime: 0.28, echoFeedback: 0.5, echoMix: 0.4,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [16, 14, 10, 6, 8, 12, 14, 12, 10, 8]
    },
    {
        id: 'giza_open_plateau', category: 'environment',
        name: 'Giza Open Plateau Staging', badge: 'Open Desert',
        description: 'Vast open-air staging simulation for nighttime desert car meets outside urban boundaries.',
        preampGain: 10.0, subBoostGain: 12.0, bassPunchGain: 10.0,
        midThrowGain: 10.0, trebleBoost: 8.0, loudnessMode: 'high',
        echoEnabled: true, echoTime: 0.45, echoFeedback: 0.5, echoMix: 0.4,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'arena', reverbMix: 0.35,
        spatial3D: '3d_concert',
        eqGains: [8, 10, 8, 4, 6, 8, 10, 8, 7, 6]
    },
    {
        id: 'sub_infrasonic_28hz', category: 'extreme',
        name: 'Infrasonic 28Hz Deep Rumble', badge: '28Hz Sub',
        description: 'Maximum excursion tuned for kerfed port boxes hitting 25-32Hz deep rumble without clipping.',
        preampGain: 14.0, subBoostGain: 24.0, bassPunchGain: 10.0,
        midThrowGain: 2.0, trebleBoost: 2.0, loudnessMode: 'high',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [16, 16, 10, 2, -2, -4, -2, 0, 0, 0]
    },
    {
        id: 'club_line_array_pa', category: 'genre',
        name: 'Club PA Line Array Punch', badge: 'Club Sound',
        description: 'Concert sound reinforcement with tight 65Hz punchy sub-bass, linear vocal band, and airy high-hats.',
        preampGain: 12.0, subBoostGain: 14.0, bassPunchGain: 14.0,
        midThrowGain: 8.0, trebleBoost: 8.0, loudnessMode: 'high',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: true, reverbRoom: 'hall', reverbMix: 0.2,
        spatial3D: '3d_normal',
        eqGains: [10, 12, 12, 6, 6, 8, 10, 10, 8, 6]
    },
    {
        id: 'crystal_bullet_tweeter', category: 'car_audio',
        name: 'Bullet Tweeter Max Sparkle', badge: 'High Sizzle',
        description: 'Extreme 10kHz+ high shelf frequency boost designed specifically for titanium car bullet tweeters.',
        preampGain: 8.0, subBoostGain: 4.0, bassPunchGain: 4.0,
        midThrowGain: 8.0, trebleBoost: 16.0, loudnessMode: 'mid',
        echoEnabled: false, echoTime: 0.25, echoFeedback: 0.4, echoMix: 0.3,
        speed: 1.0, pitchSemitones: 0,
        reverbEnabled: false, reverbRoom: 'off', reverbMix: 0,
        spatial3D: 'off',
        eqGains: [-2, 0, 2, 4, 6, 8, 12, 14, 16, 14]
    }
];

class PresetsManager {
    constructor() {
        this.storageKey = 'logan_presets_capriccio_v5';
        this.customPresets = this.loadCustomPresets();
    }

    loadCustomPresets() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            return [];
        }
    }

    saveCustomPresets() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.customPresets));
        } catch (e) {}
    }

    getAllPresets() {
        return [...DEFAULT_PRESETS, ...this.customPresets];
    }

    getPresetsByCategory(categoryId) {
        return this.getAllPresets().filter(p => p.category === categoryId);
    }

    getPresetById(id) {
        return this.getAllPresets().find(p => p.id === id);
    }

    getCategories() {
        return EFFECT_CATEGORIES;
    }

    addCustomPreset(preset) {
        preset.category = 'custom';
        preset.id = 'custom_' + Date.now();
        this.customPresets.push(preset);
        this.saveCustomPresets();
        return preset;
    }

    deleteCustomPreset(id) {
        this.customPresets = this.customPresets.filter(p => p.id !== id);
        this.saveCustomPresets();
    }

    getEffectCount() {
        return this.getAllPresets().length;
    }
}

window.PresetsManager = PresetsManager;
window.DEFAULT_PRESETS = DEFAULT_PRESETS;
window.EFFECT_CATEGORIES = EFFECT_CATEGORIES;

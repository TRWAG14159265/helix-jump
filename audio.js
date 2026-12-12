/* Helix Jump 3D — Procedural Web Audio Synthesizer (Music & SFX separate toggles, iOS Safari safe) */

(() => {
  const KEY_MUSIC = 'helix_jump_music_v1';
  const KEY_SFX = 'helix_jump_sfx_v1';

  let ctx = null;
  let masterMusic = null;
  let masterSfx = null;
  let noiseBuf = null;
  let bgmTimer = null;
  let stepIndex = 0;
  let currentLevel = 1;
  let isPlayingGame = false;

  let musicOn = localStorage.getItem(KEY_MUSIC) !== '0';
  let sfxOn = localStorage.getItem(KEY_SFX) !== '0';

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();

      masterMusic = ctx.createGain();
      masterMusic.gain.value = musicOn ? 0.24 : 0;
      masterMusic.connect(ctx.destination);

      masterSfx = ctx.createGain();
      masterSfx.gain.value = sfxOn ? 0.55 : 0;
      masterSfx.connect(ctx.destination);

      // Shared white noise buffer for shatter / smash bursts
      const len = Math.floor(ctx.sampleRate * 0.45);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  // Silent 1-sample unlock for iOS Safari
  function unlock() {
    const c = ensureCtx();
    if (!c) return;
    try {
      const b = c.createBuffer(1, 1, 22050);
      const s = c.createBufferSource();
      s.buffer = b;
      s.connect(c.destination);
      s.start(0);
    } catch (_) {}
    if (musicOn && isPlayingGame && !bgmTimer) {
      startMusic();
    }
  }

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  // Upbeat glossy tropical/arcade groove
  const BASS_PATTERN = [45, 0, 45, 48, 50, 0, 48, 0, 41, 0, 41, 45, 43, 0, 47, 0];
  const ARP_PATTERN = [
    69, 72, 76, 72, 74, 72, 69, 64,
    65, 69, 72, 76, 67, 71, 74, 79
  ];

  function scheduleBgmStep() {
    if (!musicOn || !isPlayingGame || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime + 0.02;
    const idx = stepIndex % 16;

    // Soft marimba / pluck arpeggio
    const arpMidi = ARP_PATTERN[idx];
    if (arpMidi > 0) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(midiToFreq(arpMidi), now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.2, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(g);
      g.connect(masterMusic);
      osc.start(now);
      osc.stop(now + 0.24);
    }

    // Warm bouncy bass
    const bassMidi = BASS_PATTERN[idx];
    if (bassMidi > 0) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToFreq(bassMidi), now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.32, now + 0.018);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(g);
      g.connect(masterMusic);
      osc.start(now);
      osc.stop(now + 0.3);
    }

    // Light crisp offbeat shaker / hi-hat on odd steps
    if (idx % 2 === 1 && noiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 6500;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.045, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      src.connect(hp);
      hp.connect(g);
      g.connect(masterMusic);
      src.start(now);
      src.stop(now + 0.055);
    }

    stepIndex++;
  }

  function startMusic() {
    stopMusic();
    if (!musicOn || !isPlayingGame) return;
    ensureCtx();
    const bpm = Math.min(136, 114 + (currentLevel - 1) * 2);
    const stepMs = Math.round((60000 / bpm) / 2);
    bgmTimer = setInterval(scheduleBgmStep, stepMs);
  }

  function stopMusic() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  function setPlaying(playing, level) {
    isPlayingGame = playing;
    if (typeof level === 'number') currentLevel = level;
    if (playing && musicOn) {
      startMusic();
    } else {
      stopMusic();
    }
  }

  function toggleMusic() {
    musicOn = !musicOn;
    localStorage.setItem(KEY_MUSIC, musicOn ? '1' : '0');
    const c = ensureCtx();
    if (c && masterMusic) {
      masterMusic.gain.setTargetAtTime(musicOn ? 0.24 : 0, c.currentTime, 0.04);
    }
    if (musicOn && isPlayingGame) startMusic();
    else stopMusic();
    return musicOn;
  }

  function toggleSfx() {
    sfxOn = !sfxOn;
    localStorage.setItem(KEY_SFX, sfxOn ? '1' : '0');
    const c = ensureCtx();
    if (c && masterSfx) {
      masterSfx.gain.setTargetAtTime(sfxOn ? 0.55 : 0, c.currentTime, 0.04);
    }
    return sfxOn;
  }

  // ---- Sound Effects ----

  // Rubbery bouncy plop
  function playBounce() {
    if (!sfxOn) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.06);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.14);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.42, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(g);
    g.connect(masterSfx);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  // Ascending chime when passing floors in a streak
  const SCALE_OFFSETS = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  function playPass(combo) {
    if (!sfxOn) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    const step = Math.min(SCALE_OFFSETS.length - 1, Math.max(0, combo - 1));
    const midi = 64 + SCALE_OFFSETS[step];
    const freq = midiToFreq(midi);

    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = combo >= 3 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + 0.14);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.36, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(g);
    g.connect(masterSfx);
    osc.start(now);
    osc.stop(now + 0.26);

    // Extra fiery shimmer on activating Fireball (combo >= 3)
    if (combo >= 3) {
      const osc2 = c.createOscillator();
      const g2 = c.createGain();
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(freq * 1.5, now);
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2400, now);
      lp.frequency.exponentialRampToValueAtTime(700, now + 0.2);
      g2.gain.setValueAtTime(0.14, now);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc2.connect(lp);
      lp.connect(g2);
      g2.connect(masterSfx);
      osc2.start(now);
      osc2.stop(now + 0.24);
    }
  }

  // Heavy Fireball floor smash!
  function playSmash() {
    if (!sfxOn) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    // Sub-bass punch
    const sub = c.createOscillator();
    const sg = c.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(150, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.3);
    sg.gain.setValueAtTime(0.75, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    sub.connect(sg);
    sg.connect(masterSfx);
    sub.start(now);
    sub.stop(now + 0.36);

    // Crunchy glass/tile burst
    if (noiseBuf) {
      const src = c.createBufferSource();
      src.buffer = noiseBuf;
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1800, now);
      bp.frequency.exponentialRampToValueAtTime(420, now + 0.26);
      bp.Q.value = 1.2;
      const ng = c.createGain();
      ng.gain.setValueAtTime(0.55, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(masterSfx);
      src.start(now);
      src.stop(now + 0.3);
    }
  }

  // Ball hits danger zone
  function playDie() {
    if (!sfxOn) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.36);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1400, now);
    lp.frequency.exponentialRampToValueAtTime(220, now + 0.36);
    g.gain.setValueAtTime(0.36, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc.connect(lp);
    lp.connect(g);
    g.connect(masterSfx);
    osc.start(now);
    osc.stop(now + 0.4);

    if (noiseBuf) {
      const src = c.createBufferSource();
      src.buffer = noiseBuf;
      const hp = c.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 1100;
      const ng = c.createGain();
      ng.gain.setValueAtTime(0.28, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      src.connect(hp);
      hp.connect(ng);
      ng.connect(masterSfx);
      src.start(now);
      src.stop(now + 0.22);
    }
  }

  // Victory fanfare
  function playWin() {
    if (!sfxOn) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const notes = [60, 64, 67, 72, 76, 79];
    notes.forEach((m, i) => {
      const t = now + i * 0.065;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(midiToFreq(m), t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.3, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(g);
      g.connect(masterSfx);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  // Pause audio cleanly when app goes to background on iPhone
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) {
      ctx.suspend().catch(() => {});
    } else {
      ctx.resume().catch(() => {});
    }
  });

  window.HelixAudio = {
    unlock,
    setPlaying,
    toggleMusic,
    toggleSfx,
    isMusicOn: () => musicOn,
    isSfxOn: () => sfxOn,
    playBounce,
    playPass,
    playSmash,
    playDie,
    playWin
  };
})();

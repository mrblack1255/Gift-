window.BirthdayEffects = (() => {
  let audioCtx = null;
  let muted = false;

  function unlockAudio() {
    if (muted) return null;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      // Silent tick to unlock iOS/Android/Chrome audio immediately
      const buf = audioCtx.createBuffer(1, 1, 22050);
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.connect(audioCtx.destination);
      src.start(0);
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function setMuted(val) {
    muted = Boolean(val);
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function playChargeSound() {
    const ctx = unlockAudio();
    if (!ctx || muted) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 2.25);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + 2.25);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 1.85);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.35);

      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.4);
    } catch (_) {}
  }

  function playExplosionSound() {
    const ctx = unlockAudio();
    if (!ctx || muted) return;
    try {
      const now = ctx.currentTime;

      const bufferSize = Math.floor(ctx.sampleRate * 0.75);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.6);
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, now);
      filter.frequency.exponentialRampToValueAtTime(110, now + 0.7);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.55, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.74);

      noise.connect(filter).connect(noiseGain).connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.75);

      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(160, now);
      sub.frequency.exponentialRampToValueAtTime(32, now + 0.55);
      subGain.gain.setValueAtTime(0.6, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

      sub.connect(subGain).connect(ctx.destination);
      sub.start(now);
      sub.stop(now + 0.6);
    } catch (_) {}
  }

  function playOpenSound() {
    const ctx = unlockAudio();
    if (!ctx || muted) return;
    try {
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.001, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.2, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.38);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.4);
      });
    } catch (_) {}
  }

  function launchConfetti(count = 95) {
    const colors = ['#ffd700', '#ff4d6d', '#00f5d4', '#9b5de5', '#ffffff', '#fee440'];
    for (let i = 0; i < count; i++) {
      const conf = document.createElement('div');
      conf.className = 'confetti';
      conf.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      conf.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      document.body.appendChild(conf);

      const angle = Math.random() * Math.PI * 2;
      const distance = 130 + Math.random() * 290;
      const destX = Math.cos(angle) * distance;
      const destY = Math.sin(angle) * distance - 130;
      const rot = Math.random() * 720;

      conf.animate([
        { transform: 'translate(-50%, -50%) scale(0.5) rotate(0deg)', opacity: 1 },
        { transform: `translate(${destX}px, ${destY}px) scale(1) rotate(${rot}deg)`, opacity: 1, offset: 0.65 },
        { transform: `translate(${destX * 1.15}px, ${destY + 260}px) scale(0.8) rotate(${rot + 180}deg)`, opacity: 0 }
      ], {
        duration: 1400 + Math.random() * 1100,
        easing: 'cubic-bezier(0.16, 0.88, 0.32, 1)'
      }).onfinish = () => conf.remove();
    }
  }

  function spawnAmbientSparkles(total = 18) {
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('span');
      dot.style.cssText = `
        position: fixed;
        left: ${Math.random() * 100}vw;
        top: ${Math.random() * 100}vh;
        width: ${3 + Math.random() * 4}px;
        height: ${3 + Math.random() * 4}px;
        border-radius: 50%;
        background: rgba(255, 240, 170, ${0.25 + Math.random() * 0.55});
        pointer-events: none;
        z-index: 2;
      `;
      document.body.appendChild(dot);

      dot.animate([
        { transform: 'translateY(0px) scale(0.7)', opacity: 0.2 },
        { transform: `translateY(${-25 - Math.random() * 40}px) scale(1.2)`, opacity: 0.9 },
        { transform: 'translateY(0px) scale(0.7)', opacity: 0.2 }
      ], {
        duration: 3200 + Math.random() * 3500,
        iterations: Infinity,
        delay: Math.random() * 2000
      });
    }
  }

  return { unlockAudio, setMuted, isMuted, playChargeSound, playExplosionSound, playOpenSound, launchConfetti, spawnAmbientSparkles };
})();

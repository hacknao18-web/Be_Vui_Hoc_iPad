// Hệ thống Âm thanh Nhạc cụ (Web Audio API) & Giọng đọc Tiếng Việt tự nhiên cho iPadOS
const SoundFX = (() => {
  let ctx = null;
  let viVoice = null;
  let soundEnabled = true;

  const SCALE_NOTES = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25, 587.33, 659.25];

  function ensureAudio() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
  }

  function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    // Ưu tiên giọng Tiếng Việt gốc của Apple iPadOS (Linh)
    viVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith('vi') && v.name.includes('Linh'))
           || voices.find(v => v.lang && v.lang.toLowerCase().startsWith('vi'))
           || null;
  }

  if ('speechSynthesis' in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function playTone(freq, duration = 0.22, type = 'sine', volume = 0.25, delay = 0) {
    if (!soundEnabled) return;
    ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playPop() {
    playTone(520, 0.1, 'triangle', 0.22, 0);
    playTone(760, 0.12, 'sine', 0.18, 0.04);
  }

  function playNoteByIndex(idx) {
    const f = SCALE_NOTES[idx % SCALE_NOTES.length];
    playTone(f, 0.32, 'triangle', 0.3, 0);
    playTone(f * 2, 0.2, 'sine', 0.1, 0);
  }

  function playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => playTone(n, 0.28, 'triangle', 0.26, i * 0.09));
  }

  function playGentleRetry() {
    playTone(330, 0.18, 'sine', 0.2, 0);
    playTone(280, 0.22, 'sine', 0.18, 0.12);
  }

  function speakVi(text, rate = 0.86) {
    if (!soundEnabled || !('speechSynthesis' in window)) return;
    ensureAudio();
    loadVoices();
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'vi-VN';
      if (viVoice) utter.voice = viVoice;
      utter.rate = rate;
      utter.pitch = 1.1;
      window.speechSynthesis.speak(utter);
    } catch (e) {
      console.warn('Speech error:', e);
    }
  }

  function unlockOnFirstTouch() {
    ensureAudio();
    loadVoices();
  }

  return {
    playPop,
    playNoteByIndex,
    playWin,
    playGentleRetry,
    speakVi,
    unlockOnFirstTouch,
    setMuted: (m) => { soundEnabled = !m; if (m && 'speechSynthesis' in window) window.speechSynthesis.cancel(); },
    isMuted: () => !soundEnabled
  };
})();

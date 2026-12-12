/**
 * Audio & Speech Manager
 * - Plays bundled native Hindi (.mp3) and Malayalam (.wav) recordings from ./sounds/
 * - Web Audio API synthesized sound effects (no external audio files needed)
 * - Falls back to native Web Speech API only if an audio file fails to play
 */
(function () {
  let audioCtx = null;
  let muted = false;
  let cachedVoices = [];
  let currentAudio = null;

  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function loadVoices() {
    if (!('speechSynthesis' in window)) return [];
    cachedVoices = window.speechSynthesis.getVoices() || [];
    return cachedVoices;
  }

  if ('speechSynthesis' in window) {
    loadVoices();
    if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  function codeKey(char) {
    return Array.from(char)
      .map((c) => c.codePointAt(0).toString(16).padStart(4, '0'))
      .join('_');
  }

  function getNativeAudioPath(char, speechLang) {
    const key = codeKey(char);
    if (speechLang && speechLang.toLowerCase().startsWith('hi')) {
      return `sounds/hindi/${key}.mp3`;
    }
    if (speechLang && speechLang.toLowerCase().startsWith('ml')) {
      return `sounds/malayalam/${key}.wav`;
    }
    return null;
  }

  function stopCurrentSpeech() {
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch (_) {}
      currentAudio = null;
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
  }

  function playTone(freq, duration, type = 'sine', startTimeOffset = 0, volume = 0.16) {
    if (muted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime + startTimeOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playClick() {
    playTone(540, 0.07, 'triangle', 0, 0.1);
  }

  function playStage1Success() {
    if (muted) return;
    playTone(523.25, 0.14, 'triangle', 0, 0.15);
    playTone(659.25, 0.14, 'triangle', 0.1, 0.15);
    playTone(783.99, 0.24, 'triangle', 0.2, 0.16);
  }

  function playStarFanfare() {
    if (muted) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      playTone(n, idx === notes.length - 1 ? 0.45 : 0.15, 'triangle', idx * 0.09, 0.18);
    });
    playTone(1318.5, 0.35, 'sine', 0.32, 0.09);
  }

  function playCategoryComplete() {
    if (muted) return;
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      playTone(n, idx === notes.length - 1 ? 0.55 : 0.14, 'triangle', idx * 0.09, 0.18);
    });
  }

  function playTryAgain() {
    if (muted) return;
    playTone(330, 0.14, 'sine', 0, 0.12);
    playTone(262, 0.2, 'sine', 0.12, 0.12);
  }

  function findVoiceForLang(langTag) {
    const voices = cachedVoices.length ? cachedVoices : loadVoices();
    if (!voices.length || !langTag) return null;

    const prefix = langTag.split('-')[0].toLowerCase();
    let match = voices.find((v) => v.lang && v.lang.toLowerCase() === langTag.toLowerCase());
    if (match) return match;

    match = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(prefix + '-'));
    if (match) return match;

    match = voices.find((v) => v.lang && v.lang.toLowerCase() === prefix);
    return match || null;
  }

  function speakViaNativeTTS(letterObj, speechLang) {
    if (!('speechSynthesis' in window)) return false;
    const nativeVoice = findVoiceForLang(speechLang);
    if (!nativeVoice) return false;

    const utterance = new SpeechSynthesisUtterance(letterObj.char);
    utterance.voice = nativeVoice;
    utterance.lang = nativeVoice.lang;
    utterance.rate = 0.82;
    utterance.pitch = 1.05;
    utterance.volume = 1.0;

    try {
      window.speechSynthesis.speak(utterance);
      return true;
    } catch (_) {
      return false;
    }
  }

  /**
   * Plays the bundled native audio recording for the letter.
   * Returns { supported, usedFallback, audioPath }.
   */
  function speakLetter(letterObj, speechLang, onError) {
    if (muted || !letterObj) {
      return { supported: false, usedFallback: false, audioPath: null };
    }

    stopCurrentSpeech();

    const audioPath = getNativeAudioPath(letterObj.char, speechLang);
    if (audioPath) {
      const audio = new Audio(audioPath);
      audio.volume = 1.0;
      currentAudio = audio;

      audio.addEventListener('error', () => {
        if (currentAudio === audio) {
          const spoke = speakViaNativeTTS(letterObj, speechLang);
          if (!spoke && typeof onError === 'function') {
            onError(`Could not load audio file (${audioPath}). Open index.html directly or ensure the local server is running.`);
          }
        }
      });

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err) => {
          if (err && err.name === 'NotAllowedError') {
            if (typeof onError === 'function') {
              onError('Tap "🔊 Hear" to play the letter sound.');
            }
            return;
          }
          const spoke = speakViaNativeTTS(letterObj, speechLang);
          if (!spoke && typeof onError === 'function') {
            onError(`Audio playback failed (${err ? err.message : 'unknown error'}).`);
          }
        });
      }

      return {
        supported: true,
        usedFallback: false,
        audioPath
      };
    }

    const spoke = speakViaNativeTTS(letterObj, speechLang);
    return {
      supported: spoke,
      usedFallback: !spoke,
      audioPath: null
    };
  }

  function hasNativeVoice(speechLang) {
    return Boolean(speechLang && (speechLang.startsWith('hi') || speechLang.startsWith('ml'))) ||
      Boolean(findVoiceForLang(speechLang));
  }

  function setMuted(val) {
    muted = Boolean(val);
    if (muted) {
      stopCurrentSpeech();
    }
  }

  function isMuted() {
    return muted;
  }

  window.AudioFX = {
    playClick,
    playStage1Success,
    playStarFanfare,
    playCategoryComplete,
    playTryAgain,
    speakLetter,
    hasNativeVoice,
    setMuted,
    isMuted
  };
})();

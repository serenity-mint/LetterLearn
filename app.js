/**
 * LetterLearn Application Controller
 * Manages screens, progress persistence, 2-stage tracing flow,
 * star counter & vertical star tower animations, and audio playback.
 */
(function () {
  const STORAGE_KEY = 'letterlearn_progress_v1';

  const DEFAULT_STATE = {
    totalStars: 0,
    completed: {}, // { [categoryId]: number[] }
    lastIndex: {}  // { [categoryId]: number }
  };

  let progress = loadProgress();
  let currentLang = null;
  let currentCategory = null;
  let currentLetterIdx = 0;
  let currentStage = 'guided'; // 'guided' | 'memory'
  let isTransitioning = false;
  let peekTimeout = null;
  let feedbackTimeout = null;

  // DOM Elements
  const screenLang = document.getElementById('screen-language');
  const screenCat = document.getElementById('screen-category');
  const screenPractice = document.getElementById('screen-practice');

  const btnHome = document.getElementById('btn-home');
  const btnCategories = document.getElementById('btn-categories');
  const brandTitle = document.getElementById('brand-title');
  const hudBreadcrumb = document.getElementById('hud-breadcrumb');
  const btnSoundToggle = document.getElementById('btn-sound-toggle');
  const soundIcon = document.getElementById('sound-icon');
  const topStarCounter = document.getElementById('top-star-counter');
  const totalStarsValue = document.getElementById('total-stars-value');
  const starGainBadge = document.getElementById('star-gain-badge');

  const languageGrid = document.getElementById('language-grid');
  const categoryLangPill = document.getElementById('category-lang-pill');
  const categoryGrid = document.getElementById('category-grid');

  const stagePill1 = document.getElementById('stage-pill-1');
  const stagePill2 = document.getElementById('stage-pill-2');
  const stageBanner = document.getElementById('stage-banner');
  const letterPreviewChip = document.getElementById('letter-preview-chip');
  const currentLetterMini = document.getElementById('current-letter-mini');
  const letterSoundText = document.getElementById('letter-sound-text');
  const letterPhoneticText = document.getElementById('letter-phonetic-text');
  const letterExampleText = document.getElementById('letter-example-text');
  const btnHearSound = document.getElementById('btn-hear-sound');
  const voiceNotice = document.getElementById('voice-notice');

  const canvasStage = document.getElementById('canvas-stage');
  const guideCanvas = document.getElementById('guide-canvas');
  const drawCanvas = document.getElementById('draw-canvas');
  const feedbackToast = document.getElementById('feedback-toast');
  const stageOverlay = document.getElementById('stage-overlay');
  const overlayEmoji = document.getElementById('overlay-emoji');
  const overlayTitle = document.getElementById('overlay-title');
  const overlaySubtitle = document.getElementById('overlay-subtitle');

  const btnPeek = document.getElementById('btn-peek');
  const btnUndo = document.getElementById('btn-undo');
  const btnClear = document.getElementById('btn-clear');
  const btnCheck = document.getElementById('btn-check');

  const starTowerTrack = document.getElementById('star-tower-track');
  const towerProgressText = document.getElementById('tower-progress-text');
  const towerTrophy = document.getElementById('tower-trophy');
  const letterJourneyGrid = document.getElementById('letter-journey-grid');
  const btnRestartCat = document.getElementById('btn-restart-cat');

  const flyingStarLayer = document.getElementById('flying-star-layer');
  const completeModal = document.getElementById('complete-modal');
  const completeTitle = document.getElementById('complete-title');
  const completeDesc = document.getElementById('complete-desc');
  const btnModalReplay = document.getElementById('btn-modal-replay');
  const btnModalCategories = document.getElementById('btn-modal-categories');

  const traceMeter = document.getElementById('trace-meter');
  const meterCoverageFill = document.getElementById('meter-coverage-fill');
  const meterCoveragePct = document.getElementById('meter-coverage-pct');
  const meterAccuracyPct = document.getElementById('meter-accuracy-pct');

  const tracer = new window.LetterTracer(guideCanvas, drawCanvas, {
    onLiveProgress: updateLiveTraceMeter
  });

  function updateLiveTraceMeter(info) {
    if (currentStage !== 'guided') return;
    if (!info || !info.hasInk || info.coverage === null) {
      meterCoverageFill.style.width = '0%';
      meterCoveragePct.textContent = '0%';
      meterAccuracyPct.textContent = '--';
      meterAccuracyPct.className = 'accuracy-badge';
      return;
    }
    const covPct = Math.round(info.coverage * 100);
    const accPct = Math.round(info.precision * 100);
    meterCoverageFill.style.width = `${covPct}%`;
    meterCoveragePct.textContent = `${covPct}%`;
    meterAccuracyPct.textContent = `${accPct}%`;
    meterAccuracyPct.className =
      'accuracy-badge ' + (accPct >= 75 ? 'good' : accPct >= 55 ? 'warn' : 'bad');
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        totalStars: Number(parsed.totalStars) || 0,
        completed: parsed.completed && typeof parsed.completed === 'object' ? parsed.completed : {},
        lastIndex: parsed.lastIndex && typeof parsed.lastIndex === 'object' ? parsed.lastIndex : {}
      };
    } catch (_) {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (_) {}
  }

  function getCompletedSet(catId) {
    return new Set(progress.completed[catId] || []);
  }

  function markCompleted(catId, idx) {
    const arr = progress.completed[catId] || [];
    if (!arr.includes(idx)) {
      arr.push(idx);
      progress.completed[catId] = arr;
    }
  }

  function getLanguageStarCount(langObj) {
    let sum = 0;
    for (const cat of langObj.categories) {
      sum += getCompletedSet(cat.id).size;
    }
    return sum;
  }

  function getLanguageTotalLetters(langObj) {
    return langObj.categories.reduce((acc, c) => acc + c.letters.length, 0);
  }

  function updateTopStarCounter(animateGain = false) {
    totalStarsValue.textContent = String(progress.totalStars);
    if (animateGain) {
      topStarCounter.classList.remove('pop');
      starGainBadge.classList.remove('show');
      void topStarCounter.offsetWidth;
      topStarCounter.classList.add('pop');
      starGainBadge.classList.add('show');
    }
  }

  function showScreen(name) {
    [screenLang, screenCat, screenPractice].forEach((s) => s.classList.remove('active'));
    completeModal.classList.add('hidden');

    if (name === 'language') {
      screenLang.classList.add('active');
      btnHome.classList.add('hidden');
      btnCategories.classList.add('hidden');
      brandTitle.classList.remove('hidden');
      hudBreadcrumb.classList.add('hidden');
      renderLanguageScreen();
    } else if (name === 'category') {
      screenCat.classList.add('active');
      btnHome.classList.remove('hidden');
      btnCategories.classList.add('hidden');
      brandTitle.classList.add('hidden');
      hudBreadcrumb.classList.remove('hidden');
      hudBreadcrumb.textContent = `${currentLang.nativeName} (${currentLang.name})`;
      renderCategoryScreen();
    } else if (name === 'practice') {
      screenPractice.classList.add('active');
      btnHome.classList.remove('hidden');
      btnCategories.classList.remove('hidden');
      brandTitle.classList.add('hidden');
      hudBreadcrumb.classList.remove('hidden');
      hudBreadcrumb.textContent = `${currentLang.name} • ${currentCategory.title}`;
    }
  }

  function renderLanguageScreen() {
    languageGrid.innerHTML = '';
    const langs = Object.values(window.LETTER_DATA);

    langs.forEach((lang) => {
      const earned = getLanguageStarCount(lang);
      const total = getLanguageTotalLetters(lang);
      const sampleChar = lang.categories[0].letters[0].char;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'lang-card';
      card.innerHTML = `
        <div class="lang-banner" style="background:${lang.gradient}; font-family:${lang.fontFamily.replace(/"/g, '&quot;')}">
          ${sampleChar}
        </div>
        <h2>${lang.name}</h2>
        <div class="lang-native" style="font-family:${lang.fontFamily.replace(/"/g, '&quot;')}">${lang.nativeName}</div>
        <div class="lang-tagline">${lang.englishTagline}</div>
        <div class="lang-stats">⭐ ${earned} / ${total} Mastered</div>
        <span class="lang-cta">Practice ${lang.name} ➜</span>
      `;
      card.addEventListener('click', () => {
        window.AudioFX.playClick();
        currentLang = lang;
        showScreen('category');
      });
      languageGrid.appendChild(card);
    });
  }

  function renderCategoryScreen() {
    categoryLangPill.textContent = `${currentLang.nativeName} • ${currentLang.name}`;
    categoryGrid.innerHTML = '';

    currentLang.categories.forEach((cat) => {
      const completedSet = getCompletedSet(cat.id);
      const total = cat.letters.length;
      const doneCount = completedSet.size;
      const pct = Math.round((doneCount / total) * 100);

      // Find first uncompleted letter to continue from
      let nextIdx = 0;
      for (let i = 0; i < total; i++) {
        if (!completedSet.has(i)) {
          nextIdx = i;
          break;
        }
      }
      const hasProgress = doneCount > 0;
      const allDone = doneCount === total;

      const miniLettersHtml = cat.letters
        .map((l, idx) => {
          const isDone = completedSet.has(idx);
          return `<span class="cat-mini-letter ${isDone ? 'done' : ''}" style="font-family:${currentLang.fontFamily.replace(/"/g, '&quot;')}">${l.char}</span>`;
        })
        .join('');

      const card = document.createElement('div');
      card.className = 'cat-card';
      card.innerHTML = `
        <div>
          <div class="cat-top">
            <div class="cat-badge" style="background:${cat.color}; font-family:${currentLang.fontFamily.replace(/"/g, '&quot;')}">
              ${cat.letters[0].char}
            </div>
            <div>
              <h3 class="cat-title">${cat.title}</h3>
              <div class="cat-sub">${cat.subtitle} • ${cat.description}</div>
            </div>
          </div>
          <div class="cat-preview-letters">${miniLettersHtml}</div>
        </div>
        <div>
          <div class="cat-progress-bar">
            <div class="cat-progress-fill" style="width:${pct}%"></div>
          </div>
          <div class="cat-progress-label">
            <span>⭐ ${doneCount} / ${total} Stars</span>
            <span>${pct}%</span>
          </div>
          <div class="cat-actions">
            <button type="button" class="cat-btn-primary">
              ${allDone ? 'Practice Again' : hasProgress ? `Continue (${cat.letters[nextIdx].char})` : 'Start First Letter'}
            </button>
            ${hasProgress ? '<button type="button" class="cat-btn-secondary" title="Start from first letter">↺ From 1st</button>' : ''}
          </div>
        </div>
      `;

      const primaryBtn = card.querySelector('.cat-btn-primary');
      primaryBtn.addEventListener('click', () => {
        window.AudioFX.playClick();
        startCategory(cat, allDone ? 0 : nextIdx);
      });

      const restartBtn = card.querySelector('.cat-btn-secondary');
      if (restartBtn) {
        restartBtn.addEventListener('click', () => {
          window.AudioFX.playClick();
          startCategory(cat, 0);
        });
      }

      categoryGrid.appendChild(card);
    });
  }

  function startCategory(category, startIdx = 0) {
    currentCategory = category;
    currentLetterIdx = Math.max(0, Math.min(startIdx, category.letters.length - 1));
    showScreen('practice');
    loadLetter(currentLetterIdx);
  }

  function loadLetter(idx, autoSpeak = true) {
    clearTimeout(peekTimeout);
    clearTimeout(feedbackTimeout);
    isTransitioning = false;

    currentLetterIdx = idx;
    currentStage = 'guided';
    progress.lastIndex[currentCategory.id] = idx;
    saveProgress();

    const letter = currentCategory.letters[idx];

    stageOverlay.classList.add('hidden');
    feedbackToast.classList.add('hidden');

    // Update meta bar
    currentLetterMini.textContent = letter.char;
    currentLetterMini.style.fontFamily = currentLang.fontFamily;
    letterPreviewChip.classList.remove('masked');

    letterSoundText.textContent = `"${letter.sound}"`;
    letterPhoneticText.textContent = `(${letter.phonetic})`;
    letterExampleText.textContent = `${letter.emoji} ${letter.example}`;

    updateStageUI();
    tracer.setLetter(letter.char, currentLang.fontFamily, true);

    renderStarTower();
    renderLetterJourney();

    if (autoSpeak) {
      playCurrentLetterSound();
    }
  }

  function playCurrentLetterSound() {
    if (!currentCategory || !currentLang) return;
    const letter = currentCategory.letters[currentLetterIdx];
    voiceNotice.classList.add('hidden');
    const info = window.AudioFX.speakLetter(letter, currentLang.speechLang, (errMsg) => {
      if (!window.AudioFX.isMuted()) {
        voiceNotice.classList.remove('hidden');
        voiceNotice.textContent = errMsg;
      }
    });
    if (info.usedFallback && !window.AudioFX.isMuted()) {
      voiceNotice.classList.remove('hidden');
      voiceNotice.textContent =
        `Playing phonetic sound ("${letter.sound}"). Open in Microsoft Edge for built-in ${currentLang.name} voice.`;
    }
  }

  function updateStageUI() {
    if (currentStage === 'guided') {
      stagePill1.classList.add('active');
      stagePill1.classList.remove('completed');
      stagePill2.classList.remove('active', 'completed');

      stageBanner.textContent = 'Step 1: Trace along the dashed letter!';
      stageBanner.className = 'stage-banner stage-1';

      letterPreviewChip.classList.remove('masked');
      btnPeek.classList.add('hidden');
      traceMeter.classList.remove('hidden');
      updateLiveTraceMeter({ hasInk: false });
      btnCheck.textContent = '✓ Check Trace!';
    } else {
      stagePill1.classList.remove('active');
      stagePill1.classList.add('completed');
      stagePill2.classList.add('active');

      stageBanner.textContent = 'Step 2: Letter hidden — write it from memory!';
      stageBanner.className = 'stage-banner stage-2';

      letterPreviewChip.classList.add('masked');
      btnPeek.classList.remove('hidden');
      traceMeter.classList.add('hidden');
      btnCheck.textContent = '⭐ Check & Earn Star!';
    }
  }

  function renderStarTower(newlyEarnedIndex = -1) {
    const letters = currentCategory.letters;
    const completedSet = getCompletedSet(currentCategory.id);
    const total = letters.length;
    const earnedCount = completedSet.size;

    towerProgressText.textContent = `${earnedCount} / ${total}`;
    towerTrophy.classList.toggle('lit', earnedCount === total);

    starTowerTrack.innerHTML = '';
    letters.forEach((letter, idx) => {
      const earned = completedSet.has(idx);
      const slot = document.createElement('div');
      slot.className = 'tower-slot' + (earned ? ' earned' : '');
      if (idx === newlyEarnedIndex) {
        slot.classList.add('newly-added');
      }
      slot.innerHTML = `
        <span style="font-family:${currentLang.fontFamily.replace(/"/g, '&quot;')}">${letter.char}</span>
        <span>${earned ? '⭐' : '○'}</span>
      `;
      starTowerTrack.appendChild(slot);
    });

    // Keep newest earned star visible in scroll
    const earnedSlots = starTowerTrack.querySelectorAll('.tower-slot.earned');
    if (earnedSlots.length) {
      earnedSlots[earnedSlots.length - 1].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  function renderLetterJourney() {
    const letters = currentCategory.letters;
    const completedSet = getCompletedSet(currentCategory.id);

    // Highest unlocked index = max completed + 1 (or currentLetterIdx)
    let highestCompleted = -1;
    completedSet.forEach((i) => {
      if (i > highestCompleted) highestCompleted = i;
    });
    const maxUnlocked = Math.max(highestCompleted + 1, currentLetterIdx);

    letterJourneyGrid.innerHTML = '';
    letters.forEach((letter, idx) => {
      const isDone = completedSet.has(idx);
      const isCurrent = idx === currentLetterIdx;
      const isLocked = idx > maxUnlocked && !isDone;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'journey-tile';
      if (isDone) btn.classList.add('completed');
      if (isCurrent) btn.classList.add('current');
      if (isLocked) btn.classList.add('locked');

      btn.style.fontFamily = currentLang.fontFamily;
      btn.textContent = letter.char;
      btn.title = isDone
        ? `Restart from "${letter.char}" (${letter.sound})`
        : isCurrent
        ? `Current: ${letter.char}`
        : isLocked
        ? 'Complete earlier letters first'
        : `Go to ${letter.char}`;

      if (!isLocked) {
        btn.addEventListener('click', () => {
          if (isTransitioning) return;
          window.AudioFX.playClick();
          loadLetter(idx, true);
          showFeedback(
            isDone ? `Restarting from "${letter.char}"!` : `Let's practice "${letter.char}"!`,
            'success'
          );
        });
      }

      letterJourneyGrid.appendChild(btn);
    });
  }

  function showFeedback(message, type = 'info') {
    clearTimeout(feedbackTimeout);
    feedbackToast.textContent = message;
    feedbackToast.className = `feedback-toast ${type}`;
    feedbackTimeout = setTimeout(() => {
      feedbackToast.classList.add('hidden');
    }, 2600);
  }

  function spawnConfettiAndFlyingStar() {
    const canvasRect = canvasStage.getBoundingClientRect();
    const targetRect = topStarCounter.getBoundingClientRect();

    const startX = canvasRect.left + canvasRect.width / 2;
    const startY = canvasRect.top + canvasRect.height / 2;

    // Confetti burst
    const colors = ['#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#8b5cf6'];
    for (let i = 0; i < 20; i++) {
      const dot = document.createElement('div');
      dot.className = 'confetti-dot';
      const angle = (Math.PI * 2 * i) / 20 + Math.random() * 0.2;
      const dist = 70 + Math.random() * 110;
      dot.style.left = `${startX}px`;
      dot.style.top = `${startY}px`;
      dot.style.background = colors[i % colors.length];
      dot.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
      dot.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
      flyingStarLayer.appendChild(dot);
      setTimeout(() => dot.remove(), 950);
    }

    // Flying star from canvas to top star counter
    const star = document.createElement('div');
    star.className = 'flying-star';
    star.textContent = '⭐';
    star.style.left = `${startX - 20}px`;
    star.style.top = `${startY - 20}px`;
    flyingStarLayer.appendChild(star);

    const dx = targetRect.left + targetRect.width / 2 - startX;
    const dy = targetRect.top + targetRect.height / 2 - startY;

    requestAnimationFrame(() => {
      star.style.transform = `translate(${dx}px, ${dy}px) scale(0.55) rotate(360deg)`;
      star.style.opacity = '0.25';
    });

    setTimeout(() => star.remove(), 800);
  }

  function handleCheck() {
    if (isTransitioning) return;

    const result = tracer.evaluate(currentStage);

    if (!result.passed) {
      window.AudioFX.playTryAgain();
      canvasStage.classList.remove('shake');
      void canvasStage.offsetWidth;
      canvasStage.classList.add('shake');
      showFeedback(result.message, 'error');
      return;
    }

    if (currentStage === 'guided') {
      // Stage 1 Passed -> Transition to Hidden Memory Stage!
      isTransitioning = true;
      window.AudioFX.playStage1Success();
      feedbackToast.classList.add('hidden');

      overlayEmoji.textContent = '👏';
      overlayTitle.textContent = 'Awesome Trace!';
      overlaySubtitle.textContent = 'Now the letter will hide — write it from memory!';
      stageOverlay.classList.remove('hidden');

      setTimeout(() => {
        stageOverlay.classList.add('hidden');
        currentStage = 'memory';
        updateStageUI();
        tracer.clearDrawing(false);
        tracer.setShowGuide(false);
        isTransitioning = false;
      }, 1350);
    } else {
      // Stage 2 Passed -> Award Star, Animate Star Counter & Vertical Stack, Move Next!
      isTransitioning = true;
      feedbackToast.classList.add('hidden');

      const letter = currentCategory.letters[currentLetterIdx];
      markCompleted(currentCategory.id, currentLetterIdx);
      progress.totalStars += 1;
      saveProgress();

      window.AudioFX.playStarFanfare();
      spawnConfettiAndFlyingStar();
      updateTopStarCounter(true);
      renderStarTower(currentLetterIdx);
      renderLetterJourney();

      overlayEmoji.textContent = '⭐';
      overlayTitle.textContent = `Star Earned!`;
      overlaySubtitle.textContent = `You wrote "${letter.char}" (${letter.sound}) from memory!`;
      stageOverlay.classList.remove('hidden');

      setTimeout(() => {
        const nextIdx = currentLetterIdx + 1;
        if (nextIdx < currentCategory.letters.length) {
          loadLetter(nextIdx, true);
        } else {
          stageOverlay.classList.add('hidden');
          isTransitioning = false;
          window.AudioFX.playCategoryComplete();
          completeTitle.textContent = `${currentCategory.title} Complete!`;
          completeDesc.textContent = `You earned all ${currentCategory.letters.length} stars in this category!`;
          completeModal.classList.remove('hidden');
        }
      }, 1650);
    }
  }

  // Event Listeners
  btnHome.addEventListener('click', () => {
    window.AudioFX.playClick();
    showScreen('language');
  });

  btnCategories.addEventListener('click', () => {
    window.AudioFX.playClick();
    showScreen('category');
  });

  btnSoundToggle.addEventListener('click', () => {
    const nextMuted = !window.AudioFX.isMuted();
    window.AudioFX.setMuted(nextMuted);
    soundIcon.textContent = nextMuted ? '🔇' : '🔊';
  });

  btnHearSound.addEventListener('click', () => {
    playCurrentLetterSound();
  });

  btnUndo.addEventListener('click', () => {
    if (isTransitioning) return;
    window.AudioFX.playClick();
    tracer.undo();
  });

  btnClear.addEventListener('click', () => {
    if (isTransitioning) return;
    window.AudioFX.playClick();
    tracer.clearDrawing();
  });

  btnPeek.addEventListener('click', () => {
    if (isTransitioning || currentStage !== 'memory') return;
    window.AudioFX.playClick();
    clearTimeout(peekTimeout);
    tracer.setShowGuide(true);
    peekTimeout = setTimeout(() => {
      if (currentStage === 'memory') {
        tracer.setShowGuide(false);
      }
    }, 1100);
  });

  btnCheck.addEventListener('click', handleCheck);

  btnRestartCat.addEventListener('click', () => {
    if (isTransitioning) return;
    window.AudioFX.playClick();
    loadLetter(0, true);
    showFeedback('Restarted from the first letter!', 'success');
  });

  btnModalReplay.addEventListener('click', () => {
    window.AudioFX.playClick();
    completeModal.classList.add('hidden');
    loadLetter(0, true);
  });

  btnModalCategories.addEventListener('click', () => {
    window.AudioFX.playClick();
    completeModal.classList.add('hidden');
    showScreen('category');
  });

  // Color Swatches
  document.querySelectorAll('.swatch').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.AudioFX.playClick();
      document.querySelectorAll('.swatch').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      tracer.setBrush(btn.dataset.color);
    });
  });

  // Init
  updateTopStarCounter(false);
  showScreen('language');
})();

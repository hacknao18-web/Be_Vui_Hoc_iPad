// Logic điều khiển chính cho ứng dụng "Bé Vui Học" trên iPad
(() => {
  const PRAISES = [
    'Hoan hô! Bé giỏi quá!',
    'Đúng rồi! Tuyệt vời lắm!',
    'Giỏi lắm con ơi!',
    'Xuất sắc! Tặng bé một ngôi sao vàng nhé!'
  ];

  // State lưu trữ bền vững trên iPad
  let stars = parseInt(localStorage.getItem('bvh_stars') || '0', 10);
  let currentScreen = 'home';

  // ABC state
  let abcMode = 'flash'; // 'flash' | 'quiz'
  let abcIdx = 0;
  let glennTimer = null;
  let abcQuizTarget = null;
  let abcQuizLocked = false;

  // Math state
  let mathMode = 'count'; // 'count' | 'game'
  let countIdx = 0;
  let countedSoFar = 0;
  let mathQuizLocked = false;
  let currentMathSpeak = '';

  // Tracing state
  let traceIdx = 0;
  let strokeIdx = 0;
  let wpIdx = 0;
  let isDrawing = false;
  let traceCompleted = false;
  let sparkles = [];
  let beeAnimTick = 0;

  // Parental gate & Eye-care timer
  let gateAnswer = 12;
  let eyeTimerMinutes = 0;
  let eyeRemainingSec = 0;
  let eyeInterval = null;

  // Confetti
  const confettiCanvas = document.getElementById('confettiCanvas');
  const cCtx = confettiCanvas.getContext('2d');
  let confettiPieces = [];

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', () => {
    resizeConfetti();
    if (currentScreen === 'trace') setupTraceCanvas();
  });
  resizeConfetti();

  function fireConfetti() {
    const colors = ['#FF6B6B', '#FFD23F', '#38C976', '#3CA9FF', '#9B6BFF', '#FF7A3D'];
    for (let i = 0; i < 65; i++) {
      confettiPieces.push({
        x: window.innerWidth * 0.5 + (Math.random() - 0.5) * 180,
        y: window.innerHeight * 0.45,
        vx: (Math.random() - 0.5) * 15,
        vy: -Math.random() * 14 - 4,
        size: Math.random() * 11 + 7,
        color: colors[i % colors.length],
        rot: Math.random() * 6.28,
        vrot: (Math.random() - 0.5) * 0.25,
        life: 95
      });
    }
  }

  function loopEffects() {
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    for (let i = confettiPieces.length - 1; i >= 0; i--) {
      const p = confettiPieces[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.36;
      p.rot += p.vrot;
      p.life--;
      cCtx.save();
      cCtx.translate(p.x, p.y);
      cCtx.rotate(p.rot);
      cCtx.fillStyle = p.color;
      cCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
      cCtx.restore();
      if (p.life <= 0) confettiPieces.splice(i, 1);
    }

    if (currentScreen === 'trace') {
      beeAnimTick += 0.08;
      renderTraceCanvas();
    }
    requestAnimationFrame(loopEffects);
  }
  requestAnimationFrame(loopEffects);

  function addStar(amount = 1) {
    stars += amount;
    localStorage.setItem('bvh_stars', String(stars));
    document.getElementById('starCount').textContent = stars;
    const badge = document.getElementById('starBadge');
    badge.classList.remove('bounce-anim');
    void badge.offsetWidth;
    badge.classList.add('bounce-anim');
  }

  function randomPraise() {
    return PRAISES[Math.floor(Math.random() * PRAISES.length)];
  }

  // Chuyển màn hình
  function showScreen(name) {
    SoundFX.unlockOnFirstTouch();
    SoundFX.playPop();
    stopGlennAuto();
    currentScreen = name;

    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
    document.getElementById('screen-' + name).classList.add('active');
    document.getElementById('btnHome').style.visibility = (name === 'home') ? 'hidden' : 'visible';

    if (name === 'home') {
      SoundFX.speakVi('Bé muốn chơi trò nào nhỉ?');
    } else if (name === 'abc') {
      renderAbc();
    } else if (name === 'trace') {
      renderTraceSidebar();
      setTimeout(() => {
        setupTraceCanvas();
        startTraceItem(traceIdx);
      }, 50);
    } else if (name === 'math') {
      renderMath();
    } else if (name === 'stickers') {
      renderStickers();
      SoundFX.speakVi('Vườn thú cưng của bé! Chạm vào bạn thú để nghe chào nhé!');
    }
  }

  // ==================== 1. PHÂN KHU CHỮ CÁI ====================
  function stopGlennAuto() {
    if (glennTimer) {
      clearInterval(glennTimer);
      glennTimer = null;
      const btn = document.getElementById('btnGlenn');
      if (btn) btn.innerHTML = '⚡ Tráo thẻ tự động';
    }
  }

  function toggleGlennAuto() {
    if (glennTimer) {
      stopGlennAuto();
      return;
    }
    document.getElementById('btnGlenn').innerHTML = '⏸️ Dừng tráo thẻ';
    speakCurrentAbc();
    glennTimer = setInterval(() => {
      abcIdx = (abcIdx + 1) % VIETNAMESE_ALPHABET.length;
      renderAbcFlash(true);
    }, 2200);
  }

  function setAbcMode(mode) {
    stopGlennAuto();
    abcMode = mode;
    document.getElementById('tabAbcFlash').classList.toggle('selected', mode === 'flash');
    document.getElementById('tabAbcQuiz').classList.toggle('selected', mode === 'quiz');
    renderAbc();
  }

  function renderAbc() {
    document.getElementById('abcFlashStage').style.display = (abcMode === 'flash') ? 'flex' : 'none';
    document.getElementById('abcQuizStage').style.display = (abcMode === 'quiz') ? 'flex' : 'none';
    if (abcMode === 'flash') {
      renderAbcFlash(true);
    } else {
      nextAbcQuiz();
    }
  }

  function speakCurrentAbc() {
    const item = VIETNAMESE_ALPHABET[abcIdx];
    const letterEl = document.getElementById('abcBigLetter');
    const cardEl = document.getElementById('abcWordCard');
    letterEl.classList.remove('bounce-anim');
    cardEl.classList.remove('bounce-anim');
    void letterEl.offsetWidth;
    letterEl.classList.add('bounce-anim');
    cardEl.classList.add('bounce-anim');
    SoundFX.playNoteByIndex(abcIdx);
    SoundFX.speakVi(item.speak);
  }

  function renderAbcFlash(speakNow = false) {
    const item = VIETNAMESE_ALPHABET[abcIdx];
    const letterEl = document.getElementById('abcBigLetter');
    letterEl.textContent = `${item.letter} ${item.lower}`;
    letterEl.style.color = item.color;
    document.getElementById('abcEmoji').textContent = item.emoji;
    document.getElementById('abcWord').textContent = item.word;
    document.getElementById('abcProgress').textContent = `${abcIdx + 1} / ${VIETNAMESE_ALPHABET.length}`;
    if (speakNow) speakCurrentAbc();
  }

  function nextAbcQuiz() {
    abcQuizLocked = false;
    const pool = [...VIETNAMESE_ALPHABET];
    abcQuizTarget = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    // Chỉ lấy thêm 2 thẻ nhiễu để vừa sức bé 2 tuổi (tổng 3 lựa chọn to rõ)
    const choices = [abcQuizTarget];
    while (choices.length < 3) {
      const pick = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      choices.push(pick);
    }
    choices.sort(() => Math.random() - 0.5);

    const promptText = `Bé ơi, tìm giúp ba mẹ chữ ${abcQuizTarget.letter} — ${abcQuizTarget.word} nào!`;
    document.getElementById('abcQuizText').textContent = `Tìm chữ "${abcQuizTarget.letter}" (${abcQuizTarget.word}) nhé!`;
    SoundFX.speakVi(promptText);

    const grid = document.getElementById('abcQuizGrid');
    grid.innerHTML = '';
    choices.forEach(ch => {
      const btn = document.createElement('div');
      btn.className = 'quiz-choice';
      btn.innerHTML = `
        <div style="font-size:84px;font-weight:900;color:${ch.color};line-height:1;">${ch.letter}</div>
        <div style="font-size:48px;margin-top:8px;">${ch.emoji}</div>
      `;
      btn.addEventListener('pointerdown', () => {
        if (abcQuizLocked) return;
        if (ch.letter === abcQuizTarget.letter) {
          abcQuizLocked = true;
          btn.classList.add('correct', 'bounce-anim');
          SoundFX.playWin();
          fireConfetti();
          addStar(1);
          SoundFX.speakVi(`${randomPraise()} ${ch.speak}`);
          setTimeout(nextAbcQuiz, 2100);
        } else {
          btn.classList.add('shake-anim');
          SoundFX.playGentleRetry();
          SoundFX.speakVi(`Đây là chữ ${ch.letter}. Mình tìm chữ ${abcQuizTarget.letter} cơ nhé!`);
          setTimeout(() => btn.classList.remove('shake-anim'), 500);
        }
      });
      grid.appendChild(btn);
    });
  }

  // ==================== 2. PHÂN KHU TẬP TÔ NÉT DẪN ĐƯỜNG ====================
  const traceCanvas = document.getElementById('traceCanvas');
  const tCtx = traceCanvas.getContext('2d');
  let canvasSize = 420;

  function setupTraceCanvas() {
    const wrap = traceCanvas.parentElement;
    const rect = wrap.getBoundingClientRect();
    if (rect.width < 50) return;
    canvasSize = Math.floor(rect.width);
    const dpr = window.devicePixelRatio || 2;
    traceCanvas.width = canvasSize * dpr;
    traceCanvas.height = canvasSize * dpr;
    tCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function renderTraceSidebar() {
    const sb = document.getElementById('traceSidebar');
    sb.innerHTML = '';
    TRACING_ITEMS.forEach((it, idx) => {
      const b = document.createElement('button');
      b.className = 'btn-3d trace-item-btn ' + (idx === traceIdx ? 'btn-orange' : 'btn-white');
      b.textContent = it.label;
      b.addEventListener('pointerdown', () => {
        traceIdx = idx;
        renderTraceSidebar();
        startTraceItem(idx);
      });
      sb.appendChild(b);
    });
  }

  function startTraceItem(idx) {
    traceIdx = idx;
    strokeIdx = 0;
    wpIdx = 0;
    isDrawing = false;
    traceCompleted = false;
    sparkles = [];
    const item = TRACING_ITEMS[traceIdx];
    document.getElementById('traceTitle').textContent = `✍️ ${item.title}`;
    SoundFX.speakVi(item.speak);
  }

  function renderTraceCanvas() {
    if (!canvasSize) return;
    tCtx.clearRect(0, 0, canvasSize, canvasSize);
    const item = TRACING_ITEMS[traceIdx];
    if (!item) return;

    const strokes = item.strokes;

    // 1. Vẽ toàn bộ rãnh nền nét đứt cỡ lớn cho bé 2 tuổi dễ nhìn
    strokes.forEach(st => {
      tCtx.save();
      tCtx.lineCap = 'round';
      tCtx.lineJoin = 'round';
      tCtx.strokeStyle = '#EFE6D5';
      tCtx.lineWidth = 56;
      tCtx.beginPath();
      st.forEach((pt, i) => {
        const x = pt[0] * canvasSize, y = pt[1] * canvasSize;
        if (i === 0) tCtx.moveTo(x, y); else tCtx.lineTo(x, y);
      });
      tCtx.stroke();

      // Nét đứt chỉ hướng bên trong
      tCtx.strokeStyle = '#C9B99B';
      tCtx.lineWidth = 5;
      tCtx.setLineDash([14, 14]);
      tCtx.stroke();
      tCtx.restore();
    });

    // 2. Vẽ các nét đã tô xong màu xanh ngọc tươi sáng
    strokes.forEach((st, sIdx) => {
      let limit = -1;
      if (traceCompleted || sIdx < strokeIdx) {
        limit = st.length - 1;
      } else if (sIdx === strokeIdx && wpIdx > 0) {
        limit = wpIdx - 1;
      }
      if (limit >= 1) {
        tCtx.save();
        tCtx.lineCap = 'round';
        tCtx.lineJoin = 'round';
        tCtx.strokeStyle = '#38C976';
        tCtx.lineWidth = 50;
        tCtx.beginPath();
        for (let i = 0; i <= limit; i++) {
          const x = st[i][0] * canvasSize, y = st[i][1] * canvasSize;
          if (i === 0) tCtx.moveTo(x, y); else tCtx.lineTo(x, y);
        }
        tCtx.stroke();
        tCtx.restore();
      }
    });

    // 3. Vẽ các hạt sao lấp lánh dưới ngón tay bé
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const sp = sparkles[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life--;
      tCtx.save();
      tCtx.globalAlpha = Math.max(0, sp.life / 28);
      tCtx.fillStyle = sp.color;
      tCtx.beginPath();
      tCtx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      tCtx.fill();
      tCtx.restore();
      if (sp.life <= 0) sparkles.splice(i, 1);
    }

    // 4. Vẽ Chú Ong Vàng 🐝 dẫn đường tại điểm mục tiêu tiếp theo
    if (!traceCompleted && strokes[strokeIdx] && strokes[strokeIdx][wpIdx]) {
      const target = strokes[strokeIdx][wpIdx];
      const tx = target[0] * canvasSize;
      const ty = target[1] * canvasSize;
      const pulse = 28 + Math.sin(beeAnimTick) * 6;

      tCtx.save();
      tCtx.fillStyle = 'rgba(255, 210, 63, 0.45)';
      tCtx.beginPath();
      tCtx.arc(tx, ty, pulse + 10, 0, Math.PI * 2);
      tCtx.fill();

      tCtx.fillStyle = '#FF9F1C';
      tCtx.beginPath();
      tCtx.arc(tx, ty, 22, 0, Math.PI * 2);
      tCtx.fill();

      tCtx.font = '36px sans-serif';
      tCtx.textAlign = 'center';
      tCtx.textBaseline = 'middle';
      tCtx.fillText('🐝', tx, ty - 2);
      tCtx.restore();
    }
  }

  function handleTracePointer(e) {
    if (traceCompleted) return;
    const rect = traceCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const colors = ['#FFD23F', '#FF6B9D', '#3CA9FF', '#38C976', '#FF7A3D'];
    sparkles.push({
      x, y,
      vx: (Math.random() - 0.5) * 3,
      vy: (Math.random() - 0.5) * 3,
      r: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 26
    });

    const item = TRACING_ITEMS[traceIdx];
    const st = item.strokes[strokeIdx];
    if (!st) return;
    const target = st[wpIdx];
    const tx = target[0] * canvasSize;
    const ty = target[1] * canvasSize;
    const dist = Math.hypot(x - tx, y - ty);

    // Bán kính nhận diện 68px rộng rãi cho ngón tay bé 2 tuổi
    if (dist < 68) {
      SoundFX.playNoteByIndex(wpIdx + strokeIdx * 3);
      wpIdx++;
      if (wpIdx >= st.length) {
        strokeIdx++;
        wpIdx = 0;
        if (strokeIdx >= item.strokes.length) {
          traceCompleted = true;
          isDrawing = false;
          SoundFX.playWin();
          fireConfetti();
          addStar(1);
          SoundFX.speakVi(`${randomPraise()} Bé đã tô xong ${item.title} rồi!`);
        }
      }
    }
  }

  traceCanvas.addEventListener('pointerdown', (e) => {
    SoundFX.unlockOnFirstTouch();
    isDrawing = true;
    handleTracePointer(e);
  });
  traceCanvas.addEventListener('pointermove', (e) => {
    if (!isDrawing) return;
    handleTracePointer(e);
  });
  window.addEventListener('pointerup', () => { isDrawing = false; });

  // ==================== 3. PHÂN KHU ĐẾM SỐ & TOÁN TƯ DUY ====================
  function setMathMode(mode) {
    mathMode = mode;
    document.getElementById('tabMathCount').classList.toggle('selected', mode === 'count');
    document.getElementById('tabMathGame').classList.toggle('selected', mode === 'game');
    renderMath();
  }

  function renderMath() {
    document.getElementById('mathCountStage').style.display = (mathMode === 'count') ? 'flex' : 'none';
    document.getElementById('mathGameStage').style.display = (mathMode === 'game') ? 'flex' : 'none';
    if (mathMode === 'count') {
      renderCountLesson();
    } else {
      nextMathGame();
    }
  }

  function renderCountLesson() {
    const lesson = COUNTING_THEMES[countIdx];
    countedSoFar = 0;
    document.getElementById('countNumBig').textContent = lesson.num;
    document.getElementById('countNumBig').style.color = lesson.color;
    document.getElementById('countInstruction').textContent = `Bé chạm đếm từng ${lesson.name} nhé!`;
    SoundFX.speakVi(`Số ${NUMBER_WORDS_VI[lesson.num]}! Bé chạm vào từng ${lesson.name} để đếm cùng ba mẹ nhé!`);

    const arena = document.getElementById('countArena');
    arena.innerHTML = '';
    for (let i = 0; i < lesson.num; i++) {
      const box = document.createElement('div');
      box.className = 'count-item';
      box.innerHTML = `<span>${lesson.emoji}</span>`;
      let touched = false;
      box.addEventListener('pointerdown', () => {
        if (touched) {
          box.classList.remove('bounce-anim');
          void box.offsetWidth;
          box.classList.add('bounce-anim');
          SoundFX.playPop();
          return;
        }
        touched = true;
        countedSoFar++;
        box.classList.add('counted', 'bounce-anim');
        const badge = document.createElement('div');
        badge.className = 'count-badge';
        badge.textContent = countedSoFar;
        box.appendChild(badge);

        SoundFX.playNoteByIndex(countedSoFar - 1);
        if (countedSoFar < lesson.num) {
          SoundFX.speakVi(`${NUMBER_WORDS_VI[countedSoFar]}!`);
        } else {
          SoundFX.playWin();
          fireConfetti();
          addStar(1);
          SoundFX.speakVi(`${NUMBER_WORDS_VI[countedSoFar]}! Giỏi quá! Tất cả có ${NUMBER_WORDS_VI[lesson.num].toLowerCase()} ${lesson.name}!`);
        }
      });
      arena.appendChild(box);
    }
  }

  function nextMathGame() {
    mathQuizLocked = false;
    const type = Math.floor(Math.random() * 3); // 0: Đếm chọn số, 1: Bên nào nhiều hơn, 2: Phép cộng hình ảnh phạm vi 4
    const visualBox = document.getElementById('mathVisualBox');
    const choiceGrid = document.getElementById('mathChoiceGrid');
    visualBox.innerHTML = '';
    choiceGrid.innerHTML = '';

    if (type === 0) {
      // Đếm số lượng (1..5 cho bé 2 tuổi dễ nhìn ngay bằng mắt)
      const n = Math.floor(Math.random() * 5) + 1;
      const theme = COUNTING_THEMES[Math.floor(Math.random() * COUNTING_THEMES.length)];
      currentMathSpeak = `Đố bé có mấy ${theme.name} trên màn hình nhỉ?`;
      document.getElementById('mathQuestionText').textContent = `Có mấy ${theme.name} nhỉ?`;
      visualBox.innerHTML = `<div style="font-size:clamp(56px,8vw,84px);letter-spacing:12px;">${theme.emoji.repeat(n)}</div>`;

      let wrong = n === 1 ? 2 : (Math.random() < 0.5 ? n - 1 : n + 1);
      const opts = [n, wrong].sort(() => Math.random() - 0.5);
      opts.forEach(val => {
        const card = createMathChoiceCard(`<div style="font-size:88px;font-weight:900;color:#FF642E;">${val}</div>`, val === n,
          `Đúng rồi! Có ${NUMBER_WORDS_VI[n].toLowerCase()} ${theme.name}!`);
        choiceGrid.appendChild(card);
      });
    } else if (type === 1) {
      // Bên nào NHIỀU HƠN (Cảm nhận lượng Glenn Doman)
      const small = Math.floor(Math.random() * 2) + 1; // 1..2
      const big = small + Math.floor(Math.random() * 3) + 2; // 3..6
      const theme = COUNTING_THEMES[Math.floor(Math.random() * COUNTING_THEMES.length)];
      currentMathSpeak = `Bé chỉ xem giỏ nào có NHIỀU ${theme.name} hơn nhỉ?`;
      document.getElementById('mathQuestionText').textContent = `Giỏ nào NHIỀU ${theme.name} hơn?`;

      const order = Math.random() < 0.5 ? [big, small] : [small, big];
      order.forEach(cnt => {
        const card = createMathChoiceCard(
          `<div style="font-size:52px;line-height:1.25;max-width:230px;word-break:break-all;">${theme.emoji.repeat(cnt)}</div>`,
          cnt === big,
          `Chuẩn luôn! Giỏ này có tới ${NUMBER_WORDS_VI[big].toLowerCase()} ${theme.name}, nhiều hơn hẳn!`
        );
        choiceGrid.appendChild(card);
      });
    } else {
      // Cộng gộp trực quan cho bé 2 tuổi (1+1, 2+1, 1+2, 2+2)
      const a = Math.floor(Math.random() * 2) + 1;
      const b = Math.floor(Math.random() * 2) + 1;
      const sum = a + b;
      const theme = COUNTING_THEMES[Math.floor(Math.random() * 6)];
      currentMathSpeak = `${NUMBER_WORDS_VI[a]} ${theme.name} thêm ${NUMBER_WORDS_VI[b].toLowerCase()} ${theme.name} là mấy nhỉ? Bé đếm hình xem nào!`;
      document.getElementById('mathQuestionText').textContent = `${a} + ${b} = mấy ${theme.name} nhỉ?`;
      visualBox.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:center;gap:18px;font-size:clamp(48px,7vw,74px);background:#FFF9EB;padding:12px 28px;border-radius:28px;border:4px solid #FFE29A;">
          <span>${theme.emoji.repeat(a)}</span>
          <span style="font-weight:900;color:#FF642E;">+</span>
          <span>${theme.emoji.repeat(b)}</span>
          <span style="font-weight:900;color:#38C976;">= ?</span>
        </div>
      `;
      const wrong = sum + 1;
      [sum, wrong].sort(() => Math.random() - 0.5).forEach(val => {
        const card = createMathChoiceCard(
          `<div style="font-size:84px;font-weight:900;color:#38C976;">${val}</div>`,
          val === sum,
          `Giỏi quá! ${NUMBER_WORDS_VI[a]} thêm ${NUMBER_WORDS_VI[b].toLowerCase()} bằng ${NUMBER_WORDS_VI[sum].toLowerCase()}!`
        );
        choiceGrid.appendChild(card);
      });
    }
    SoundFX.speakVi(currentMathSpeak);
  }

  function createMathChoiceCard(innerHTML, isCorrect, winSpeech) {
    const btn = document.createElement('div');
    btn.className = 'quiz-choice';
    btn.innerHTML = innerHTML;
    btn.addEventListener('pointerdown', () => {
      if (mathQuizLocked) return;
      if (isCorrect) {
        mathQuizLocked = true;
        btn.classList.add('correct', 'bounce-anim');
        SoundFX.playWin();
        fireConfetti();
        addStar(1);
        SoundFX.speakVi(winSpeech);
        setTimeout(nextMathGame, 2300);
      } else {
        btn.classList.add('shake-anim');
        SoundFX.playGentleRetry();
        SoundFX.speakVi('Ôi gần đúng rồi, bé nhìn kỹ thử lại nhé!');
        setTimeout(() => btn.classList.remove('shake-anim'), 500);
      }
    });
    return btn;
  }

  // ==================== 4. VƯỜN SAO THÚ CƯNG & PHỤ HUYNH ====================
  function renderStickers() {
    const grid = document.getElementById('stickerGrid');
    grid.innerHTML = '';
    STICKER_FRIENDS.forEach((st, i) => {
      const unlocked = stars >= st.stars;
      const slot = document.createElement('div');
      slot.className = 'sticker-slot ' + (unlocked ? '' : 'locked');
      slot.innerHTML = `
        <div class="sticker-emoji">${st.emoji}</div>
        <div class="sticker-name">${unlocked ? st.name : `Cần ${st.stars} ⭐`}</div>
      `;
      slot.addEventListener('pointerdown', () => {
        if (unlocked) {
          slot.classList.remove('bounce-anim');
          void slot.offsetWidth;
          slot.classList.add('bounce-anim');
          SoundFX.playNoteByIndex(i);
          SoundFX.speakVi(st.say);
        } else {
          SoundFX.playGentleRetry();
          SoundFX.speakVi(`Bé gom đủ ${st.stars} ngôi sao để rước bạn ${st.name} về vườn nhé!`);
        }
      });
      grid.appendChild(slot);
    });
  }

  // Cổng khóa Phụ Huynh
  function openParentGate() {
    const a = Math.floor(Math.random() * 5) + 4;
    const b = Math.floor(Math.random() * 5) + 3;
    gateAnswer = a * b;
    document.getElementById('gateQuestion').textContent = `Góc Phụ Huynh: ${a} × ${b} = ?`;
    document.getElementById('gateStep1').style.display = 'block';
    document.getElementById('gateStep2').style.display = 'none';

    const opts = [gateAnswer, gateAnswer + 2, gateAnswer - 3].sort(() => Math.random() - 0.5);
    const box = document.getElementById('gateChoices');
    box.innerHTML = '';
    opts.forEach(v => {
      const bEl = document.createElement('button');
      bEl.className = 'btn-3d btn-blue';
      bEl.textContent = v;
      bEl.addEventListener('pointerdown', () => {
        if (v === gateAnswer) {
          document.getElementById('gateStep1').style.display = 'none';
          document.getElementById('gateStep2').style.display = 'block';
        } else {
          closeParentModal();
        }
      });
      box.appendChild(bEl);
    });
    document.getElementById('parentModal').classList.add('open');
  }

  function closeParentModal() {
    document.getElementById('parentModal').classList.remove('open');
  }

  function setEyeTimer(mins) {
    if (eyeInterval) clearInterval(eyeInterval);
    eyeTimerMinutes = mins;
    closeParentModal();
    if (mins <= 0) {
      document.getElementById('timerStatus').textContent = 'Không giới hạn';
      return;
    }
    eyeRemainingSec = mins * 60;
    document.getElementById('timerStatus').textContent = `Đang hẹn ${mins} phút`;
    eyeInterval = setInterval(() => {
      eyeRemainingSec--;
      if (eyeRemainingSec <= 0) {
        clearInterval(eyeInterval);
        eyeInterval = null;
        stopGlennAuto();
        document.getElementById('sleepModal').classList.add('open');
        SoundFX.speakVi('Oáp! Bạn Gấu Bông buồn ngủ rồi! Bé ơi, mình cho mắt nghỉ ngơi và đi uống nước cùng ba mẹ nhé!');
      }
    }, 1000);
  }

  // ==================== GẮN SỰ KIỆN GIAO DIỆN ====================
  document.getElementById('starCount').textContent = stars;
  document.getElementById('btnHome').style.visibility = 'hidden';

  document.getElementById('btnHome').addEventListener('pointerdown', () => showScreen('home'));
  document.getElementById('starBadge').addEventListener('pointerdown', () => showScreen('stickers'));
  document.getElementById('btnSound').addEventListener('pointerdown', () => {
    const nextMute = !SoundFX.isMuted();
    SoundFX.setMuted(nextMute);
    document.getElementById('btnSound').textContent = nextMute ? '🔇' : '🔊';
  });
  document.getElementById('btnParent').addEventListener('pointerdown', openParentGate);
  document.getElementById('btnCloseParent').addEventListener('pointerdown', closeParentModal);

  // Cards ở Trang chủ
  document.getElementById('cardAbc').addEventListener('pointerdown', () => showScreen('abc'));
  document.getElementById('cardTrace').addEventListener('pointerdown', () => showScreen('trace'));
  document.getElementById('cardMath').addEventListener('pointerdown', () => showScreen('math'));
  document.getElementById('cardStickers').addEventListener('pointerdown', () => showScreen('stickers'));

  // Điều khiển Chữ Cái
  document.getElementById('tabAbcFlash').addEventListener('pointerdown', () => setAbcMode('flash'));
  document.getElementById('tabAbcQuiz').addEventListener('pointerdown', () => setAbcMode('quiz'));
  document.getElementById('abcShowcase').addEventListener('pointerdown', speakCurrentAbc);
  document.getElementById('btnAbcPrev').addEventListener('pointerdown', () => {
    stopGlennAuto();
    abcIdx = (abcIdx - 1 + VIETNAMESE_ALPHABET.length) % VIETNAMESE_ALPHABET.length;
    renderAbcFlash(true);
  });
  document.getElementById('btnAbcNext').addEventListener('pointerdown', () => {
    stopGlennAuto();
    abcIdx = (abcIdx + 1) % VIETNAMESE_ALPHABET.length;
    renderAbcFlash(true);
  });
  document.getElementById('btnGlenn').addEventListener('pointerdown', toggleGlennAuto);
  document.getElementById('btnAbcReplayQuiz').addEventListener('pointerdown', () => {
    if (abcQuizTarget) SoundFX.speakVi(`Bé tìm chữ ${abcQuizTarget.letter} — ${abcQuizTarget.word} nhé!`);
  });

  // Điều khiển Tập Tô
  document.getElementById('btnTraceClear').addEventListener('pointerdown', () => startTraceItem(traceIdx));
  document.getElementById('btnTraceNext').addEventListener('pointerdown', () => {
    traceIdx = (traceIdx + 1) % TRACING_ITEMS.length;
    renderTraceSidebar();
    startTraceItem(traceIdx);
  });

  // Điều khiển Toán & Đếm số
  document.getElementById('tabMathCount').addEventListener('pointerdown', () => setMathMode('count'));
  document.getElementById('tabMathGame').addEventListener('pointerdown', () => setMathMode('game'));
  document.getElementById('btnCountPrev').addEventListener('pointerdown', () => {
    countIdx = (countIdx - 1 + COUNTING_THEMES.length) % COUNTING_THEMES.length;
    renderCountLesson();
  });
  document.getElementById('btnCountNext').addEventListener('pointerdown', () => {
    countIdx = (countIdx + 1) % COUNTING_THEMES.length;
    renderCountLesson();
  });
  document.getElementById('btnMathReplay').addEventListener('pointerdown', () => {
    if (currentMathSpeak) SoundFX.speakVi(currentMathSpeak);
  });

  // Hẹn giờ phụ huynh
  document.querySelectorAll('[data-timer]').forEach(btn => {
    btn.addEventListener('pointerdown', () => setEyeTimer(parseInt(btn.dataset.timer, 10)));
  });
  document.getElementById('btnWakeBear').addEventListener('pointerdown', () => {
    document.getElementById('sleepModal').classList.remove('open');
  });

  // Chặn cử chỉ zoom 2 ngón trên Safari iPadOS
  document.addEventListener('gesturestart', e => e.preventDefault());
})();

/* =========================================================
   LOGIN ANIMADO — interações
   ---------------------------------------------------------
   O CSS cuida de todo o visual. Aqui só lemos o mouse,
   o campo em foco e os cliques, e aplicamos uma física
   de mola na inclinação (pivô na base, sem sair do chão).
   ========================================================= */
(() => {
  const card   = document.querySelector('.card');
  const eyes   = [...document.querySelectorAll('.eye')];
  const inputs = [...document.querySelectorAll('.inp')];
  const reveal = document.getElementById('reveal');
  const login  = document.getElementById('login');

  if (!card) return;
  card.classList.add('js');

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp  = (a, b, t) => a + (b - a) * t;

  /* quanto cada personagem inclina (o roxo é o mais alto) */
  const WEIGHT = { 'c-purple': 1, 'c-black': .72, 'c-orange': .28, 'c-yellow': .55 };
  const RANGE  = { 'c-purple': 4.2, 'c-black': 4.4, 'c-orange': 7.0, 'c-yellow': 2.6 };

  /* personalidade: como cada um se move e olha
     turn/tilt = o quanto o rosto vira, eye = velocidade do olhar */
  const PERSON = {
    'c-purple': { turn: .013, tilt: .010, eye: .16 }, // dramático, exagerado
    'c-black':  { turn: .017, tilt: .006, eye: .40 }, // nervoso, olhar rápido
    'c-orange': { turn: .007, tilt: .004, eye: .11 }, // lento, preguiçoso
    'c-yellow': { turn: .022, tilt: .017, eye: .26 }  // curioso, vira a cara
  };

  /* cada um diz "não" do seu jeito:
     ax = quanto o rosto desliza, rot = quanto gira,
     cycles = quantas idas e voltas, dur = duração, delay = atraso */
  const NO = {
    'c-purple': { ax: 11, rot: 7,  cycles: 2.2, dur: 1200, delay: 0   }, // dramático
    'c-black':  { ax: 4,  rot: 3,  cycles: 3.8, dur: 720,  delay: 90  }, // nervosinho
    'c-orange': { ax: 5,  rot: 2,  cycles: 1.2, dur: 1450, delay: 140 }, // pesadão
    'c-yellow': { ax: 3,  rot: 9,  cycles: 2.8, dur: 900,  delay: 50  }  // gira a cara
  };

  const chars = [...document.querySelectorAll('.char')].map(el => {
    const key = Object.keys(WEIGHT).find(k => el.classList.contains(k));
    return {
      el,
      key,
      face: el.querySelector('.face'),
      no: NO[key],
      p: PERSON[key],
      w: WEIGHT[key],
      angle: 0,
      vel: 0,
      turn: 0,
      tilt: 0
    };
  });

  const eyeState = eyes.map(el => {
    const char = el.closest('.char');
    const key  = Object.keys(RANGE).find(k => char.classList.contains(k));
    return {
      el,
      char,
      range: RANGE[key],
      speed: PERSON[key].eye,
      dark: el.classList.contains('dark'),
      pupil: el.querySelector('i'),
      x: 0,
      y: 0
    };
  });

  const box = el => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  /* ---------------- estados ---------------- */
  let pointer = null;
  let focusEl = null;
  let pleading = false;
  let shakeAt  = 0;
  let last     = 0;
  let reaction = 0;     /* reação curta: inclina e volta a ficar parado */
  let lastPX   = null;

  /* ---------------- eventos ---------------- */
  const onPointer = e => {
    if (lastPX !== null) {
      reaction = clamp(reaction + (e.clientX - lastPX) * 0.05, -9, 9);
    }
    lastPX = e.clientX;
    pointer = { x: e.clientX, y: e.clientY };
  };
  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('pointerdown', onPointer, { passive: true });
  document.addEventListener('pointerleave', () => { pointer = null; lastPX = null; });
  window.addEventListener('blur', () => { pointer = null; lastPX = null; });

  inputs.forEach(inp => {
    inp.addEventListener('focus', () => { focusEl = inp; reaction += 1.5; });
    inp.addEventListener('blur',  () => { if (focusEl === inp) focusEl = null; });
    inp.addEventListener('input', () => { reaction = clamp(reaction + 1.4, -9, 9); });
  });

  /* a classe garante o funcionamento mesmo em navegador sem :has() */
  const syncReveal = () => {
    card.classList.toggle('is-closed', reveal.checked);
    card.classList.toggle('is-revealed', reveal.checked);
    if (reveal.checked) reaction = clamp(reaction - 3.5, -9, 9);
  };
  reveal.addEventListener('change', syncReveal);
  syncReveal();

  const plead = on => {
    pleading = on;
    card.classList.toggle('is-pleading', on);
  };

  login.addEventListener('pointerenter', () => plead(true));
  login.addEventListener('pointerleave', () => plead(false));
  login.addEventListener('focus', () => plead(true));
  login.addEventListener('blur',  () => plead(false));
  login.addEventListener('click', () => {
    plead(true);
    shakeAt = performance.now();   /* "não!!" balançando a cabeça */
  });

  /* ---------------- loop ---------------- */
  function frame(now) {
    const dt = clamp((now - last) / 16.667 || 1, 0.4, 2.4);
    last = now;

    const closed  = reveal.checked;
    const cardBox = card.getBoundingClientRect();

    /* para onde todos devem olhar */
    let tx, ty, hasTarget = false;

    if (closed) {
      tx = cardBox.left - cardBox.width * 0.4;
      ty = cardBox.top + cardBox.height * 0.55;
      hasTarget = true;
    } else if (focusEl) {
      const r = focusEl.getBoundingClientRect();
      /* mira o texto digitado, do lado esquerdo do campo */
      tx = r.left + Math.min(120, r.width * 0.5);
      ty = r.top + r.height * 0.55;
      hasTarget = true;
    } else if (pointer) {
      tx = pointer.x;
      ty = pointer.y;
      hasTarget = true;
    }

    card.classList.toggle('tracking', hasTarget);

    /* a reação vai sumindo: o corpo volta a ficar parado */
    reaction *= Math.pow(0.90, dt);

    /* cabeceio de "não": cada um com o seu jeito, e o corpo fica parado */
    const shaking = !!shakeAt;
    if (shaking && now - shakeAt > 1700) shakeAt = 0;

    /* corpo: inclina na direção do alvo e FICA ali (sem gangorra) */
    chars.forEach(s => {
      let target = reaction * s.w;

      if (hasTarget) {
        const dx = clamp(tx - box(s.el).x, -520, 520);
        target += clamp(dx * 0.055, -19, 19) * s.w;
      }
      if (pleading) target *= 1.15;

      /* suaviza sem oscilar: inclina e para */
      s.angle = lerp(s.angle, target, 1 - Math.pow(0.86, dt));

      s.el.style.setProperty('--lean', s.angle.toFixed(2) + 'deg');

      /* rosto: vira para o lado em que olham (boca + olhos juntos) */
      let turn = 0;
      let tilt = 0;
      if (hasTarget) {
        const dx = clamp(tx - box(s.el).x, -520, 520);
        turn = clamp(dx * s.p.turn, -6, 6);
        tilt = clamp(dx * s.p.tilt, -3, 3);
      }
      s.turn = lerp(s.turn, turn, 1 - Math.pow(0.84, dt));
      s.tilt = lerp(s.tilt, tilt, 1 - Math.pow(0.84, dt));

      /* "não" personalizado de cada um */
      let noX = 0;
      let noA = 0;
      if (shaking) {
        const e = now - shakeAt - s.no.delay;
        if (e > 0 && e < s.no.dur) {
          const p = e / s.no.dur;
          const osc = Math.sin(p * Math.PI * 2 * s.no.cycles);
          const fade = 1 - p;
          noX = osc * s.no.ax * fade;
          noA = osc * s.no.rot * fade;
        }
      }

      s.face.style.setProperty('--turn', (s.turn + noX).toFixed(2) + 'px');
      s.face.style.setProperty('--tilt', (s.tilt + noA).toFixed(2) + 'deg');
    });

    /* olhos */
    let side = false;

    eyeState.forEach(e => {
      let px = 0;
      let py = 0;

      if (hasTarget) {
        const c  = box(e.el);
        const dx = tx - c.x;
        const dy = ty - c.y;
        const d  = Math.hypot(dx, dy) || 1;
        const k  = Math.min(1, d / 90);

        px = clamp(dx / d * k * e.range, -e.range, e.range);
        py = clamp(dy / d * k * e.range, -e.range, e.range);
      }

      e.x = lerp(e.x, px, Math.min(1, e.speed * dt));
      e.y = lerp(e.y, py, Math.min(1, e.speed * dt));

      if (e.dark) {
        /* laranja: o ponto inteiro anda pelo rosto */
        e.el.style.setProperty('--ex', e.x.toFixed(2) + 'px');
        e.el.style.setProperty('--ey', e.y.toFixed(2) + 'px');
      } else {
        e.pupil.style.transform =
          `translate(-50%, -50%) translate(${e.x.toFixed(2)}px, ${e.y.toFixed(2)}px)`;
      }

      if (e.char.classList.contains('c-orange') && Math.abs(e.x) > 1.6) side = true;
    });

    card.classList.toggle('look-side', side);

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();

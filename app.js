(() => {
  const app = document.getElementById('app');
  const bgm = document.getElementById('bgm');
  const INTRO = [
    '在宇宙诞生之前，只有一片虚无。',
    '然后，第一个意识出现了——它好奇、天真、无所畏惧。',
    '这就是愚人，第零号牌。',
    '每一个灵魂在开始时都是愚人。',
    '我们背上小小的行囊，手握一朵白玫瑰，',
    '站在悬崖的边缘，望着前方未知的旅程。',
    '你将走过十段人生际遇。',
    '你会遇见火的激情、水的深情、风的理智、土的踏实。',
    '每一次选择，都在塑造你将成为的样子。',
    '如果你回避某个课题，命运不会遗忘——',
    '它会以不同的面貌再次出现，直到你学会为止。',
    '现在，深呼吸……你的旅程，开始了。'
  ];

  const PROFILES = {
    magician: { primaryEl:'fire', idealPrimary:60, secondaryEl:'air', idealSecondary:30, behavior:[.7,.1,.2] },
    emperor: { primaryEl:'fire', idealPrimary:55, secondaryEl:'earth', idealSecondary:40, behavior:[.8,.1,.1] },
    hierophant: { primaryEl:'earth', idealPrimary:45, secondaryEl:'air', idealSecondary:25, behavior:[.45,.15,.4] },
    chariot: { primaryEl:'fire', idealPrimary:55, secondaryEl:'air', idealSecondary:35, behavior:[.9,.05,.05] },
    strength: { primaryEl:'fire', idealPrimary:45, secondaryEl:'earth', idealSecondary:35, behavior:[.6,.2,.2] },
    sun: { primaryEl:'fire', idealPrimary:50, secondaryEl:'water', idealSecondary:35, behavior:[.7,.05,.25] },
    judgement: { primaryEl:'fire', idealPrimary:55, secondaryEl:'air', idealSecondary:30, behavior:[.9,.05,.05] },
    'high-priestess': { primaryEl:'water', idealPrimary:55, secondaryEl:'air', idealSecondary:30, behavior:[.3,.3,.4] },
    lovers: { primaryEl:'water', idealPrimary:45, secondaryEl:'earth', idealSecondary:35, behavior:[.6,.1,.3] },
    'hanged-man': { primaryEl:'water', idealPrimary:45, secondaryEl:'air', idealSecondary:35, behavior:[.2,.4,.4] },
    death: { primaryEl:'water', idealPrimary:50, secondaryEl:'air', idealSecondary:30, behavior:[.6,.2,.2] },
    star: { primaryEl:'water', idealPrimary:50, secondaryEl:'air', idealSecondary:25, behavior:[.6,.1,.3] },
    moon: { primaryEl:'water', idealPrimary:55, secondaryEl:'air', idealSecondary:20, behavior:[.3,.5,.2] },
    fool: { primaryEl:'air', idealPrimary:20, behavior:[.4,.3,.3] },
    hermit: { primaryEl:'air', idealPrimary:55, secondaryEl:'water', idealSecondary:20, behavior:[.3,.4,.3] },
    'wheel-of-fortune': { primaryEl:'air', idealPrimary:45, secondaryEl:'water', idealSecondary:30, behavior:[.4,.3,.3] },
    justice: { primaryEl:'air', idealPrimary:50, secondaryEl:'earth', idealSecondary:30, behavior:[.8,.05,.15] },
    tower: { primaryEl:'air', idealPrimary:65, secondaryEl:'fire', idealSecondary:40, behavior:[.7,.2,.1] },
    empress: { primaryEl:'earth', idealPrimary:50, secondaryEl:'water', idealSecondary:35, behavior:[.5,.1,.4] },
    temperance: { primaryEl:'earth', idealPrimary:40, secondaryEl:'water', idealSecondary:35, behavior:[.4,.2,.4] },
    devil: { primaryEl:'earth', idealPrimary:80, behavior:[.2,.6,.2] },
    world: { primaryEl:'earth', idealPrimary:30, behavior:[.5,.15,.35] }
  };

  const state = {
    phase: 'menu',
    round: 'real',
    chapter: 1,
    currentScene: null,
    scores: emptyScores(),
    journey: [],
    pending: [],
    realResult: null,
    idealResult: null,
    bgmOn: false
  };

  function emptyScores(){ return { fire:0, water:0, air:0, earth:0 }; }
  function elLabel(el){ return window.ELEMENT_LABELS?.[el] || el; }
  function pct(n){ return `${Math.round(n)}%`; }
  function countType(journey, type){ return journey.filter(j => j.choice.type === type).length; }
  function maxScore(scores){ return Math.max(1, scores.fire, scores.water, scores.air, scores.earth); }
  function normalize(scores){
    const total = Math.max(1, scores.fire + scores.water + scores.air + scores.earth);
    return { fire: scores.fire/total*100, water: scores.water/total*100, air: scores.air/total*100, earth: scores.earth/total*100 };
  }
  function matchScore(actual, ideal, maxPts){
    if (!ideal) return 0;
    const diff = Math.abs(actual - ideal) / ideal;
    return Math.max(0, maxPts * (1 - diff));
  }
  function behaviorScore(faceR, avoidR, neutralR, ideal){
    const totalDiff = Math.abs(faceR-ideal[0]) + Math.abs(avoidR-ideal[1]) + Math.abs(neutralR-ideal[2]);
    return Math.max(0, 25 * (1 - totalDiff/2));
  }
  function determineArcana(scores, journey){
    const faced = countType(journey, 'face');
    const avoided = countType(journey, 'avoid');
    const totalChoices = Math.max(1, journey.length);
    const faceRate = faced / totalChoices;
    const avoidRate = avoided / totalChoices;
    const neutralRate = Math.max(0, totalChoices - faced - avoided) / totalChoices;
    const normalized = normalize(scores);
    const vals = Object.values(normalized);
    const range = Math.max(...vals) - Math.min(...vals);
    const avg = vals.reduce((a,b)=>a+b,0)/4;
    let specialPath = null;
    if (range <= 18 && avg >= 25) specialPath = 'balanced';
    else if (range >= 50) specialPath = 'extreme';
    else if (normalized.earth >= 65) specialPath = 'obsession';
    else if (avoidRate >= .5) specialPath = 'avoidant';
    else if (faceRate >= .7) specialPath = 'warrior';

    const matches = [];
    for (const arcana of window.MAJOR_ARCANA) {
      const p = PROFILES[arcana.id];
      if (!p) continue;
      if (normalized[p.primaryEl] < p.idealPrimary * .6) continue;
      if (p.secondaryEl && p.idealSecondary && normalized[p.secondaryEl] < p.idealSecondary * .5) continue;
      let score = 0;
      score += matchScore(normalized[p.primaryEl], p.idealPrimary, 40);
      if (p.secondaryEl && p.idealSecondary) score += matchScore(normalized[p.secondaryEl], p.idealSecondary, 25);
      score += behaviorScore(faceRate, avoidRate, neutralRate, p.behavior);
      if (specialPath === 'balanced' && ['world','temperance'].includes(arcana.id)) score += 10;
      if (specialPath === 'extreme' && arcana.id === 'tower') score += 10;
      if (specialPath === 'obsession' && arcana.id === 'devil') score += 10;
      if (specialPath === 'avoidant' && ['high-priestess','hermit','hanged-man','moon'].includes(arcana.id)) score += 10;
      if (specialPath === 'warrior' && ['chariot','justice','judgement'].includes(arcana.id)) score += 10;
      matches.push({ arcana, score });
    }
    matches.sort((a,b)=> b.score - a.score || a.arcana.number - b.arcana.number);
    if (matches[0]) return matches[0].arcana;
    const topEl = Object.entries(normalized).sort((a,b)=>b[1]-a[1])[0][0];
    return window.MAJOR_ARCANA.find(a => a.element === topEl) || window.MAJOR_ARCANA[0];
  }
  function analysisFor(scores, journey){
    const normalized = normalize(scores);
    const sorted = Object.entries(normalized).sort((a,b)=>b[1]-a[1]);
    const faced = countType(journey, 'face');
    const avoided = countType(journey, 'avoid');
    const total = Math.max(1, journey.length);
    const faceRate = Math.round(faced/total*100);
    const avoidRate = Math.round(avoided/total*100);
    let text = `你在旅途中展现了较强的${elLabel(sorted[0][0])}元素特质（约${Math.round(sorted[0][1])}%）`;
    if (sorted[1][1] > 20) text += `，同时${elLabel(sorted[1][0])}元素也较突出（约${Math.round(sorted[1][1])}%）`;
    text += '。';
    if (faceRate >= 60) text += `你多次选择直面课题（直面率${faceRate}%），这构成了你的觉醒路径。`;
    else if (avoidRate >= 40) text += `你曾多次选择回避（回避率${avoidRate}%），命运会把未完成的课题再次带回。`;
    else text += '你在直面、观望与保留之间形成了自己的节奏。';
    return text;
  }
  function sceneByChapter(chapter){ return window.SCENES.find(s => s.chapter === chapter); }
  function sceneById(id){ return window.SCENES.find(s => s.id === id); }
  function visibleNarrative(scene){
    if (scene.chapter > 1 && scene.chapter < 10) return scene.narrativeText.filter(p => !p.startsWith('【塔罗知识】'));
    return scene.narrativeText;
  }

  function setHTML(html){ app.innerHTML = html; }
  function render(){
    if (state.phase === 'menu') return renderMenu();
    if (state.phase === 'intro') return renderIntro();
    if (state.phase === 'narrative') return renderNarrative();
    if (state.phase === 'choice') return renderChoice();
    if (state.phase === 'resolve') return renderResolve();
    if (state.phase === 'awakening') return renderAwakening();
    if (state.phase === 'comparisonIntro') return renderComparisonIntro();
    if (state.phase === 'comparison') return renderComparison();
  }

  function renderMenu(){
    setHTML(`<main class="screen panel hero">
      <div class="kicker">Soul Journey · Tarot Narrative</div>
      <h1>灵魂漫游<br>愚人之旅</h1>
      <p class="sub">从愚人出发，穿越十段人生际遇。你的选择会积累四元素与行为模式，最终觉醒为一张属于你的命运之牌。</p>
      <div class="actions">
        <button class="btn primary" data-action="start">开始旅程</button>
        <button class="btn" data-action="toggleBgm">${state.bgmOn ? '关闭音乐' : '开启音乐'}</button>
      </div>
      <p class="footer-note">网页版 · 自动适配手机与电脑 · 无需登录</p>
    </main>`);
  }

  function renderIntro(){
    setHTML(`<main class="screen panel stage">
      <div class="topbar"><span class="pill gold">序幕</span><button class="btn small ghost" data-action="skipIntro">跳过序幕</button></div>
      <div class="narrative-card panel"><div id="typeText" class="narrative-text"></div><div class="actions"><button class="btn primary" data-action="beginJourney" hidden>进入第一层</button></div></div>
    </main>`);
    typeParagraphs(INTRO, document.getElementById('typeText'), () => {
      document.querySelector('[data-action="beginJourney"]').hidden = false;
    });
  }

  function loadSceneForChapter(){
    let scene = sceneByChapter(state.chapter);
    if (state.round === 'real') {
      const candidates = state.pending.filter(p => !p.used && state.chapter >= p.eligibleAt && state.chapter <= p.expireAt);
      if (candidates.length && Math.random() < .5) {
        const picked = candidates[0];
        picked.used = true;
        scene = sceneById(picked.sceneId) || scene;
        scene = { ...scene, revisited: true };
      }
    }
    state.currentScene = scene;
  }

  function renderNarrative(){
    const s = state.currentScene;
    const roundText = state.round === 'real' ? '真实自我' : '理想自我';
    const revisit = s.revisited ? '<span class="pill gold">命运重遇</span>' : '';
    setHTML(`<main class="screen stage">
      <div class="topbar"><div class="pills"><span class="pill gold">第 ${state.chapter} / 10 层</span><span class="pill">${roundText}</span>${revisit}</div><button class="btn small ghost" data-action="toggleBgm">${state.bgmOn ? '关闭音乐' : '开启音乐'}</button></div>
      <div class="story-grid">
        <section class="narrative-card panel">
          <div class="kicker">${s.lessonTheme || ''}</div><h2>${s.title}</h2>
          <div id="typeText" class="narrative-text" style="margin-top:18px"></div>
          <div class="actions"><button class="btn primary" data-action="toChoice" hidden>${s.choices?.length ? '面对选择' : '揭示觉醒'}</button><button class="btn ghost" data-action="skipType">显示全文</button></div>
        </section>
        ${sidePanel()}
      </div>
    </main>`);
    const paragraphs = visibleNarrative(s);
    typeParagraphs(paragraphs, document.getElementById('typeText'), () => {
      const btn = document.querySelector('[data-action="toChoice"]');
      if (btn) btn.hidden = false;
    });
  }

  function sidePanel(){
    return `<aside class="side-card panel">
      <img class="card-back" src="cards/card-back.jpg" alt="塔罗牌背面" />
      <div class="meta-list"><span>关联牌：${state.currentScene?.associatedMinorCard || '—'}</span><span>场景元素：${elLabel(state.currentScene?.element)}</span></div>
      ${scoreBars(state.scores)}
    </aside>`;
  }

  function scoreBars(scores){
    const max = maxScore(scores);
    return `<div class="element-bars">
      ${['fire','water','air','earth'].map(el => `<div class="bar-row"><span>${elLabel(el)}</span><div class="bar"><span style="width:${Math.max(3, scores[el]/max*100)}%; background:var(--${el})"></span></div><b>${scores[el]}</b></div>`).join('')}
    </div>`;
  }

  function renderChoice(){
    const s = state.currentScene;
    setHTML(`<main class="screen stage">
      <div class="topbar"><div class="pills"><span class="pill gold">第 ${state.chapter} / 10 层</span><span class="pill">请选择你此刻会走的路</span></div></div>
      <section class="panel narrative-card"><div class="kicker">${s.lessonTheme}</div><h2>${s.title}</h2>
      <div class="choice-grid">${s.choices.map((c,i)=>choiceCard(c,i)).join('')}</div></section>
    </main>`);
  }
  function choiceCard(c, i){
    const letters = ['A','B','C'];
    return `<button class="choice-card" data-choice="${c.id}">
      <div><div class="choice-no">${letters[i]}</div><div class="choice-title">${c.shortLabel}</div><div class="choice-text">${c.text}</div></div>
      <div class="choice-element">${elLabel(c.primaryElement)}元素</div>
    </button>`;
  }

  function makeChoice(choiceId){
    const choice = state.currentScene.choices.find(c => c.id === choiceId);
    if (!choice) return;
    for (const [el,val] of Object.entries(choice.elementDelta || {})) state.scores[el] = (state.scores[el] || 0) + val;
    const record = { round: state.round, chapter: state.chapter, scene: state.currentScene, choice };
    state.journey.push(record);
    if (state.round === 'real' && choice.type === 'avoid') {
      state.pending.push({ sceneId: state.currentScene.id, eligibleAt: state.chapter + 2, expireAt: state.chapter + 3, used: false });
    }
    state.lastChoice = choice;
    state.phase = 'resolve';
    render();
  }

  function renderResolve(){
    const c = state.lastChoice;
    setHTML(`<main class="screen panel resolve">
      <div class="kicker">你选择了：${c.shortLabel}</div>
      <div class="quote">“${c.wisdomText}”</div>
      ${scoreBars(state.scores)}
      <div class="actions"><button class="btn primary" data-action="continueJourney">继续旅程</button></div>
    </main>`);
  }

  function continueJourney(){
    if (state.chapter >= 9) {
      state.chapter = 10;
      loadSceneForChapter();
      state.phase = 'narrative';
    } else {
      state.chapter += 1;
      loadSceneForChapter();
      state.phase = 'narrative';
    }
    render();
  }

  function finishRound(){
    const result = {
      round: state.round,
      scores: { ...state.scores },
      journey: [...state.journey],
      arcana: determineArcana(state.scores, state.journey),
    };
    if (state.round === 'real') state.realResult = result; else state.idealResult = result;
    state.phase = 'awakening';
    render();
  }

  function renderAwakening(){
    const result = state.round === 'real' ? state.realResult : state.idealResult;
    const a = result.arcana;
    setHTML(`<main class="screen stage">
      <section class="panel result-body result-grid">
        <img class="result-img" src="${a.image}" alt="${a.nameCN}" />
        <div><div class="result-label">${state.round === 'real' ? '真实自我觉醒' : '理想自我觉醒'}</div>
        <h2>${a.number}. ${a.nameCN}</h2><p class="sub" style="margin-left:0">${a.name}</p>
        <p>${a.awakeningText || a.description}</p><div class="wisdom">${a.wisdom}</div>
        <p>${analysisFor(result.scores, result.journey)}</p>
        <div class="actions"><button class="btn primary" data-action="afterAwakening">继续</button></div></div>
      </section>
    </main>`);
  }

  function afterAwakening(){
    if (state.round === 'real') state.phase = 'comparisonIntro'; else state.phase = 'comparison';
    render();
  }

  function renderComparisonIntro(){
    const a = state.realResult.arcana;
    setHTML(`<main class="screen panel hero">
      <div class="kicker">第一轮结束</div><h2>你真实的旅程，觉醒为「${a.nameCN}」</h2>
      <p class="sub">接下来可以进行第二轮：不是按现实顾虑选择，而是按“理想中的自己会怎样选择”再走一次。两次结果的差距，会形成你的成长地图。</p>
      <div class="actions"><button class="btn primary" data-action="startIdeal">探索理想自我</button><button class="btn" data-action="showSingleResult">先查看单轮结果</button></div>
    </main>`);
  }

  function startIdeal(){
    state.round = 'ideal'; state.chapter = 1; state.scores = emptyScores(); state.journey = []; state.pending = []; loadSceneForChapter(); state.phase = 'narrative'; render();
  }
  function renderComparison(){
    const real = state.realResult;
    const ideal = state.idealResult || null;
    const only = !ideal;
    setHTML(`<main class="screen stage">
      <div class="topbar"><div class="pills"><span class="pill gold">旅程结果</span><span class="pill">${only ? '单轮' : '真实 vs 理想'}</span></div></div>
      <section class="panel stage">
        <h2>${only ? '你的命运之牌' : '你的成长地图'}</h2>
        <div class="compare-grid" style="margin-top:22px">
          ${resultMini(real, '真实的我')}
          ${ideal ? resultMini(ideal, '理想的我') : ''}
        </div>
        <div class="growth">${growthText(real, ideal)}</div>
        <h3>元素分布</h3>${scoreBars(ideal ? mergeForDisplay(real.scores, ideal.scores) : real.scores)}
        <h3 style="margin-top:26px">选择轨迹</h3><div class="journey-list">${journeyRows(real.journey, ideal?.journey || [])}</div>
        <div class="actions"><button class="btn primary" data-action="restart">重新开始</button><button class="btn" data-action="share">复制分享文案</button></div>
      </section>
    </main>`);
  }
  function resultMini(result, label){
    const a = result.arcana;
    return `<div class="compare-card panel"><img src="${a.image}" alt="${a.nameCN}"/><div><div class="result-label">${label}</div><h3>${a.nameCN}</h3><p style="color:var(--muted);margin:.2rem 0 0">${a.name}</p><p>${a.description}</p></div></div>`;
  }
  function growthText(real, ideal){
    if (!ideal) return `你当前觉醒为「${real.arcana.nameCN}」。这不是评判，而是一张关于当下选择模式的画像。`;
    if (real.arcana.id === ideal.arcana.id) return `你的真实自我与理想自我都指向「${real.arcana.nameCN}」。这说明你对自己的方向感比较一致，下一步重点不是改变身份，而是把这种状态落实到现实生活中。`;
    return `你的真实自我是「${real.arcana.nameCN}」，理想自我是「${ideal.arcana.nameCN}」。从「${real.arcana.nameCN}」走向「${ideal.arcana.nameCN}」的距离，就是你接下来可以观察和练习的人生课题。`;
  }
  function mergeForDisplay(a,b){ return { fire: Math.max(a.fire,b.fire), water: Math.max(a.water,b.water), air: Math.max(a.air,b.air), earth: Math.max(a.earth,b.earth) }; }
  function journeyRows(real, ideal){
    const max = Math.max(real.length, ideal.length);
    let out = '';
    for (let i=0;i<max;i++) {
      const r = real[i], d = ideal[i];
      out += `<div class="journey-item"><b>第${i+1}层</b><span>真实：${r ? r.choice.shortLabel : '—'}</span><span>理想：${d ? d.choice.shortLabel : '—'}</span></div>`;
    }
    return out;
  }

  let typingCancel = null;
  function typeParagraphs(paragraphs, target, done){
    let stopped = false; typingCancel = () => { stopped = true; target.innerHTML = paragraphs.map(formatParagraph).join('\n\n'); done?.(); };
    let p = 0, c = 0, html = '';
    const step = () => {
      if (stopped) return;
      if (p >= paragraphs.length) { done?.(); return; }
      const para = paragraphs[p];
      if (c === 0 && p > 0) html += '\n\n';
      html += escapeHtml(para[c] || '');
      c++;
      target.innerHTML = html;
      if (c >= para.length) { p++; c = 0; setTimeout(step, 420); }
      else setTimeout(step, 24);
    };
    step();
  }
  function formatParagraph(p){
    const safe = escapeHtml(p);
    return p.startsWith('【塔罗知识】') ? `<span class="tarot-knowledge">${safe}</span>` : safe;
  }
  function escapeHtml(s){ return String(s).replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch])); }
  function toast(msg){
    const node = document.createElement('div'); node.className='toast'; node.textContent=msg; document.body.appendChild(node); setTimeout(()=>node.remove(), 1800);
  }
  function toggleBgm(){
    if (!bgm) return;
    if (state.bgmOn) { bgm.pause(); state.bgmOn=false; }
    else { bgm.volume=.3; bgm.play().then(()=>{ state.bgmOn=true; render(); }).catch(()=>toast('浏览器需要你先点击页面后才能播放音乐')); return; }
    render();
  }
  function reset(){
    Object.assign(state, { phase:'menu', round:'real', chapter:1, currentScene:null, scores:emptyScores(), journey:[], pending:[], realResult:null, idealResult:null, lastChoice:null });
    render();
  }

  document.addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    const choice = e.target.closest('[data-choice]')?.dataset.choice;
    if (choice) return makeChoice(choice);
    if (!action) return;
    if (action === 'start') { state.phase='intro'; render(); }
    if (action === 'toggleBgm') toggleBgm();
    if (action === 'skipIntro') { if (typingCancel) typingCancel(); }
    if (action === 'beginJourney') { state.chapter=1; state.round='real'; state.scores=emptyScores(); state.journey=[]; state.pending=[]; loadSceneForChapter(); state.phase='narrative'; render(); }
    if (action === 'skipType') { if (typingCancel) typingCancel(); }
    if (action === 'toChoice') { if (state.currentScene.choices?.length) { state.phase='choice'; render(); } else finishRound(); }
    if (action === 'continueJourney') continueJourney();
    if (action === 'afterAwakening') afterAwakening();
    if (action === 'startIdeal') startIdeal();
    if (action === 'showSingleResult') { state.phase='comparison'; render(); }
    if (action === 'restart') reset();
    if (action === 'share') {
      const r = state.realResult, i = state.idealResult;
      const text = i ? `我在《灵魂漫游：愚人之旅》中，真实自我是「${r.arcana.nameCN}」，理想自我是「${i.arcana.nameCN}」。` : `我在《灵魂漫游：愚人之旅》中觉醒为「${r.arcana.nameCN}」。`;
      navigator.clipboard?.writeText(text).then(()=>toast('分享文案已复制')).catch(()=>toast(text));
    }
  });

  function drawStars(){
    const canvas = document.getElementById('stars'); if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const resize = () => { canvas.width = innerWidth*dpr; canvas.height = innerHeight*dpr; canvas.style.width='100%'; canvas.style.height='100%'; };
    resize(); window.addEventListener('resize', resize);
    const stars = Array.from({length: 130}, () => ({x: Math.random()*innerWidth*dpr, y: Math.random()*innerHeight*dpr, r: Math.random()*1.8+.2, v: Math.random()*.15+.03}));
    const loop = () => { ctx.clearRect(0,0,canvas.width,canvas.height); ctx.fillStyle='rgba(232,214,160,.75)'; for (const s of stars){ s.y += s.v; if(s.y>canvas.height) s.y=0; ctx.globalAlpha=.3+Math.random()*.7; ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2); ctx.fill(); } requestAnimationFrame(loop); };
    loop();
  }
  drawStars();
  render();
})();

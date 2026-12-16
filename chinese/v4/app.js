'use strict';
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const state = { catalog: [], day: 1, lesson: null, history: [], test: null, profile: '', recording: null, recordingId: null, loading: false, clock: null, seconds: 0 };
const passageTexts = new Map();
const helpCache = new Map();
let noticeTimer;
function notice(text) { $('#notice').textContent = text; $('#notice').hidden = false; clearTimeout(noticeTimer); noticeTimer = setTimeout(() => { $('#notice').hidden = true; }, 12000); }
function storageGet(key, fallback = null) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
function storageSet(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { notice('本机草稿保存失败。请先复制答案，避免刷新后丢失。'); return false; } }
const key = id => `chinese-v4:${state.profile || 'owen'}:${id}`;
function loadArchive() { return storageGet(key('ai-archive'), []); }
function saveArchiveRows(rows) {
  const map = new Map(loadArchive().map(r => [r.id || `${r.questionId}:${r.attempt}:${r.answer}`, r]));
  for (const r of (rows || [])) {
    if (r && r.questionId && r.result) map.set(r.id || `${r.questionId}:${r.attempt}:${r.answer}`, r);
  }
  const merged = [...map.values()];
  storageSet(key('ai-archive'), merged);
  return merged;
}
function mergeHistory(remoteRows) {
  return saveArchiveRows(remoteRows || []);
}
async function api(action, data) {
  const controller = new AbortController(); const timeout = setTimeout(() => controller.abort(), action === 'submit-test' ? 180000 : 70000);
  try {
    const response = await fetch(`/api/chinese-v4?action=${action}`, { method: data ? 'POST' : 'GET', credentials: 'same-origin', headers: data ? { 'Content-Type': 'application/json' } : {}, body: data ? JSON.stringify(data) : undefined, signal: controller.signal });
    let result; try { result = await response.json(); } catch { throw new Error('服务未返回有效结果，请稍后重试。'); }
    if (!response.ok) throw new Error(result.error || '请求未完成');
    return result;
  } catch (e) { if (e.name === 'AbortError') throw new Error('等待评分超时。答案草稿仍在，可以重试；已保存的评分不会重复写入。'); throw e; }
  finally { clearTimeout(timeout); }
}
async function busy(button, fn, text = '处理中…') { const label = button.textContent; button.disabled = true; button.textContent = text; try { await fn(); } catch (e) { notice(e.message || '网络不可用，请稍后重试。'); } finally { button.disabled = false; button.textContent = label; } }
function stopVoice() { if (state.recording) state.recording.stop(); }
function stopClock() { clearInterval(state.clock); state.clock = null; $('#timer-toggle').textContent = '继续计时'; }
function view(name) { stopVoice(); document.querySelectorAll('[data-method-link]').forEach(el=>el.hidden=name==='test'); for (const v of ['catalog','lesson','test','history']) $(`#${v}-view`).hidden = v !== name; document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('selected', b.dataset.view === name)); window.scrollTo({ top: 0, behavior: 'instant' }); }
function feedback(row) {
  const r = row.result;
  return `<div class="feedback"><h4><span class="score">${r.score} / ${r.max}</span>　${row.attempt === 2 ? '二次评分' : '首次评分'}${row.assisted ? ' · 辅助练习' : ' · 独立作答'}</h4>${r.points.map(p => `<div class="point"><b>${p.earned}/${p.max}</b><div>${esc(p.text)}${p.evidence ? `<p>你的证据：“${esc(p.evidence)}”</p>` : ''}<p>${esc(p.reason)}</p></div></div>`).join('')}<p>${esc(r.feedback)}</p><p class="next">下一步：${esc(r.nextStep)}</p><p class="input-note">DeepSeek 真实评分 · 已保存到数据库 · ${esc(r.model)}</p></div>`;
}
function highlightLogic(escapedHtml, logicWords) {
  let out = escapedHtml;
  const sorted = [...(logicWords || [])].sort((a, b) => b.length - a.length);
  if (!sorted.length) return out;
  const rx = new RegExp(sorted.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
  return out.replace(rx, m => `<mark class="clue-logic">${m}</mark>`);
}
function renderPassageClues(rawText, clues) {
  const sentences = clues?.sentences || [];
  const logicWords = clues?.logicWords || [];
  return String(rawText || '').split('\n').map(line => {
    if (line.startsWith('【注释】') || line.startsWith('【来源】')) return esc(line);
    const parts = line.split(/(?<=[。！？；])/);
    return parts.map(part => {
      const trimmed = part.trim();
      if (!trimmed) return esc(part);
      const isCore = sentences.some(s => trimmed.includes(s) || s.includes(trimmed));
      const safe = highlightLogic(esc(part), logicWords);
      return isCore ? `<mark class="clue-core">${safe}</mark>` : `<span class="clue-dim">${safe}</span>`;
    }).join('');
  }).join('\n');
}
function scrollPassageToFirstClue(box, pEl, pulse = false) {
  const firstMark = pEl.querySelector('mark.clue-core') || pEl.querySelector('mark.clue-logic');
  if (!firstMark) return;
  const targetTop = Math.max(0, firstMark.offsetTop - pEl.offsetTop - Math.max(40, pEl.clientHeight * 0.28));
  pEl.scrollTo({ top: targetTop, behavior: 'smooth' });
  if (pulse) {
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    pEl.querySelectorAll('mark.clue-core').forEach(m => {
      m.classList.remove('clue-pulse');
      void m.offsetWidth;
      m.classList.add('clue-pulse');
    });
  }
}
function applyPassageClues(card, clues, { autoScroll = false, pulse = false } = {}) {
  const box = card.querySelector('.passage-box');
  const pEl = box?.querySelector('.passage');
  const clueBtn = box?.querySelector('.passage-clue');
  if (!box || !pEl || !clues) return;
  const raw = passageTexts.get(card.dataset.id) || pEl.textContent;
  pEl.innerHTML = renderPassageClues(raw, clues);
  pEl.dataset.clueOn = '1';
  box.classList.add('has-clues');
  if (clueBtn) {
    clueBtn.classList.add('active');
    clueBtn.textContent = '✓ 已标出核心线索（点此还原）';
  }
  helpCache.set(`${card.dataset.id}:clues`, { clues });
  if (autoScroll) requestAnimationFrame(() => scrollPassageToFirstClue(box, pEl, pulse));
}
function clearPassageClues(card) {
  const box = card.querySelector('.passage-box');
  const pEl = box?.querySelector('.passage');
  const clueBtn = box?.querySelector('.passage-clue');
  if (!box || !pEl) return;
  const raw = passageTexts.get(card.dataset.id) || pEl.textContent;
  pEl.textContent = raw;
  pEl.dataset.clueOn = '';
  box.classList.remove('has-clues');
  if (clueBtn) {
    clueBtn.classList.remove('active');
    clueBtn.textContent = '🔎 标出原文线索';
  }
}
function renderRichHelpBox(kind, result) {
  if (kind === 'tip' && result.skillGuide) {
    const g = result.skillGuide;
    return `<div class="help-card"><div class="help-scaffold"><h4>💡 ${esc(g.skill)} · 思路拆解（共 ${g.maxScore} 分 / 建议分 ${g.pointCount} 点作答）</h4>${g.tip ? `<p><strong>核心点拨：</strong>${esc(g.tip)}</p>` : ''}<ul>${g.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ul><h4 style="margin-top:10px">📋 可直接套用的答题骨架</h4><pre>${esc(g.scaffold)}</pre><button type="button" class="help-apply" data-action="apply-scaffold">✨ 一键套用骨架到作答框</button></div></div>`;
  }
  if (kind === 'answer' && result.compare) {
    const c = result.compare;
    const sentences = result.clues?.sentences || [];
    const logicWords = result.clues?.logicWords || [];
    const evidenceHtml = sentences.length
      ? `<div class="help-evidence"><div class="help-evidence-head"><strong>📍 原文高亮依据（已在原文标红 ${sentences.length} 处）</strong><button type="button" class="help-locate" data-action="locate-clues">🔍 在原文定位高亮</button></div><div class="help-evidence-items">${sentences.map((s, idx) => `<p><span>${idx + 1}.</span> <mark class="clue-core">${highlightLogic(esc(s), logicWords)}</mark></p>`).join('')}</div></div>`
      : '';
    return `<div class="help-card">${evidenceHtml}<div class="help-compare"><div class="help-weak"><h4>⚠️ 0–1 分常见失分写法（避坑提示）</h4><p>${esc(c.weakTrap)}</p></div><div class="help-strong"><h4>✅ 满分思辨拆解（${c.points.length} 个采分点）</h4><ul>${c.points.map((p, i) => `<li><strong>要点 ${i + 1}（${p.max}分）：</strong>${esc(p.text)}</li>`).join('')}</ul><div class="help-model"><strong>满分参考作答：</strong><p>${esc(c.modelAnswer)}</p></div></div></div></div>`;
  }
  if (kind === 'followup' && (Array.isArray(result.checkPairs) || Array.isArray(result.checklist))) {
    const pairs = Array.isArray(result.checkPairs)
      ? result.checkPairs
      : result.checklist.map(c => ({ q: c, a: '' }));
    return `<div class="help-card"><div class="help-check"><div class="help-evidence-head"><h4>🔍 思辨自检追问与核对答案（已在原文标红对应依据）</h4><button type="button" class="help-locate" data-action="locate-clues">🔍 在原文定位高亮</button></div><p>${esc(result.content)}</p><div class="help-qa-list">${pairs.map((item, i) => `<div class="help-qa-item"><div class="help-qa-q"><strong>❓ 追问 ${i + 1}：</strong>${esc(item.q)}</div>${item.a ? `<div class="help-qa-a"><strong>✅ 核对答案：</strong>${esc(item.a)}</div>` : ''}</div>`).join('')}</div></div></div>`;
  }
  return `<div class="help-text">${esc(result.content)}</div>`;
}
function questionCard(q, index, test = false) {
  passageTexts.set(q.id, q.text);
  const draft = storageGet(key(q.id), { answer: '', inputMode: 'typed' });
  const rows = state.history.filter(r => r.questionId === q.id && r.mode === 'teach').sort((a,b) => a.attempt - b.attempt);
  const done = !test && rows.length >= 2;
  return `<article class="question" data-id="${q.id}" data-mode="${test ? 'test' : 'teach'}"><div class="question-header"><span>题 ${String(index + 1).padStart(2,'0')} · ${esc(q.skill)}</span><span>${q.max}分${test ? ' · 独立测试' : ''}</span></div><h3>${esc(q.prompt)}</h3><div class="question-grid"><div class="passage-box"><div class="passage-title"><span>${esc(q.title)}</span><div class="passage-tools">${test ? '' : '<button type="button" class="passage-clue" data-action="clues">🔎 标出原文线索</button>'}<button type="button" class="passage-expand" data-action="expand">展开全文</button></div></div><div class="passage" tabindex="0" aria-label="${esc(q.title)}原文">${esc(q.text)}</div></div><div class="answer-area"><label for="answer-${q.id}">你的答案</label><textarea id="answer-${q.id}" maxlength="4000" placeholder="先找原文证据，再分点写出判断。也可以点击语音输入，转成文字后修改。" ${done ? 'disabled' : ''}>${esc(draft.answer)}</textarea><span class="input-note" data-draft>草稿自动保存到当前浏览器；未交卷不计成绩。</span><div class="actions"><button class="voice" data-action="voice" ${done ? 'disabled' : ''}>语音输入</button>${test ? '' : `<button class="primary" data-action="grade" ${done ? 'disabled' : ''}>${done ? '已完成两次评分' : rows.length ? '提交二次评分' : '提交AI评分'}</button>${rows.length === 1 ? '<button data-action="retry">重新口述 / 重写</button>' : ''}`}</div><span class="input-note">若浏览器不支持语音，请使用键盘麦克风听写。语音文字可编辑。</span>${test ? '' : `<div class="help-controls"><button data-help="tip">💡 技巧与答题骨架</button><button data-help="answer">📊 低分 vs 满分拆解</button><button data-help="followup">🔍 思辨自检追问</button></div><div data-help-content hidden></div><div data-feedback>${rows.map(feedback).join('')}</div>`}</div></div></article>`;
}
const STAGES = [
 { id: 'w1', days: [1, 7], label: '第1周 · Day 01–07', title: '读短抓干', focus: '删枝归纳主干、圈限定词，消灭照抄长段' },
 { id: 'w2', days: [8, 14], label: '第2周 · Day 08–14', title: '证据搭桥', focus: '抓原文指纹细节，补齐“证据→结论”因果链' },
 { id: 'w3', days: [15, 21], label: '第3周 · Day 15–21', title: '对比思辨', focus: '攻克文言同轴比较、数据边界与反驳辨析' },
 { id: 'w4', days: [22, 30], label: '第4周 · Day 22–30', title: '中考综合', focus: '跨段主旨提炼与上海中考五类文本限时输出' }
];
const dayStage = day => STAGES.find(s => day >= s.days[0] && day <= s.days[1]) || STAGES[3];
function renderRoadmap() {
 const cur = $('#stage').value;
 $('#roadmap').innerHTML = STAGES.map(s => {
   const done = state.catalog.filter(d => d.day >= s.days[0] && d.day <= s.days[1] && state.history.some(r => r.day === d.day)).length;
   const total = s.days[1] - s.days[0] + 1;
   return `<button type="button" class="roadmap-card ${cur === s.id ? 'active' : ''}" data-stage="${s.id}"><small>${s.label} · ${done}/${total}天有记录</small><strong>${s.title}</strong><span>${s.focus}</span></button>`;
 }).join('');
}
function renderCatalog() {
 const selectedGenre = $('#genre').value;
 const selectedStage = $('#stage').value;
 renderRoadmap();
 $('#catalog').innerHTML = state.catalog.filter(d => (selectedGenre === 'all' || selectedGenre === d.genre) && (selectedStage === 'all' || dayStage(d.day).id === selectedStage)).map(d => {
   const st = dayStage(d.day);
   const scored = new Set(state.history.filter(r => r.day === d.day && r.mode === 'teach').map(r => r.questionId)).size;
   const tested = new Set(state.history.filter(r => r.day === d.day && r.mode === 'daily').map(r => r.questionId)).size;
   return `<article class="course"><div class="course-top"><span class="day">DAY ${String(d.day).padStart(2,'0')} · ${st.title}</span><time>${d.date}</time></div><div class="course-meta">${esc(d.genre)}${d.weekly ? ' · 周综合测' : ''}</div><h3>${esc(d.title)}</h3><p class="course-meta">精读12′ · 教学30′ · 独测15′ · 复盘3′</p><div class="course-bottom"><span>${scored || tested ? `已练教学 ${scored}/6 · 独测 ${tested}/2` : '6道教学 + 2道独测'}</span><button data-day="${d.day}">${scored ? '继续学习' : '开始学习'} →</button></div></article>`;
 }).join('');
}
async function refreshHistory() {
  try {
    const result = await api('history');
    state.history = mergeHistory(result.rows);
    return { rows: state.history, skills: result.skills || [] };
  } catch (e) {
    state.history = loadArchive();
    throw e;
  }
}
async function initialiseWorkspace() {
  state.catalog = await api('catalog');
  try {
    await refreshHistory();
  } catch (e) {
    state.history = loadArchive();
    notice('云端记录暂时不可用，已加载本机存档（不影响阅读、练习与本地存档）。');
  }
  $('#workspace').hidden = false; renderCatalog(); view('catalog');
}
async function openLesson(day) {
 stopClock(); state.day = day; state.lesson = await api(`lesson&day=${day}`); try { await refreshHistory(); } catch { state.history = loadArchive(); }
 $('#lesson-meta').textContent = `DAY ${String(day).padStart(2,'0')} · ${state.catalog[day - 1].date}`;
 const methodAnchors={'文学阅读':'literary','说明阅读':'expository','文言阅读':'classical','古诗阅读':'poetry','非连续文本':'materials'}; $('#lesson-method-link').href='reading-methods-V4.1.html#'+(methodAnchors[state.lesson.genre]||'core');
 $('#lesson-title').textContent = state.lesson.title; $('#lesson-type').textContent = state.lesson.genre;
 $('#schedule').innerHTML = state.lesson.schedule.map(x => `<span>${esc(x.name)} ${x.minutes}分钟</span>`).join('');
 $('#questions').innerHTML = state.lesson.questions.map((q,i) => questionCard(q,i)).join('');
 $('#weekly-test').hidden = !state.catalog[day - 1].weekly;
 state.seconds = storageGet(key(`timer:${day}`),0); renderClock(); view('lesson');
}
function renderClock() { $('#elapsed').textContent = `${String(Math.floor(state.seconds/60)).padStart(2,'0')}:${String(state.seconds%60).padStart(2,'0')}`; }
async function startTest(kind) {
 stopClock(); const session = await api('start-test', { kind, day: state.day }); state.test = session;
 $('#test-title').textContent = kind === 'diagnostic' ? '4题入门诊断' : kind === 'weekly' ? `第${Math.ceil(state.day/7)}周综合测试` : `DAY ${String(state.day).padStart(2,'0')} · 陌生文本独立测试`;
 $('#test-questions').innerHTML = session.questions.map((q,i) => questionCard(q,i,true)).join(''); $('#test-feedback').innerHTML = '';
 $('#submit-test').hidden = !!session.completed;
 if(session.completed) renderTestResult(session.completed);
 view('test');
}
function renderTestResult(result) {
 $('#test-feedback').innerHTML = `<div class="feedback"><h3>本次 ${result.score} / ${result.max} 分</h3><p>请先看每个失分点，再回课程练同类能力。成绩已保存在数据库。</p></div>${result.rows.map(row => `<article class="question"><h3>${esc(row.skill)}</h3><div class="answer-copy">你的答案：${esc(row.answer)}</div>${feedback(row)}</article>`).join('')}`;
 $('#submit-test').hidden = true; $('#test-questions').querySelectorAll('textarea,button').forEach(el => el.disabled = true);
}
async function showHistory() {
  let rows = loadArchive(); let skills = [];
  try { const res = await refreshHistory(); rows = res.rows; skills = res.skills; } catch { notice('云端记录暂时不可用，当前显示本机已存档的 AI 评分记录。'); }
 $('#skills').innerHTML = skills.length ? skills.map((x,i) => `<div class="skill"><p>${esc(x.skill)}${i === 0 ? ' · 优先观察' : ''}</p><strong>${x.percent}%</strong><progress max="100" value="${x.percent}" aria-label="${esc(x.skill)}得分率"></progress><p>${x.count}题 · ${esc(x.confidence)}</p><button data-recommend="${state.catalog.find(d=>d.skills?.includes(x.skill))?.day || 1}">练同类题 →</button></div>`).join('') : '<div class="empty">还没有独立作答记录。先做入门诊断，或完成一题教学。</div>';
 $('#history').innerHTML = rows.length ? [...rows].reverse().map(row => `<details class="history-row"><summary><span>DAY ${String(row.day).padStart(2,'0')} · ${esc(row.skill)} · ${row.attempt === 2 ? '二次' : '首次'}${row.assisted ? ' · 辅助' : ''}${row.mode !== 'teach' ? ' · 测试' : ''}</span><span>${row.result.score}/${row.result.max}分 · ${new Date(row.createdAt).toLocaleString('zh-CN')}</span></summary><p class="answer-copy">${esc(row.answer)}</p>${feedback(row)}</details>`).join('') : '<div class="empty">暂无成绩。草稿和失败请求不会被当成成绩。</div>';
 view('history');
}
function saveDraft(card, inputMode) {
 const old = storageGet(key(card.dataset.id), { inputMode: 'typed' });
 storageSet(key(card.dataset.id), { answer: card.querySelector('textarea').value, inputMode: inputMode || old.inputMode });
 card.querySelector('[data-draft]').textContent = '草稿已保存到当前浏览器 · 可继续编辑';
}
function voice(card) {
 const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
 if (!Recognition) { notice('当前浏览器不支持网页语音识别。请点输入框，再使用手机/平板键盘上的麦克风听写；也可直接打字。'); card.querySelector('textarea').focus(); return; }
 if(state.recording) { stopVoice(); return; }
 const recognition = new Recognition(); recognition.lang = 'zh-CN'; recognition.continuous = true; recognition.interimResults = true;
 const textarea = card.querySelector('textarea'); const base = textarea.value; const button = card.querySelector('.voice');
 let finalText = ''; state.recording = recognition; state.recordingId = card.dataset.id;
 recognition.onstart = () => { button.textContent = '停止录音'; button.classList.add('active'); notice('正在识别普通话。说完点“停止录音”，核对文字后再提交。'); };
 recognition.onresult = event => { let interim = ''; for(let i=event.resultIndex;i<event.results.length;i++){ const text=event.results[i][0].transcript;if(event.results[i].isFinal)finalText+=text;else interim+=text;} textarea.value = `${base}${base ? '\n' : ''}${finalText}${interim}`; saveDraft(card,'voice'); };
 recognition.onerror = event => { notice(event.error === 'not-allowed' ? '麦克风权限未开放，请在浏览器设置允许，或使用键盘听写。' : '语音识别暂时不可用，已有文字已保留，请继续编辑。'); };
 recognition.onend = () => { button.textContent = '语音输入'; button.classList.remove('active'); state.recording = null; state.recordingId = null; };
 try { recognition.start(); } catch { state.recording = null; notice('未能启动语音，请使用键盘听写。'); }
}
$('#genre').addEventListener('change',renderCatalog);
$('#stage').addEventListener('change',renderCatalog);
$('#roadmap').addEventListener('click',event=>{const card=event.target.closest('[data-stage]');if(!card)return;$('#stage').value=$('#stage').value===card.dataset.stage?'all':card.dataset.stage;renderCatalog();});
$('#catalog').addEventListener('click',event=>{const button=event.target.closest('[data-day]');if(button)busy(button,()=>openLesson(Number(button.dataset.day)));});
$('#to-catalog').onclick = () => { stopClock(); renderCatalog(); view('catalog'); };
$('#diagnose').onclick = event => busy(event.currentTarget,()=>startTest('diagnostic'));
$('#daily-test').onclick = event => busy(event.currentTarget,()=>startTest('daily'));
$('#weekly-test').onclick = event => busy(event.currentTarget,()=>startTest('weekly'));
$('#teach-tab').onclick = () => view('lesson');
$('#leave-test').onclick = () => { stopVoice(); if(state.lesson)view('lesson');else view('catalog'); };
$('#timer-toggle').onclick = () => { if(state.clock){stopClock();return;}$('#timer-toggle').textContent='暂停';state.clock=setInterval(()=>{state.seconds++;renderClock();storageSet(key(`timer:${state.day}`),state.seconds);},1000); };
document.querySelectorAll('[data-view]').forEach(button=>button.onclick=()=>button.dataset.view==='history'?busy(button,showHistory):view('catalog'));
$('#questions').addEventListener('click',async event => {
 const button = event.target.closest('button'); if(!button)return; const card=button.closest('.question');if(!card)return;
 if(button.dataset.action==='expand'){const box=button.closest('.passage-box');const open=box.classList.toggle('expanded');button.textContent=open?'收起高度':'展开全文';return;}
 if(button.dataset.action==='clues'){const pEl=card.querySelector('.passage');if(pEl?.dataset.clueOn==='1'){clearPassageClues(card);return;}await busy(button,async()=>{const ck=`${card.dataset.id}:clues`;const res=helpCache.get(ck)||await api('help',{questionId:card.dataset.id,kind:'clues'});applyPassageClues(card,res.clues,{autoScroll:true});});if(pEl?.dataset.clueOn==='1')button.textContent='✓ 已标出核心线索（点此还原）';return;}
 if(button.dataset.action==='locate-clues'){const ck=`${card.dataset.id}:clues`;const res=helpCache.get(ck)||await api('help',{questionId:card.dataset.id,kind:'clues'});applyPassageClues(card,res.clues,{autoScroll:true,pulse:true});return;}
 if(button.dataset.action==='apply-scaffold'){const ta=card.querySelector('textarea');const pre=card.querySelector('.help-scaffold pre');if(!ta||!pre||ta.disabled)return;ta.value=ta.value.trim()?`${ta.value.trim()}\n\n${pre.textContent}`:pre.textContent;saveDraft(card);ta.focus();notice('已将答题骨架填入文本框，请替换省略号内容！');return;}
 if(button.dataset.action==='voice'){voice(card);return;}
 if(button.dataset.action==='retry'){stopVoice();card.querySelector('textarea').value='';card.querySelector('textarea').disabled=false;saveDraft(card);card.querySelector('textarea').focus();notice('请重新组织答案或再次口述。首次评分会保留。');return;}
 if(button.dataset.help){const box=card.querySelector('[data-help-content]');if(!box.hidden && box.dataset.kind===button.dataset.help){box.hidden=true;return;}await busy(button,async()=>{const ck=`${card.dataset.id}:${button.dataset.help}`;const result=helpCache.get(ck)||await api('help',{questionId:card.dataset.id,kind:button.dataset.help});helpCache.set(ck,result);box.innerHTML=renderRichHelpBox(button.dataset.help,result);box.className='';box.dataset.kind=button.dataset.help;box.hidden=false;if((button.dataset.help==='answer'||button.dataset.help==='followup')&&result.clues){applyPassageClues(card,result.clues,{autoScroll:true});}});return;}
 if(button.dataset.action==='grade') {
  if(state.loading)return;stopVoice();const textarea=card.querySelector('textarea');const trimmed=textarea.value.trim();if(!trimmed){notice('先说出或写出你的答案。');textarea.focus();return;}
  const cached=state.history.find(r=>r.questionId===card.dataset.id&&r.mode==='teach'&&(r.answer||'').trim()===trimmed);
  if(cached){card.querySelector('[data-feedback]').innerHTML=state.history.filter(r=>r.questionId===card.dataset.id&&r.mode==='teach').sort((a,b)=>a.attempt-b.attempt).map(feedback).join('');notice(`该答案已做过 AI 分析（${cached.result.score}/${cached.result.max} 分），已直接调取存档（0 token）。`);return;}
  const previous=state.history.filter(r=>r.questionId===card.dataset.id&&r.mode==='teach');const attempt=previous.length+1;
  state.loading=true;textarea.disabled=true;
  await busy(button,async()=>{const draft=storageGet(key(card.dataset.id),{});const row=await api('grade',{questionId:card.dataset.id,answer:trimmed,attempt,inputMode:draft.inputMode||'typed'});saveArchiveRows([row]);try{await refreshHistory();}catch{state.history=loadArchive();}card.querySelector('[data-feedback]').innerHTML=state.history.filter(r=>r.questionId===card.dataset.id&&r.mode==='teach').sort((a,b)=>a.attempt-b.attempt).map(feedback).join('');notice(`已评分 ${row.result.score}/${row.result.max}，分析结果已永久存档。`);if(attempt===1&&!card.querySelector('[data-action="retry"]')){const retry=document.createElement('button');retry.dataset.action='retry';retry.textContent='重新口述 / 重写';card.querySelector('.actions').append(retry);}},'DeepSeek逐项评分中…');
  state.loading=false;const count=state.history.filter(r=>r.questionId===card.dataset.id&&r.mode==='teach').length;textarea.disabled=count>=2;button.disabled=count>=2;button.textContent=count>=2?'已完成两次评分':count?'提交二次评分':'提交AI评分';
 }
});
$('#test-questions').addEventListener('click',event=>{const expand=event.target.closest('[data-action="expand"]');if(expand){const box=expand.closest('.passage-box');const open=box.classList.toggle('expanded');expand.textContent=open?'收起高度':'展开全文';return;}const button=event.target.closest('[data-action="voice"]');if(button)voice(button.closest('.question'));});
document.addEventListener('input',event=>{if(event.target.matches('.question textarea'))saveDraft(event.target.closest('.question'));});
$('#submit-test').onclick = event => { stopVoice();busy(event.currentTarget,async()=>{const cards=[...$('#test-questions').querySelectorAll('.question')];const answers=cards.map(c=>({id:c.dataset.id,answer:c.querySelector('textarea').value}));const empty=answers.find(a=>!a.answer.trim());if(empty){notice('请完成全部测试题后交卷。');$(`#answer-${empty.id}`).focus();return;}cards.forEach(c=>c.querySelectorAll('button,textarea').forEach(el=>el.disabled=true));try{const result=await api('submit-test',{sessionId:state.test.id,answers});saveArchiveRows(result.rows||[]);renderTestResult(result);try{await refreshHistory();}catch{state.history=loadArchive();}}catch(e){notice(e.message+' 已交卷的答案已锁定；再次点击交卷会使用首次提交内容。');} },'正在统一评分，请保持页面打开…'); };
$('#export-history').onclick = () => {const blob=new Blob([JSON.stringify({version:'4.0.0',exportedAt:new Date().toISOString(),rows:state.history},null,2)],{type:'application/json'});const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=`语文成绩_V4_${new Date().toISOString().slice(0,10)}.json`;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);};
async function updateStatus() { const s=await api('status');$('#service').classList.toggle('warn',!s.ai||s.database==='unconfigured');$('#service').textContent=`${s.ai?'DeepSeek 评分接口已配置':'DeepSeek 尚未配置，不能评分'} · ${s.database==='supabase'?'Supabase 数据库已配置':s.database==='sqlite-local'?'本地 SQLite 数据库':'数据库尚未配置'} · 原创专项训练，不等同官方阅卷`;return s; }
(async()=>{try{state.profile=storageGet('chinese-v4-profile','owen')||'owen';await Promise.all([updateStatus(),initialiseWorkspace()]);}catch(e){$('#service').textContent='学习服务暂时不可用。原站其他功能仍可从顶部返回。';notice(e.message);}})();

$('#skills').addEventListener('click',event=>{const button=event.target.closest('[data-recommend]');if(button)busy(button,()=>openLesson(Number(button.dataset.recommend)));});

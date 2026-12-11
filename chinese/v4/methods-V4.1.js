'use strict';

const SHANGHAI_TYPES = [
  {
    id: 'expository',
    aliases: ['expository', 'materials'],
    label: '现代文一 · 说明与非连续文本',
    tag: '上海中考约 18–20 分 · 靠核查拿稳分',
    examFocus: [
      '概括说明对象的核心特征与工作机制',
      '判断选项或表述是否“偷换范围、绝对化、混淆条件”',
      '结合多则材料/数据提出有针对性的改进建议'
    ],
    methodFocus: [
      '<strong>总结公式：</strong>对象 + 核心机制 + 生效条件（缺了条件就容易算错或答偏）。',
      '<strong>思辨防坑：</strong>盯紧“部分、目前、主要、在……情况下”等限定词，区分“减缓变化”和“完全消除”。',
      '<strong>多材料/图表：</strong>先看统计口径和样本是否重叠（交集必须扣除），提建议必须一一回应材料点出的瓶颈。'
    ],
    sample: '<strong>满分示范：</strong>有人说“保温袋能让冷饮更冰”，为什么不准确？——因为保温袋本身<strong>没有制冷功能</strong>（机制），它只能通过隔热层<strong>减缓内外热量交换</strong>（实际作用），从而延缓低温食物升温，且必须封口严密才有效（条件）。'
  },
  {
    id: 'literary',
    aliases: ['literary'],
    label: '现代文二 · 记叙文与散文',
    tag: '上海中考约 20–22 分 · 靠因果链拉分',
    examFocus: [
      '概括事件脉络或人物态度/心理的前后变化',
      '赏析关键句段（描写/修辞）的语境表达效果',
      '理解标题深层含义或结合全文做思辨评析'
    ],
    methodFocus: [
      '<strong>概括公式：</strong>用“起初怎样 → 遇到何事触发 → 后来心态或做法怎么变”串线，不照抄细碎动作。',
      '<strong>赏析四阶链：</strong>① 写了什么表层内容/手法 → ② <strong>人物此时真实的处境与心理变化（核心中间步，最不能省）</strong> → ③ 表达了什么情感 → ④ 照应标题或铺垫下文。',
      '<strong>思辨题防跑偏：</strong>题目问“你怎样看”，必须先站定基于原文的立场，再用文中两处细节对比作证，不脱离文本空抒情。'
    ],
    sample: '<strong>满分示范：</strong>不要只写“用细节描写生动写出了他很认真”，而要写：文中描写他<strong>反复校正旧辐条却不加价</strong>（细节），结合后文发现的空白收据（语境），写出他<strong>并非执拗拖延，而是在替学生省钱并顾全对方体面</strong>（中间心理与因果），因此前文的抱怨才显得惭愧。'
  },
  {
    id: 'classical',
    aliases: ['classical'],
    label: '文言文 · 课内外对比与思辨',
    tag: '上海中考约 14–16 分 · 同维度比才不丢分',
    examFocus: [
      '课内重要实词义项准确迁移到课外短文',
      '省略句、倒装句及关键虚词的精准直译',
      '课内 + 课外两文人物做法、观点或寓意的比较辨析'
    ],
    methodFocus: [
      '<strong>直译三动作：</strong>补出省略的主语（谁干的）→ 译准关键词与通假字（如 具/曾/衡/拂）→ 把倒装语序调顺，不硬编古人没写的话。',
      '<strong>对比题救命法则：</strong>绝不能“甲文讲……乙文讲……”各写一句了事！必须先定<strong>同一比较维度</strong>：两篇围绕同一核心词（如“忧 / 劝 / 治”），各自具体指什么、原因有何不同、共同揭示什么道理。'
    ],
    sample: '<strong>满分示范：</strong>比较《杞人忧天》与《生于忧患》中“忧”的不同——两文虽都谈“忧”，但性质相反：前者讽刺对“天崩地坠”等<strong>虚妄之事的盲目空忧</strong>（无实据、纯自扰）；后者强调面对<strong>真实磨难与国家危机时的警觉担当</strong>（居安思危、逆境造就人才）。'
  },
  {
    id: 'poetry',
    aliases: ['poetry'],
    label: '古诗词鉴赏 · 画面与情感推导',
    tag: '上海中考约 4–6 分 · 靠客观画面落点',
    examFocus: [
      '用白话概括诗句描绘的画面或场景变化',
      '赏析诗眼（某个动词或形容词）的表达效果',
      '由景物、动作推导出诗人的真实情感与志向'
    ],
    methodFocus: [
      '<strong>画面概括：</strong>老实串出“时间/地点 + 景物 + 人物动作”，不要把诗里没写的情节脑补进去。',
      '<strong>炼字+思辨：</strong>先把字在诗里的本来画面说准，再说明这个动作或状态<strong>反衬或凸显</strong>了人物什么心情，最后结合题目、注释点明主旨。'
    ],
    sample: '<strong>满分示范：</strong>“归客未言行路苦，先扶邻叟过苔痕”——前句先用“未言”压住自身奔波劳顿，后句立刻接“先扶”这一动作，通过先人后己的行动反差，写出归乡游子朴实温厚的善意。'
  }
];

const DEMO_CASES = [
  {
    id: 'demo1',
    badge: '示范 01 · 现代文“压缩主干 + 赏析补因果”',
    title: '读下面片段，回答：文段结尾“灯光照住路口凹坑”这一细节有什么表达作用？（3分）',
    segments: [
      { text: '①起初我赶时间，嫌门口修车摊陈师傅补胎手续太慢，认为多出的工序全是折腾。', type: 'plain' },
      { text: '②直到看见他账本里夹着写有“学生，先骑走”的空白收据，', type: 'core' },
      { text: '才明白', type: 'logic' },
      { text: '那些慢动作是在为学生省钱、留体面。', type: 'core' },
      { text: '③临走时，暮色已深，路旁的行道树影子拉得很长，街角刚好走过几个放学的中学生。', type: 'plain' },
      { text: '④陈师傅没有急着收拾工具，而是伸手把工作灯转向路口，让光圈恰好照住我车轮前方那一块低洼凹坑。', type: 'core' }
    ],
    weak: '<strong>0–1 分常见写法（只贴标签、缺因果链）：</strong><br>这里用了细节描写，生动形象地写出了陈师傅很细心、非常关心我，表达了我对他的感激之情，照应了文章标题。',
    strong: '<strong>3 分满分思辨写法（事实 + 心理处境 + 深层作用）：</strong><br>① <strong>紧扣动作细节：</strong>结尾写他临别特地把灯转向路口凹坑，不言自明地替骑车人消除隐患（1分）；<br>② <strong>补出前后心境反差：</strong>与前文“我嫌他慢”形成对照，印证他一向的细致与替他人着想，并非做表面功夫（1分）；<br>③ <strong>点明主旨升华：</strong>使“我”从怨怪转为主动反思，照应标题“最后一盏灯”，凸显朴素善意的温暖力量（1分）。'
  },
  {
    id: 'demo2',
    badge: '示范 02 · 文言文“同维度对比思辨”（救回 0 分题）',
    title: '《杞人忧天》与《生于忧患，死于安乐》都写到“忧”，两者内涵有什么本质区别？（3分）',
    segments: [
      { text: '【甲】杞国有人忧天地崩坠，身亡所寄，废寝食者。', type: 'core' },
      { text: '……晓之者曰：“天，积气耳，亡处亡气。若屈伸呼吸，终日在天中行止，奈何忧崩坠乎？”', type: 'plain' },
      { text: '【乙】故天将降大任于是人也，必先苦其心志……', type: 'plain' },
      { text: '然后知生于忧患而死于安乐也。', type: 'core' }
    ],
    weak: '<strong>0 分常见写法（各说各话，未建同一比较维度）：</strong><br>甲文写了杞国人整天担心天塌下来睡不着觉，别人去劝他；乙文写了人要经历很多苦难才能成才，最后说出“生于忧患而死于安乐”。<br><em>阅卷判定：只各自复述文意，没有回答“两者的本质区别”在哪里。</em>',
    strong: '<strong>3 分满分思辨写法（先立同一把尺子，再分点对比）：</strong><br>① <strong>共同维度点题：</strong>两文虽都涉及“忧”，但所“忧”的对象、真实性与意义截然不同（1分）；<br>② <strong>析甲之“忧”：</strong>杞人之“忧”针对天地崩塌等<strong>没有现实依据的虚幻之患</strong>，是庸人自扰、消耗精力（1分）；<br>③ <strong>析乙之“忧”：</strong>《生于忧患》之“忧”针对<strong>真实的困境、苦难与国家危机</strong>，旨在警醒人们磨炼意志、居安思危，逆境方能成才与保国（1分）。'
  }
];

function renderTypeTabs() {
  const tabsEl = document.getElementById('type-tabs');
  const contentEl = document.getElementById('type-content');
  if (!tabsEl || !contentEl) return;

  let activeId = resolveInitialType();

  function draw() {
    const current = SHANGHAI_TYPES.find(t => t.id === activeId) || SHANGHAI_TYPES[0];
    tabsEl.innerHTML = SHANGHAI_TYPES.map(t => (
      `<button type="button" role="tab" aria-selected="${t.id === current.id}" class="type-tab ${t.id === current.id ? 'active' : ''}" data-type="${t.id}">${t.label}</button>`
    )).join('');

    contentEl.innerHTML = `
      <div class="type-head">
        <h3>${current.label}</h3>
        <span class="type-tag">${current.tag}</span>
      </div>
      <div class="type-grid">
        <div class="type-box">
          <h4>上海中考重点考什么</h4>
          <ul>${current.examFocus.map(item => `<li>${item}</li>`).join('')}</ul>
        </div>
        <div class="type-box">
          <h4>归纳总结与思辨拿分抓手</h4>
          <ul>${current.methodFocus.map(item => `<li>${item}</li>`).join('')}</ul>
        </div>
      </div>
      <div class="type-example">${current.sample}</div>
    `;
  }

  tabsEl.addEventListener('click', event => {
    const btn = event.target.closest('[data-type]');
    if (!btn) return;
    activeId = btn.dataset.type;
    draw();
  });

  window.addEventListener('hashchange', () => {
    const next = resolveInitialType();
    if (next !== activeId) {
      activeId = next;
      draw();
    }
  });

  draw();
}

function resolveInitialType() {
  const hash = window.location.hash.replace('#', '');
  const matched = SHANGHAI_TYPES.find(t => t.aliases.includes(hash));
  return matched ? matched.id : SHANGHAI_TYPES[0].id;
}

function renderDemos() {
  const listEl = document.getElementById('demo-list');
  if (!listEl) return;

  const state = {};
  DEMO_CASES.forEach(item => {
    state[item.id] = { highlight: false, compare: false, draft: '' };
  });

  function renderOne(item) {
    const st = state[item.id];
    const passageHtml = item.segments.map(seg => {
      if (!st.highlight) return seg.text;
      if (seg.type === 'core') return `<mark class="core">${seg.text}</mark>`;
      if (seg.type === 'logic') return `<mark class="logic">${seg.text}</mark>`;
      return `<span style="opacity:.45">${seg.text}</span>`;
    }).join('');

    return `
      <article class="demo-card" data-demo="${item.id}">
        <div class="demo-top">
          <span class="demo-badge">${item.badge}</span>
        </div>
        <h3>${item.title}</h3>
        <div class="demo-passage">${passageHtml}</div>
        <div class="demo-controls">
          <button type="button" class="demo-btn ${st.highlight ? 'active' : ''}" data-act="highlight">
            ${st.highlight ? '✓ 已标出核心主干（点此还原）' : '第1步：标出主干与因果词，淡化废话'}
          </button>
          <button type="button" class="demo-btn ${st.compare ? 'active' : ''}" data-act="compare">
            ${st.compare ? '收起低分 vs 满分对比' : '第2步：看低分写法 vs 满分思辨对照'}
          </button>
        </div>
        <textarea class="demo-input" data-act="draft" placeholder="可选：自己先用 1—2 句话写下核心判断与依据，再点上面第2步核对…">${escapeHtml(st.draft)}</textarea>
        ${st.compare ? `
          <div class="demo-compare">
            <div class="weak-box">${item.weak}</div>
            <div class="strong-box">${item.strong}</div>
          </div>
        ` : ''}
      </article>
    `;
  }

  function drawAll() {
    listEl.innerHTML = DEMO_CASES.map(renderOne).join('');
  }

  listEl.addEventListener('click', event => {
    const btn = event.target.closest('[data-act]');
    if (!btn) return;
    const card = btn.closest('[data-demo]');
    if (!card) return;
    const id = card.dataset.demo;
    const act = btn.dataset.act;
    if (act === 'highlight') state[id].highlight = !state[id].highlight;
    if (act === 'compare') state[id].compare = !state[id].compare;
    drawAll();
  });

  listEl.addEventListener('input', event => {
    const ta = event.target.closest('textarea[data-act="draft"]');
    if (!ta) return;
    const card = ta.closest('[data-demo]');
    if (card) state[card.dataset.demo].draft = ta.value;
  });

  drawAll();
}

function escapeHtml(text) {
  return String(text || '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

renderTypeTabs();
renderDemos();

if (['#literary', '#expository', '#classical', '#poetry', '#materials'].includes(window.location.hash)) {
  const typesEl = document.getElementById('types');
  if (typesEl) typesEl.scrollIntoView({ behavior: 'smooth' });
}

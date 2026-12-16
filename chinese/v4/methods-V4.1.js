'use strict';

const SHANGHAI_TYPES = [
  {
    id: 'expository',
    aliases: ['expository'],
    demoId: 'demo-expository',
    label: '现代文一 · 说明文',
    tag: '上海中考约 14–18 分 · 抓机制与限定条件',
    examFocus: [
      '概括说明对象的核心特征与工作机制',
      '判断选项或表述是否“偷换范围、绝对化、混淆因果与条件”',
      '分析某段（举例子/作比较/列数字）说明方法的表达作用'
    ],
    methodFocus: [
      '<strong>总结公式：</strong>对象 + 核心机制 + 生效条件（缺了条件就容易答偏）。',
      '<strong>思辨防坑（四错口诀）：</strong>做选择题和判断题专查<strong>绝对词、强加因果、扩大范围、无中生有</strong>，盯紧“部分、目前、在……情况下”等限定词。',
      '<strong>说明方法题：</strong>先点明方法，再写出说明了对象<strong>具体哪一项特征/原理</strong>，不背“生动形象、准确严密”空话。'
    ],
    sample: '<strong>满分示范：</strong>有人说“保温袋能让冷饮更冰”，为什么不准确？——因为保温袋本身<strong>没有制冷功能</strong>（机制），它只能通过隔热层<strong>减缓内外热量交换</strong>（实际作用），从而延缓低温食物升温，且必须封口严密才有效（条件）。'
  },
  {
    id: 'materials',
    aliases: ['materials'],
    demoId: 'demo-materials',
    label: '非连续性文本 · 多材料/图表',
    tag: '上海中考高频题 · 查数据交集与硬边界',
    examFocus: [
      '从多则材料或表格中提取指定条件（时间/人数/预算/安全红线）',
      '识破调查数据陷阱（重复勾选交集、分母人数不同、抽样偏差）',
      '针对材料点出的瓶颈提出可落地的改进建议'
    ],
    methodFocus: [
      '<strong>数据核对：</strong>两项相加先查是否有重叠（总数 = 甲 + 乙 - 交集），对比总量先看人均分母是否一致。',
      '<strong>反驳题顺序：</strong>先亮明立场（不同意/不合理）→ 再摆出具体算式或材料原话限制 → 最后指出真实结论。',
      '<strong>提建议：</strong>必须一一回应材料中的真实短板（调时段、分批次、补人力），不说“加强宣传”类空话。'
    ],
    sample: '<strong>满分示范：</strong>“36 人选周六、24 人选周二四午休，所以共有 60 人愿意参加”对不对？——不对。因为其中 <strong>18 人两项都勾了</strong>（重叠交集），实际有意愿人数为 36 + 24 - 18 = <strong>42 人</strong>，且未统计其他班级。'
  },
  {
    id: 'literary',
    aliases: ['literary'],
    demoId: 'demo-literary',
    label: '现代文二 · 记叙文与散文',
    tag: '上海中考约 20–22 分 · 靠因果链拉分',
    examFocus: [
      '概括事件脉络或人物态度/心理的前后变化',
      '赏析关键句段（描写/修辞）的语境表达效果',
      '理解标题深层含义或结合全文做思辨评析'
    ],
    methodFocus: [
      '<strong>概括公式（三词骨架）：</strong>圈出<strong>人物 + 事件 + 处境</strong>，用“起初怎样 → 遇到何事触发 → 后来心态或做法怎么变”串线，不照抄细碎动作。',
      '<strong>反常读文法（提分核心）：</strong>找到反常处 → 对比常理 → 分析背后的情感或主旨，写清<strong>人物此时真实的处境与心理变化</strong>，不干巴巴写“很感人”。',
      '<strong>思辨题防跑偏：</strong>题目问“你怎样看”，必须先站定基于原文的立场，再用文中两处细节对比作证，不脱离文本空抒情。'
    ],
    sample: '<strong>满分示范：</strong>不要只写“用细节描写生动写出了他很认真”，而要写：文中描写他<strong>反复校正旧辐条却不加价</strong>（细节），结合后文发现的空白收据（语境），写出他<strong>并非执拗拖延，而是在替学生省钱并顾全对方体面</strong>（中间心理与因果），因此前文的抱怨才显得惭愧。'
  },
  {
    id: 'classical',
    aliases: ['classical'],
    demoId: 'demo-classical',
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
    demoId: 'demo-poetry',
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
    id: 'demo-expository',
    badge: '示范 01 · 说明文“机制 + 限定条件边界”',
    title: '读下面说明文片段，回答：有人认为“只要铺设海绵透水砖，城市主干道就再也不会积水”，请结合原文说明理由。（3分）',
    segments: [
      { text: '①透水铺装改变的不是单一材料名称，而是通过级配碎石层为雨水腾出连续互通的地下渗流通道。', type: 'plain' },
      { text: '②但实验表明，只要表层微隙被路面尘土、落叶残渣堵塞，透水速率就会大幅下降，', type: 'core' },
      { text: '并非一劳永逸。', type: 'logic' },
      { text: '③此外，若是重载货车频繁碾压的主干道，盲目追求高孔隙率会导致路面结构提前碎裂；', type: 'core' },
      { text: '而', type: 'logic' },
      { text: '在地下水位极浅或原状土层几乎不透水的重黏土地段，雨水也无法无限向下渗排。', type: 'core' }
    ],
    weak: '<strong>0–1 分常见写法（只喊口号、漏掉限定条件）：</strong><br>这种说法不对。因为透水砖也有缺点，如果遇上暴雨或者车太重，路面还是会积水，所以不能完全防积水。',
    strong: '<strong>3 分满分思辨写法（先定立场 + 逐条扣原文限制条件）：</strong><br>① <strong>明确立场：</strong>该说法过于绝对，不正确（0.5分）；<br>② <strong>维护与荷载边界：</strong>表层孔隙一旦被尘土、落叶堵塞，透水率会大幅下降，且重载主干道盲目提高孔隙率会导致路面碎裂（1.5分）；<br>③ <strong>地质边界：</strong>若当地地下水位极浅或土层为不透水重黏土，下渗同样受阻，仍会积水（1分）。'
  },
  {
    id: 'demo-materials',
    badge: '示范 02 · 非连续性文本“数据交集 + 刚性红线反驳”',
    title: '读下面两则材料，回答：筹备组称“36+24 证明全年级 60 人都支持，应选能容 40 人的方案甲”，请用事实反驳。（3分）',
    segments: [
      { text: '【材料一 · 摸底调查】组织者在初二（1）（3）班共调查 60 人：36 人勾选“周六上午方便”，24 人勾选“周二、周四午休方便”。', type: 'plain' },
      { text: '经交叉复核，其中有 18 名同学在两个选项里都打了勾。', type: 'core' },
      { text: '【材料二 · 场地与安全配比】周六上午场地空闲，但家长志愿者最多只能来 2 位；', type: 'plain' },
      { text: '按安全上限每位老师至多照看 10 名学生，周六现场安全指导上限为 20 人（方案甲单场 40 人、方案乙单场 20 人）。', type: 'core' }
    ],
    weak: '<strong>0–1 分常见写法（只复述结论，没算交集也没抓安全人数红线）：</strong><br>不同意。因为 36 加 24 算得不对，有些人两个都选了，而且周六老师人手不够，方案甲人太多太挤了。',
    strong: '<strong>3 分满分思辨写法（算式核查 + 刚性红线对照）：</strong><br>① <strong>拆穿数据重叠误区：</strong>36 与 24 存在 18 人重复勾选，实际有意愿人数为 36+24-18=<strong>42 人</strong>（并非 60 人），且仅调研了两个班，不能代表全年级（1.5分）；<br>② <strong>对照安全配比红线：</strong>周六仅有 2 位志愿者，按每人至多照看 10 人的安全上限，现场最多只能接待 <strong>20 人</strong>，方案甲的 40 人容量已严重超出安全红线，应选单场 20 人的方案乙（1.5分）。'
  },
  {
    id: 'demo-literary',
    badge: '示范 03 · 现代文二（记叙文）“压缩主干 + 赏析补因果”',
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
    strong: '<strong>3 分满分思辨写法（反常链 + 答案溯源三层级）：</strong><br>① <strong>基础层 · 溯源原文第④句：</strong>结尾写他临别特地把灯转向路口凹坑，不言自明地替骑车人消除隐患（1分）；<br>② <strong>提分层 · 对比常理找反差：</strong>常理天黑急着收摊，他却借第②句“空白收据”与此处照灯印证一贯的替人着想，反衬前文“我嫌他慢”（1分）；<br>③ <strong>拉分层 · 点出作者意图：</strong>使“我”从怨怪转为主动反思，照应标题“最后一盏灯”，凸显朴素善意护人安全与体面的力量（1分）。'
  },
  {
    id: 'demo-classical',
    badge: '示范 04 · 文言文“同维度对比思辨”（救回 0 分题）',
    title: '《杞人忧天》与《生于忧患，死于安乐》都写到“忧”，两者内涵有什么本质区别？（3分）',
    segments: [
      { text: '【甲】杞国有人忧天地崩坠，身亡所寄，废寝食者。', type: 'core' },
      { text: '……晓之者曰：“天，积气耳，亡处亡气。若屈伸呼吸，终日在天中行止，奈何忧崩坠乎？”', type: 'plain' },
      { text: '【乙】故天将降大任于是人也，必先苦其心志……', type: 'plain' },
      { text: '然后知生于忧患而死于安乐也。', type: 'core' }
    ],
    weak: '<strong>0 分常见写法（各说各话，未建同一比较维度）：</strong><br>甲文写了杞国人整天担心天塌下来睡不着觉，别人去劝他；乙文写了人要经历很多苦难才能成才，最后说出“生于忧患而死于安乐”。<br><em>阅卷判定：只各自复述文意，没有回答“两者的本质区别”在哪里。</em>',
    strong: '<strong>3 分满分思辨写法（先立同一把尺子，再分点对比）：</strong><br>① <strong>共同维度点题：</strong>两文虽都涉及“忧”，但所“忧”的对象、真实性与意义截然不同（1分）；<br>② <strong>析甲之“忧”：</strong>杞人之“忧”针对天地崩塌等<strong>没有现实依据的虚幻之患</strong>，是庸人自扰、消耗精力（1分）；<br>③ <strong>析乙之“忧”：</strong>《生于忧患》之“忧”针对<strong>真实的困境、苦难与国家危机</strong>，旨在警醒人们磨炼意志、居安思危，逆境方能成才与保国（1分）。'
  },
  {
    id: 'demo-poetry',
    badge: '示范 05 · 古诗词鉴赏“意象画面 + 炼字推情感”',
    title: '读王湾《次北固山下》颔联，赏析“潮平两岸阔，风正一帆悬”的表达效果。（3分）',
    segments: [
      { text: '客路青山外，行舟绿水前。', type: 'plain' },
      { text: '潮平两岸阔，风正一帆悬。', type: 'core' },
      { text: '海日生残夜，江春入旧年。', type: 'plain' },
      { text: '乡书何处达？归雁洛阳边。', type: 'plain' }
    ],
    weak: '<strong>0–1 分常见写法（只会硬翻译 + 空贴“热爱自然”）：</strong><br>潮水涨平了，两岸显得很宽阔，顺风的时候船帆高高挂起，生动形象地写出了江面的壮丽景色，表达了作者对大自然的热爱之情。',
    strong: '<strong>3 分满分思辨写法（画面定景 + 炼字反衬心境）：</strong><br>① <strong>落准画面：</strong>春潮上涨几乎与岸齐平，江面视野豁然开朗；和风顺吹，白帆端端正正地高悬江面（1分）；<br>② <strong>抓准诗眼：</strong>“阔”字写出江天辽阔的大境，“悬”字传神写出风平浪静时行船的平稳安详（1分）；<br>③ <strong>景中见情：</strong>以大景配小舟，既展现旅途开阔明朗之境，也流露出诗人羁旅途中的豪迈与乐观胸襟（1分）。'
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
      <div class="type-example">${current.sample} <a href="#${current.demoId}" style="display:inline-block;margin-left:8px;color:#dc2626;font-weight:700;text-decoration:underline">查看下方对应示范题 ↓</a></div>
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
      <article class="demo-card" id="${item.id}" data-demo="${item.id}">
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
    if (act === 'compare') {
      state[id].compare = !state[id].compare;
      if (state[id].compare) state[id].highlight = true;
    }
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

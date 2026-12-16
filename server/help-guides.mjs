const LOGIC_WORDS = [
  '然而', '但是', '不过', '可是', '直到', '于是', '因此', '所以', '原来',
  '反而', '却', '不仅', '而且', '一旦', '只要', '如果', '虽然', '尽管',
  '可见', '其实', '事实上', '实际上', '相反', '另一方面', '首先', '其次',
  '然则', '遂', '乃', '故', '俄而', '唯独', '偏偏', '恰恰'
];

const CN_CIRCLED = '①②③④⑤⑥⑦⑧⑨⑩';

function extractBigrams(text) {
  const clean = String(text || '').replace(/[^\u4e00-\u9fff0-9a-zA-Z]/g, '');
  const set = new Set();
  for (let i = 0; i < clean.length - 1; i++) {
    set.add(clean.slice(i, i + 2));
  }
  return set;
}

function parseMentionedParaMarkers(prompt) {
  const markers = [];
  for (const ch of CN_CIRCLED) {
    if (prompt.includes(ch)) markers.push(ch);
  }
  for (const tag of ['材料一', '材料二', '材料三', '材料四', '【甲】', '【乙】', '首联', '颔联', '颈联', '尾联', '上片', '下片']) {
    if (prompt.includes(tag)) markers.push(tag);
  }
  return markers;
}

export function extractQuestionClues(q) {
  const lines = String(q.text || '').split('\n').filter(Boolean);
  const queryText = `${q.prompt} ${q.points.map(p => p.text).join(' ')} ${q.answer || ''}`;
  const queryBigrams = extractBigrams(queryText);
  const paraMarkers = parseMentionedParaMarkers(q.prompt || '');
  const quotedTerms = [...queryText.matchAll(/[“「]([^”」]{2,24})[”」]/g)].map(m => m[1]);

  const candidates = [];
  let seq = 0;
  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    if (line.startsWith('【注释】') || line.startsWith('【来源】')) continue;
    if (/^材料[一二三四五六七八九十0-9]+【/.test(line) && line.length < 40) continue;
    const lineHasMarker = paraMarkers.some(m => line.includes(m) || (li > 0 && lines[li - 1].includes(m)));
    const parts = line.split(/(?<=[。！？；])/).map(s => s.trim()).filter(s => s.length >= 4);
    for (const s of parts) {
      const bi = extractBigrams(s);
      let overlap = 0;
      for (const b of bi) {
        if (queryBigrams.has(b)) overlap++;
      }
      const norm = overlap / Math.max(4, Math.sqrt(s.length));
      const markerBonus = lineHasMarker ? 1.8 : 0;
      const quoteBonus = quotedTerms.some(t => s.includes(t)) ? 2.2 : 0;
      candidates.push({ sentence: s, score: norm + markerBonus + quoteBonus, seq: seq++ });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  const pickCount = Math.min(4, Math.max(2, Math.ceil(candidates.length * 0.25)));
  const sentences = candidates
    .slice(0, pickCount)
    .filter(c => c.score > 0.35)
    .sort((a, b) => a.seq - b.seq)
    .map(c => c.sentence);
  const foundLogic = LOGIC_WORDS.filter(w => String(q.text || '').includes(w));

  return {
    sentences,
    logicWords: foundLogic.slice(0, 14)
  };
}

const SKILL_TEMPLATES = {
  信息概括: {
    steps: [
      '先圈出“人物 + 事件 + 处境”三类词摸清骨架，划掉形容词、背景描写和举例，只保留核心变化。',
      '若有多段讲同一层意思，必须合并同类项，不要整句照抄原文描写。'
    ],
    scaffold: '① 起初/原因：……\n② 转折/核心发现：……\n③ 后来/最终变化：……',
    weakTrap: '直接从原文抄了两三行长描写（如动作、天气或外貌细节），看似写得很满，却漏了“起初误解 → 发现证据 → 态度变化”的关键主干，通常只给 1 分。',
    checks: ['有没有删掉修饰细节，用自己的话压出主干？', '题目问到的几个时间/阶段节点是否全部覆盖？', '有没有把两句重复的意思精简合并？']
  },
  证据推理: {
    steps: [
      '先用“反常读文法”找不合常理的动作、细节或对比反差（作者用力之处）。',
      '补全“找到反常处（原文证据） → 对比常理（为什么反常） → 推出背后的情感或主旨（结论）”。'
    ],
    scaffold: '① 原文具体依据：文中写……\n② 因果推导（为什么）：这表明当时……\n③ 得出结论：因此……',
    weakTrap: '只甩出一句空洞结论（如“因为他很负责 / 很善良”），没有点出原文具体动作或细节凭据，且跳过“为什么这个动作能推出该结论”的中间步。',
    checks: ['判断后面是否紧跟着原文具体事实或细节？', '“事实 → 结论”之间那半句因果解释写出来了吗？', '有没有回应题干设定的具体问法？']
  },
  词句赏析: {
    steps: [
      '先指明手法/词性（比喻、动作描写、神态对比、动词炼字等）及表层写出了什么画面。',
      '必写核心中间步：结合上下文处境，写清这句话表现了人物当时怎样的心理或反衬了什么变化。',
      '点出对情感主题或前后对比的作用。'
    ],
    scaffold: '① 写法与表层：运用……（手法/动词），写出了……\n② 语境心理/反差（必写）：表现人物当时……（心理/处境变化）\n③ 深层作用：凸显/衬托了……',
    weakTrap: '“这里用了细节/比喻描写，生动形象地写出了人物品质很高尚，表达了我对他的感激之情。”——空套术语、没结合具体语境心理变化，一般仅得 0–1 分。',
    checks: ['除了说“生动形象”，有没有结合具体词语解释怎么好？', '人物此时的真实心理或前后反差写出来了吗？', '联系到文章中心或前后文了吗？']
  },
  结构作用: {
    steps: [
      '从“内容上（写了什么实情、揭示/补充了什么）”和“结构上（伏笔/照应/转折推动）”两头作答。',
      '切忌只背“设置悬念、埋下伏笔”空套话，必须指明具体照应了后文哪一件事。'
    ],
    scaffold: '① 内容上：交代/揭示了……（具体实情与人物特点）\n② 结构上：为后文……（具体情节）作伏笔 / 与前文……（或标题）形成照应。',
    weakTrap: '千篇一律套用“设置悬念，吸引读者阅读兴趣，为下文做铺垫，升华主旨”，完全不指出到底和下文哪一处情节具体挂钩。',
    checks: ['内容层有没有点出该段揭示的具体原因或情感？', '结构层有没有写明具体照应或推动了哪一段哪件事？']
  },
  标题理解: {
    steps: [
      '先落回文章中真实存在的物体、事件或字面意思（表层含义）。',
      '再结合文章结尾议论或主旨句，提炼它的象征意味、人物品质或人生哲理（深层含义）。'
    ],
    scaffold: '① 表层含义：实指文中……（具体事物/事件）\n② 深层含义：象征/喻指……（人物精神、处世道理或情感主题）',
    weakTrap: '只解释字面意思（如“就是一盏修车灯”），或完全抛开文中实物只空谈人生大词，遗漏两层之间由实入虚的联系。',
    checks: ['表层实体含义写准确了吗？', '深层象征/主旨含义结合结尾段提炼清楚了吗？']
  },
  比较判断: {
    steps: [
      '千万不要“甲写了……，乙写了……”各自复述一遍（这样往往 0 分）！',
      '必须先立一个共同比较轴（共同话题/相同处），再分点对比两者的本质差异或理由，反驳题要先亮明确立场。'
    ],
    scaffold: '① 明确立场 / 共同维度：……（不同意 / 两文均围绕……展开）\n② 前者 / 甲方核心依据：……\n③ 后者 / 乙方本质差异（或反驳理由）：……',
    weakTrap: '只把两篇材料或两个观点各自抄一遍，没有在同一把尺子上对比“相同点与本质差异”，或反驳题不敢先亮明立场态度。',
    checks: ['有没有先立出同一把比较尺子（共同维度）或明确立场？', '两方的区别是否一一对应，而不是自说自话？', '反驳是否引用了原文事实/条件来拆穿对方？']
  },
  说明方法: {
    steps: [
      '精准判定方法（作比较、列数字、打比方、举例子）。',
      '必须写出该方法在当前段落具体对比/量化了什么结果，以及说明了对象的什么科学特点（或境界限制）。'
    ],
    scaffold: '① 运用了……说明方法；\n② 具体对比/量化呈现了……（原文数字或差异结果）；\n③ 科学有力地说明了……（核心特点/局限）。',
    weakTrap: '“使用了列数字、作比较的说明方法，使说明更加准确、直观、有说服力。”——只背套话，不写数字和比较到底证实了什么原理差距，会丢一半以上分。',
    checks: ['说明方法名称判断准确吗？', '把文中对比的两个对象或具体数字差异写进答案了吗？', '说明的科学道理/原理结论落到位了吗？']
  },
  证据边界: {
    steps: [
      '回原文专找“限定条件词”（仅、部分、恒温下、前提是、一旦……就失效），按四错口诀排查“绝对词、强加因果、扩大范围、无中生有”。',
      '拆解题目结论为什么不能成立：指出它触犯了四错中的哪一条。'
    ],
    scaffold: '① 该说法不成立/有漏洞；\n② 原文明确限定了条件/范围：……；\n③ 若脱离该条件（如温度变化/对象不同/统计口径错位），就会导致……',
    weakTrap: '跟着错误说法顺着答“有点道理，不过还要注意……”，或者只泛泛说“说法太绝对”，没有指出原文具体哪条限定条件或哪个数据分母被偷换。',
    checks: ['是否明确指出了“不成立/不能推出”？', '引用了原文哪一个具体的条件限制、温度/人群边界或统计基数？']
  },
  语言准确: {
    steps: [
      '先表态“不能删去/替换”。',
      '解释该词在本句中的精确限定含义（时间/范围/频率/推测/大部分而非全部）。',
      '对比“删去或改换后意思会怎样夸大或失真”，最后点明体现说明语言的严谨客观。'
    ],
    scaffold: '① 不能删/改。\n② “____”一词表示……（限定范围/程度/推测），符合……（客观事实）。\n③ 若删去/改为“……”，就变成……，过于绝对且与实际不符，体现说明文语言严谨性。',
    weakTrap: '只写“不能删，删了就不准确了，体现了说明文语言的准确性和严密性”——没有结合具体物理/生物事实对比“删前与删后语义变化”，最多得 1 分。',
    checks: ['明确表态“不能删”了吗？', '解释清了删改前后的实际语义差别与客观事实原因了吗？']
  },
  实词理解: {
    steps: [
      '调动课内熟悉篇目的相同字义，再代回当前句子看语序和上下文逻辑是否顺畅。',
      '留意常见古今异义（如妻子、无论、谢）、通假字（衡/亡/惠/直）和词类活用（名词作动词如“笔”）。'
    ],
    scaffold: '① 先写出最核心准确的现代单字/双字释义；\n② 遇通假先标“同‘某字’，意为……”；\n③ 整句默读验证是否通顺。',
    weakTrap: '直接拿现代汉语字面意思硬猜（如把“谢”猜成感谢而非道歉，把“走”猜成走路而非跑，把“无论”猜成不管而非更不必说）。',
    checks: ['有没有排查通假字、古今异义与词类活用？', '把你写的词义放回原句读一遍通顺吗？']
  },
  翻译: {
    steps: [
      '逐字落实关键词，一个不能省；先补出句首或中间省略的主语（如谁对谁说）。',
      '调顺宾语前置/状语后置等特殊语序，保留反问/感叹语气（如“何遽”“耳”“焉”）。'
    ],
    scaffold: '先按词组切开逐个对译：\n前面补主语（谁）+ 关键词精准直译 + 末尾语气词保留。',
    weakTrap: '只靠大意意译，漏掉了核心采分虚实词（如“向”“以”“微”“虽”“乃”）或丢掉省略的主语，导致 3 分只拿 1 分。',
    checks: ['句中每一个关键实词、虚词（乃/以/虽/故/唯）都译出来了吗？', '省略的主语或宾语括号补齐了吗？', '反问、感叹语气还原准确了吗？']
  },
  炼字: {
    steps: [
      '先说清这个字原本的字面意义或修辞效果（拟人、化静为动、数量对比）。',
      '结合诗句描绘具体画面动态，再写出它凸显了景物什么特征或诗人什么真情。'
    ],
    scaffold: '① “____”字本义/手法是……；\n② 生动写出……（具体画面动态与景物特征）；\n③ 从而传达出诗人……（情感/心境/志向）。',
    weakTrap: '只背“这个字非常生动传神，写出了风景很美，表达了作者对大自然的热爱之情”，既没解释字义画面，也没对准诗人特定身世心情。',
    checks: ['说清这个字在句中的具体动作/状态画面了吗？', '结合全诗主题与注释情感落到位了吗？']
  },
  画面描述: {
    steps: [
      '把诗句里的每一个核心意象（时间、地点、景物、人物动作）按空间顺序串成连贯白话。',
      '加上恰当修饰语展现意境氛围（开阔/孤寂/生机），但绝不能编造诗里完全没有的情节。'
    ],
    scaffold: '在……（时间/环境）中，……（景物形态）……；人物正……（动作），整幅画面透出……（氛围意境）。',
    weakTrap: '直接用同义古文词硬翻两句（半文不白），或者只漏译其中半句，没有构成完整鲜活的视觉画面与意境总结。',
    checks: ['诗句里提到的所有景物和动作一个都没漏吗？', '有没有用流畅优美的现代白话写出画面氛围？']
  },
  情感理解: {
    steps: [
      '结合题目、注释（被贬/战乱/客游/辞官）先定下情感主调，防误判。',
      '抓出诗中一正一反、景与情之间的联系（如乐景衬哀、逆境转豁达），用诗句原意作证。'
    ],
    scaffold: '① 结合处境背景，诗句流露出……（第一层感情）；\n② 同时又寄托/升华了……（如不屈/豁达/思乡兼济世情怀），体现……',
    weakTrap: '看见“愁”“白发”“泪”就一律写“诗人无比绝望消沉”，看不出背后忠贞报国、哀而不伤或愈挫愈奋的复杂情感层次。',
    checks: ['有没有结合注释背景理解情感？', '有没有看出诗人矛盾心理或高昂豁达的一面（不止单一贴悲惨标签）？']
  },
  信息提取: {
    steps: [
      '带着题干设定的具体指标（人数、时长、费用、规则红线），回各则材料定位原始数字与限定词。',
      '先做简单四则/人均/交集核算，再按同一维度列出对比清单。'
    ],
    scaffold: '① 指标一 / 方案甲表现：……\n② 指标二 / 方案乙表现：……\n③ 核对冲突/红线差距：……',
    weakTrap: '只摘抄材料里最显眼的一两个数字，漏看后面的“前提条件（如人数基数差 4 倍、含 4 天停水、必须半幅通行）”，导致对照残缺。',
    checks: ['题干指定的几个比较维度全部都有数据/事实回应吗？', '涉及人数、时长或容量计算时，乘法除法算准确了吗？']
  },
  数据理解: {
    steps: [
      '警惕统计陷阱：两项相加先查交集重叠、对比总量先算人均分母、看调研票数先查单选限制与抽样群。',
      '用明确算式写出拆解过程（如 36+24-18=42），让判断有硬算术支撑。'
    ],
    scaffold: '① 先下结论（不能直接相加 / 数据受干扰）；\n② 列出核对算式或样本偏差证据：……；\n③ 指出真实结论应为：……',
    weakTrap: '凭直觉顺着表象数据往下说（“180 吨低于 320 吨所以省水43.75%”），完全没看使用人数基数差和重叠交集或停水干扰。',
    checks: ['是否检查了重叠交集、分母人数、单选限制或停水等干扰项？', '答案里写出具体的核对算式或数字对比了吗？']
  },
  方案评价: {
    steps: [
      '评价或反驳前先核对所有材料的“刚性红线”（预算上限、消防/生态间距、人力配比、规则禁区）。',
      '优化或建议不能空喊口号，必须针对题干算出的瓶颈给出具体“拆批次/调时段/补差价/分流”实招。'
    ],
    scaffold: '① 先评判或驳斥原案硬伤：……\n② 针对瓶颈给出两条落地微调举措（含具体数字/时间/空间划分）：……',
    weakTrap: '写“我觉得加强宣传、提高大家自觉性、尽量多安排老师看着就好”——假大空建议，完全没利用材料里的具体预算差额、分批次或空间条件。',
    checks: ['所有刚性预算/安全/人数红线都守住了吗？', '提出的办法有没有用到材料里的真实数字和设施条件？']
  }
};

function resolveSkillTemplate(skill) {
  if (SKILL_TEMPLATES[skill]) return SKILL_TEMPLATES[skill];
  if (skill.includes('迁移') || skill.includes('应用')) return SKILL_TEMPLATES.方案评价;
  if (skill.includes('关联')) return SKILL_TEMPLATES.证据推理;
  if (skill.includes('修正')) return SKILL_TEMPLATES.方案评价;
  if (skill.includes('形象')) return SKILL_TEMPLATES.词句赏析;
  return SKILL_TEMPLATES.信息概括;
}

export function buildRichHelp(q, kind) {
  const tpl = resolveSkillTemplate(q.skill || '');
  const maxPts = q.points.reduce((n, p) => n + p.max, 0);

  if (kind === 'clues') {
    const clues = extractQuestionClues(q);
    return {
      content: '已在左侧原文中标出本题核心线索句与逻辑转折词。',
      clues
    };
  }

  if (kind === 'tip') {
    return {
      content: q.tip || tpl.steps[0],
      skillGuide: {
        skill: q.skill,
        pointCount: q.points.length,
        maxScore: maxPts,
        tip: q.tip,
        steps: tpl.steps,
        scaffold: tpl.scaffold
      }
    };
  }

  if (kind === 'answer') {
    return {
      content: q.answer,
      clues: extractQuestionClues(q),
      compare: {
        weakTrap: tpl.weakTrap,
        points: q.points,
        modelAnswer: q.answer
      }
    };
  }

  const clues = extractQuestionClues(q);
  const evidenceAnswer = clues.sentences.length
    ? clues.sentences.slice(0, 2).map((s, idx) => `（${idx + 1}）${s}`).join(' ')
    : (q.tip || '紧扣题干指定段落中的动作、数字或对比句子提取证据。');
  const pointsAnswer = (q.points || [])
    .map((p, idx) => `要点 ${idx + 1}（${p.max}分）：${p.text}`)
    .join('；');
  const checkPairs = [
    {
      q: tpl.checks[0] || '判断后面是否紧跟着原文具体事实或细节？',
      a: evidenceAnswer
    },
    {
      q: tpl.checks[1] || '“事实 → 结论”之间那半句因果解释或采分点写完整了吗？',
      a: pointsAnswer || q.answer
    },
    {
      q: tpl.checks[2] || '对照题干设定的具体问法，完整合格答案应包含什么？',
      a: `参考作答（共 ${maxPts} 分，建议分 ${q.points.length} 点）：${q.answer}`
    }
  ];

  return {
    content: q.followup || '回看原文，先标出对应段落事实，再检查“证据→结论”中间因果是否完整。',
    clues,
    checkPairs,
    checklist: tpl.checks
  };
}

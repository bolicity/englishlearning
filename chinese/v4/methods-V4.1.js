'use strict';

/* 1. 长句“剥壳压缩器”数据 */
const PEEL_CASES = [
  {
    id: 'literary',
    label: '例1 · 记叙文长句剥壳（对应12月Q14/Q17）',
    question: '问：管理员动作很慢，“我”的态度为什么会从“嫌弃催促”变成“主动帮忙”？',
    segments: [
      { text: '每天放学人潮拥挤的时候，', kind: 'fluff' },
      { text: '我', kind: 'backbone' },
      { text: '起初很嫌', kind: 'logic' },
      { text: '穿着灰旧工装的', kind: 'fluff' },
      { text: '管理员擦楼梯扶手', kind: 'backbone' },
      { text: '磨磨蹭蹭太慢，', kind: 'backbone' },
      { text: '心里还催促着他快点走开；', kind: 'fluff' },
      { text: '直到那天蹲下系鞋带才', kind: 'fluff' },
      { text: '发现', kind: 'logic' },
      { text: '他每擦完短短一截，就会掏出小扳手', kind: 'fluff' },
      { text: '拧紧松动螺丝并在隐患处系上红布提醒检修。', kind: 'backbone' },
      { text: '于是', kind: 'logic' },
      { text: '我默默收起焦躁，', kind: 'fluff' },
      { text: '明白他是在保障大家安全，主动帮他搬工具。', kind: 'backbone' }
    ],
    tagSummary: '【主干压缩】起初嫌慢 → 发现其逐段拧螺丝、标记隐患（实为保障安全） → 态度由催促转为理解并帮忙。',
    takeaway: '做上海现代文概括/原因题：删掉时间、衣着、动作细枝（灰层），把“起初如何 → 发现什么 → 明白什么原因 → 最终如何”四块连成一句话，绝对不能只答“因为管理员很负责”。'
  },
  {
    id: 'expository',
    label: '例2 · 说明文/多材料边界核查',
    question: '问：某同学总结“这款保温袋能持续制冷，所有食材都能放里面长期保鲜”，哪里错？',
    segments: [
      { text: '这款专为短途配送设计的', kind: 'fluff' },
      { text: '新型铝箔保温袋，', kind: 'backbone' },
      { text: '主要是', kind: 'fluff' },
      { text: '通过低导热发泡夹层减缓内外热量交换，', kind: 'backbone' },
      { text: '在', kind: 'fluff' },
      { text: '配合冰袋使用的相同常温条件下，', kind: 'logic' },
      { text: '可使部分生鲜食材的低温状态延长4小时左右，', kind: 'backbone' },
      { text: '但它', kind: 'logic' },
      { text: '本身', kind: 'fluff' },
      { text: '并不具备主动制冷能力。', kind: 'backbone' }
    ],
    tagSummary: '【限定与机制】原理：低导热减慢热交换（非主动制冷）；边界条件：需配冰袋、仅针对“部分”生鲜、时长约4小时。',
    takeaway: '上海中考说明文与非连续阅读高频坑点：把“减缓升温”偷换成“制冷”，把“部分/约4小时/需配冰袋”偷换成“全部/长期/无条件”。读句先圈“但、部分、在……条件下”。'
  },
  {
    id: 'history',
    label: '例3 · 历史/道法材料题提取（对应12月历史Q17、道法Q5）',
    question: '问：材料一讲15世纪文艺复兴，材料二讲1689《权利法案》，材料三讲18世纪60年代工业革命，怎样防止写成流水账？',
    segments: [
      { text: '15—16世纪起源于意大利的', kind: 'fluff' },
      { text: '文艺复兴以人文主义解放了人的思想，', kind: 'backbone' },
      { text: '为资产阶级兴起奠定思想基础；', kind: 'logic' },
      { text: '1689年英国议会通过的', kind: 'fluff' },
      { text: '《权利法案》以法律限制王权确立君主立宪制，', kind: 'backbone' },
      { text: '提供制度保障；', kind: 'logic' },
      { text: '18世纪60年代率先开始的', kind: 'fluff' },
      { text: '工业革命以机器大生产极大提升生产力，', kind: 'backbone' },
      { text: '最终巩固资本主义统治。', kind: 'logic' }
    ],
    tagSummary: '【跨材提炼】总观点：思想解放、制度确立与技术革新共同推动资本主义制度的建立与巩固。三则材料分别从“思想—制度—经济”三个维度提供支撑。',
    takeaway: '12月历史 Q17 扣 5 分就是因为只抄了黑字事件本身（哪年发生什么），漏掉了绿字“这事件对总观点起了什么作用”。先写一句总观点，再把每条材料压缩成“事件 + 作用”。'
  }
];

/* 2. 全学科迁移工作台数据 */
const TRANSFER_SUBJECTS = [
  {
    id: 'chinese',
    tab: '语文阅读/文言',
    formula: '【核心公式】题干问的判断（结论） + 原文具体动作/词句（证据） + 联系语境说明“为什么支持”（因果桥）',
    badTitle: '12月月考实考典型低分（Q10 0分 / Q17 2分）',
    badText: '【Q17低分特征】写了五大行，套“作者运用比喻修辞手法，将……比作白光，突出了生命自由如白光”。【Q10 0分特征】各自复述甲文讲杞人怕天塌、乙文讲生于忧患，没有对比点。',
    whyBad: '① 赏析直接背套话“比喻+突出主旨”，没有联系前后文具体写“此时人物为什么被感动/为什么这样比喻”；② 比较阅读没建立“同一比较轴”。',
    goodTitle: '上海中考采分重构写法',
    goodText: '【赏析3步】① 词句本义/手法（把……比作……）→ ② 写出此处特定状态（在主人公经历困境后，这一幕带来希望/触动）→ ③ 联系主旨（表现坚韧/温暖）。\n【文言比较】先定共同维度“对待忧患的态度与原因”：甲文《杞人忧天》写毫无根据的瞎操心（庸人自扰）；乙文《生于忧患》写清醒认识磨难对个人和国家的砥砺价值（居安思危）。'
  },
  {
    id: 'history',
    tab: '历史小论文 (7分)',
    formula: '【核心公式】总论点（一句点明规律/趋势） + 史实A（谁/何时/何事）＋如何证明论点 + 史实B＋如何证明论点 + 总结提升',
    badTitle: '12月月考 Q17 实考做法（7分扣5分，仅得2分）',
    badText: '“材料一在15、16世纪文艺复兴推动了思想解放……；材料二《权利法案》限制王权……；材料三18世纪60年代工业革命开始成为日不落帝国。”',
    whyBad: '没有先亮明“贯穿三则材料的中心观点”，而是把三段材料拆开当简答题复述一遍；材料与材料之间没有逻辑联系，变成“抄材料流水账”。',
    goodTitle: '7分满分思辨脚手架',
    goodText: '【观点】思想解放、制度革新与科技进步相互促进，推动近代西方资本主义社会的确立与发展。\n【论述】首先，15—16世纪文艺复兴宣传人文主义，打破教会神权束缚，为资本主义发展提供思想条件；其次，英国通过资产阶级革命并颁布《权利法案》确立君主立宪制，为经济发展提供政治制度保障；在此基础上，18世纪60年代工业革命开展，机器生产极大提高生产力，使资本主义制度最终确立并巩固。'
  },
  {
    id: 'daofa',
    tab: '道法材料分析 (8分)',
    formula: '【核心公式】教材核心观点（精准术语） + 材料具体事实（短句裁剪，不整段抄） + 挂钩解释（材料行为如何体现该观点/有何意义）',
    badTitle: '12月月考 Q5/Q7 实考做法（各8分，分别扣6分、5分）',
    badText: '“要坚定理想信念、坚持科技第一生产力、增强创新意识、提高个人素质……青年应该发扬奉献精神、为国家作贡献。”（或整句摘抄材料数据却不点出教材考点）',
    whyBad: '两张皮：要么脱离材料把道德大词堆满，要么只抄材料里的年份和事实，没有指出“这一事实体现了教材哪一条原理”。',
    goodTitle: '8分材料题三步挂钩写法',
    goodText: '① 找准主体与行为（材料中科研团队/青年人做了什么具体选择）；\n② 配对教材考点（如：体现“创新是引领发展的第一动力 / 坚持科教兴国战略”或“将个人理想融入国家需要、践行敬业与爱国”）；\n③ 写连接句：“材料中‘……’的做法，正是履行/践行了……，这有利于推动国家……发展。”（不同角度分点标①②③）'
  },
  {
    id: 'science',
    tab: '物理 / 化学 / 跨学科说理',
    formula: '【核心公式】条件与变量控制（在……不变/前提下） → 观察到的现象/数据变化 → 依据的科学原理/公式 → 必然结论',
    badTitle: '12月月考失分原型（物理Q11扣3分 / 跨学科Q30留白扣4分）',
    badText: '“电阻减小，电流变大，保护电路。”（省略了哪个电阻、哪部分电压不变、为什么电流大就能触发开关/保护电路）或直接留白。',
    whyBad: '理工科心里知道大概趋势，但落笔跳掉了中间两步“控制条件”和“因果链条”，导致阅卷看不到采分关键词。',
    goodTitle: '严密因果四步模板',
    goodText: '【物理电路说理】① 电路结构与不变条件（电源电压 U 不变，两电阻串联/并联）；② 物理量变化链（某物理量变大→敏感电阻阻值变小→总电阻变小→由 I=U/R 知电流变大）；③ 装置结果（电磁铁磁性增强，吸下衔铁断开/接通电路）。\n【跨学科图表题】先读横纵坐标与单位 → 写出“随着 A 增大，B 先……后……”趋势 → 结合生物/地理原理说明原因。'
  },
  {
    id: 'english',
    tab: '英语任务阅读与写作',
    formula: '【核心公式】中文先核对“题干问什么+完整逻辑” → 回英文检查“主谓一致 + 时态 + 句界（禁止Because孤立成句）”',
    badTitle: '12月月考英语写作实考问题（作文扣8分 / 73题扣2.5分）',
    badText: '“I think the second poster is better... Because it describes the Dragon Boat Festival. On this day, people usually held dragon boat race... I think Chinese culture meaning is attract more people...”',
    whyBad: '想法本身能表达，但存在 3 类显性硬伤：① Because 单独成句（从句残缺）；② 一般习惯动作误用过去式 held，race 漏复数；③ is attract 系动词后直接接动词原形。且仅讲第二张好，未对比第一张为何稍逊。',
    goodTitle: '稳妥升格改写（不硬套长难句，先把每句写对）',
    goodText: '“I prefer the second poster because it clearly introduces the Dragon Boat Festival. On this day, people usually hold dragon boat races and eat zongzi to remember Qu Yuan. Compared with the first poster, it uses vivid pictures to show traditional culture, which helps more students understand Chinese customs.”'
  }
];

/* 3. 交互闯关训练题（6道，针对语文+跨学科实考痛点） */
const DRILLS = [
  {
    id: 'd1',
    tag: '第1关 · 语文长段提炼',
    title: '把 80 字叙事压缩成 25 字“转折+核心原因”',
    prompt: '原文片段：“周末社区打扫积雪，起初我嫌寒风刺骨、同学分工又慢，手冻得直想躲进楼道；可看到原本互不相识的邻居也拿来铁锹，大家踩着齐膝深的雪互相搭把手，半小时就把主干道清通了，我心里突然觉得热乎乎的。”\n题目：结合文段，概括“我”心态转变的直接原因。（限30字内）',
    diagQ: '如果写“因为我参加了集体活动，学会了坚持，觉得很温暖”，主要毛病是什么？',
    options: [
      { text: 'A. 字数太少，应该把“寒风刺骨、齐膝深的雪”都抄进去', ok: false, msg: '错。概括题不能堆砌环境描写细节，越抄越容易漏主干。' },
      { text: 'B. 用空洞套话“学会了坚持”代替原文的具体事实（邻居加入、合力半小时清通主干道）', ok: true, msg: '判断准确！原文让“我”心里变热的直接原因，是看到邻居加入、大家合力很快清通主干道，而不是空洞的“学会坚持”。' },
      { text: 'C. 没有使用比喻、拟人修辞手法', ok: false, msg: '错。概括原因题只需要讲清“什么事实引发了转变”，不需要加修辞。' }
    ],
    hint: '【答题骨架】看见……（事实1）＋ 大家合力……（事实2），体会到集体的力量（改变原因）。',
    keywords: ['邻居', '帮忙', '合力', '合作', '清通', '力量', '温暖'],
    model: '看到邻居主动加入、大家合力很快清通主干道，让“我”感受到了团结互助的集体力量。',
    rubric: '采分点：① 具体事件（邻居加入/大家合力清通主干道）；② 心理触动本质（感受到互助或集体力量）；③ 删除环境铺垫，不超字数。'
  },
  {
    id: 'd2',
    tag: '第2关 · 语文赏析去空话（救回 Q17）',
    title: '把“套修辞空话”改成“语境因果赏析”',
    prompt: '语境片段：连续三次实验失败后，林川正想把草稿揉掉，却无意看见实验台角上师兄留下的旧便签——“数据报错时，先笑一笑再重查第三步”。林川停下动作，把纸轻轻抚平，贴在了电脑屏幕边。\n题目：赏析“林川停下动作，把纸轻轻抚平”中加点动作描写的作用。（3分）',
    diagQ: '某同学答：“运用动作描写，写出了林川很仔细，突出了他对科学的严谨。” 这句话为什么只能拿 1 分？',
    options: [
      { text: 'A. 脱离“三次失败想放弃、看见师兄便签”这一具体处境，贴错了“仔细严谨”标签', ok: true, msg: '命中要害！离开上下文直接贴标签，是 12 月 Q17 只拿 2 分的根本原因。“停下、抚平”在这里不是仔细，而是被鼓励后的释然与重新振作。' },
      { text: 'B. 没有点出“停下、抚平”属于动词', ok: false, msg: '不关键。即使点了动词，后面解释脱离语境照样拿不到分。' },
      { text: 'C. 应该先介绍林川的生平背景', ok: false, msg: '错。赏析只紧扣本句和相邻上下文语境。' }
    ],
    hint: '【四阶链提示】① 动作体现当时情绪转折 → ② 为什么停下并抚平（看见便签受到鼓舞，打消放弃念头） → ③ 表现人物重拾信心与对师兄鼓励的珍视。',
    keywords: ['放弃', '鼓励', '鼓舞', '便签', '信心', '振作', '珍视'],
    model: '“停下”“抚平”两个动作写出了林川打消放弃念头、内心逐渐平静的过程（1分）；结合前文三次失败与师兄便签的语境，表现了他受到鼓励后重拾信心，以及对师兄指引的珍视（2分）。',
    rubric: '采分点：① 准确还原状态变化（从想揉掉到停下抚平，心情平复）；② 紧扣上下文因果（因师兄便签受到鼓励）；③ 情感/品质落点（重拾信心、珍视鼓励）。'
  },
  {
    id: 'd3',
    tag: '第3关 · 文言同维度比较（救回 Q10）',
    title: '建立同一比较轴：《杞人忧天》vs《生于忧患，死于安乐》',
    prompt: '12月月考第10题重演：甲文《杞人忧天》写“忧天地崩坠”，乙文《生于忧患，死于安乐》写“生于忧患”。请用 2 句话说明两篇文章对待“忧”的本质区别。（3分）',
    diagQ: '为什么 Owen 12月这道题拿到 0 分？',
    options: [
      { text: 'A. 忘记翻译“崩坠”的意思', ok: false, msg: '词义只是基础，不是 0 分主因。' },
      { text: 'B. 只各自复述了一句“天会不会塌”和“逆境”，没有用同一把尺子指出“忧的依据是否合理、效果是好是坏”', ok: true, msg: '完全正确！比较阅读必须先定比较轴：① 忧什么（虚无空想 vs 现实危机）；② 作用如何（徒增烦恼 vs 激励成长/保国长存）。' },
      { text: 'C. 没有背出《列子》作者名字', ok: false, msg: '错，文学常识不在此题采分点里。' }
    ],
    hint: '【同维度对比】甲文的“忧”是____（根据/结果）；而乙文的“忧患”是____（面对什么/起到什么作用）。',
    keywords: ['无根据', '盲目', '庸人自扰', '现实', '磨炼', '激励', '居安思危', '生存'],
    model: '甲文中的“忧”是没有科学根据的瞎操心（庸人自扰），只会让人徒增烦恼、废寝忘食；而乙文中的“忧患”指面对真实困境与危机时的警觉与磨炼，能够激发人振作、促使国家长治久安（居安思危）。',
    rubric: '采分点：① 甲文定性（无根据/空想的忧虑、消极内耗）；② 乙文定性（现实困境/忧患意识、积极磨炼与居安思危）；③ 形成明确对比。'
  },
  {
    id: 'd4',
    tag: '第4关 · 历史小论文思辨（救回历史 Q17 5分）',
    title: '从“抄三段材料”升级为“观点 + 史论结合”',
    prompt: '给定三条史实：① 15—16世纪文艺复兴；② 1689年英国《权利法案》；③ 18世纪60年代英国工业革命。\n任务：不要照抄年份，写出【一句总观点】+【一条把史实②挂钩到总观点的论证句】。',
    diagQ: 'Owen 12月历史第17题写了满满六行却扣 5 分，问题出在哪？',
    options: [
      { text: 'A. 字体太潦草导致没看清', ok: false, msg: '不是主因，试卷扫描清晰，主要是结构缺“总论点”和“论证连接”。' },
      { text: 'B. 只写“材料一……材料二……材料三……”流水账，没有总领观点，也没说明每件史实如何证明观点', ok: true, msg: '精准命中！历史小论文第一分就是“明确的中心论点”，后面每条史实都必须接一句“……从而促进了……”。' },
      { text: 'C. 没有把工业革命的时间写到月份', ok: false, msg: '错，中考不要求背月份，要的是史实与论点的逻辑关系。' }
    ],
    hint: '【思辨骨架】总观点：多种因素共同推动资本主义发展/社会进步。论证：英国颁布《权利法案》，确立了……制度，为……提供了政治保障。',
    keywords: ['资本主义', '推动', '确立', '君主立宪', '限制王权', '保障', '制度'],
    model: '【总观点】思想解放、制度确立与技术创新共同推动了近代资本主义的兴起与巩固。【论证示范】英国通过《权利法案》以法律形式限制王权，确立了君主立宪制，为英国资本主义发展与后来的工业革命提供了稳定的政治制度保障。',
    rubric: '采分点：① 给出包含几大要素关系的明确总观点；② 史实准确（《权利法案》/限制王权/君主立宪）；③ 明确写出“提供制度保障/推动发展”的因果论证句。'
  },
  {
    id: 'd5',
    tag: '第5关 · 道法材料配对（救回道法 Q5/Q7）',
    title: '甩掉空话大词，完成“材料事实 ↔ 教材观点”配对',
    prompt: '材料情境：“青年科研团队扎根海岛十年，攻克海水淡化膜技术难题，打破国外长期垄断，使海岛居民喝上低成本淡水。”\n任务：从创新/梦想/责任任选两个角度，用“教材观点 + 材料对应 + 意义”格式写 2 点分析。',
    diagQ: '为什么考场写“青年要努力学习、坚持创新、为国奉献”往往只给 2 分（满分 8 分）？',
    options: [
      { text: 'A. 因为只喊了空洞口号，既没点出精确教材原理（如自主创新/将个人理想融入国家需要），也没结合材料具体行为分析', ok: true, msg: '对！道法阅卷按“教材核心词 + 材料提取句 + 影响意义”踩点给分，光喊口号不扣材料必丢大半分。' },
      { text: 'B. 因为没有引用习近平总书记原话', ok: false, msg: '不需要逐字背长引语，准确用教材核心观点即可。' },
      { text: 'C. 因为字数没写满答题卡格子', ok: false, msg: '错，道法得分看要点完整度和准确度，不看堆砌字数。' }
    ],
    hint: '【配对公式】① 创新驱动/自立自强 + “攻克技术打破垄断” + 增强自主创新能力/惠及民生；② 敬业奉献/个人梦与国家需要结合 + “扎根十年”。',
    keywords: ['创新', '自立自强', '垄断', '民生', '奉献', '理想', '责任', '国家'],
    model: '① 坚持自主创新（科教兴国）：团队攻克膜技术难题打破垄断，说明提升关键核心技术自主创新能力才能把发展主动权握在自己手里，增进民生福祉；\n② 勇担时代责任、爱岗敬业：他们扎根海岛十年默默攻关，体现了将个人理想融入国家与人民需要、在奋斗中实现人生价值的担当精神。',
    rubric: '采分点：① 分点作答；② 准确说出教材概念（自主创新/担当责任/民生）；③ 每一点都有对应材料动作支撑。'
  },
  {
    id: 'd6',
    tag: '第6关 · 物理与跨学科说理（救回物理 Q11 / 跨学科 Q30）',
    title: '补全中间两步，写严密“条件→现象→原理→结论”',
    prompt: '物理情境：过载保护装置中，保护电阻 R₀ 与电磁铁线圈串联接入电压不变的家庭控制电路；R₀ 为热敏电阻，温度升高时阻值急剧减小。当电流增大到一定值时，衔铁被吸下从而切断主电路。\n题目：请用严密的因果链说明线路过热时该装置如何自动断电。（3分）',
    diagQ: '如果只写“温度升高，电阻变小，电流变大，自动断电”，考场会扣掉哪部分分？',
    options: [
      { text: 'A. 漏掉了“电源电压 U 不变”的前提，以及“由 I=U/R 知电流变大 → 电磁铁磁性增强吸引衔铁”的中间原理链', ok: true, msg: '非常精准！12月物理 Q11 扣 3 分正是漏了前提条件与中间电磁原理过渡。' },
      { text: 'B. 漏掉了画出电路图', ok: false, msg: '文字说理题不要求画图，重点在逻辑步步推进。' },
      { text: 'C. 应该写上“体现了安全用电的重要性”', ok: false, msg: '错，物理题不写情感价值观套话，只看科学逻辑链。' }
    ],
    hint: '【四步因果】前提（电源电压不变）→ 电阻变化（总电阻减小）→ 公式推电流（I=U/R 电流增大）→ 现象结果（电磁铁磁性增强吸下衔铁断电）。',
    keywords: ['电压不变', '串联', '总电阻', '减小', '增大', '磁性', '衔铁'],
    model: '线路过热时，热敏电阻 R₀ 阻值急剧减小，电路总电阻减小（1分）；在控制电路电源电压保持不变的前提下，由 I=U/R 可知电路中电流增大（1分）；电磁铁磁性随电流增大而增强，当达到阈值时吸下衔铁，从而自动切断主电路（1分）。',
    rubric: '采分点：① 说明热敏电阻与总电阻减小；② 交代“电源电压不变”并用欧姆定律得出电流增大；③ 点明电磁铁磁性增强吸下衔铁动作。'
  }
];

const LS_KEY = 'owen_methods_v42_state';
let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return { checks: {}, drillsDone: {}, answers: {} };
}

function saveState() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (_) {}
}

/* --- 1. 剥壳压缩器逻辑 --- */
let currentPeelIdx = 0;
let hideFluff = false;
let markBackbone = true;

function renderPeelBox() {
  const tabsEl = document.getElementById('peel-tabs');
  const qEl = document.getElementById('peel-question');
  const stageEl = document.getElementById('peel-stage');
  const sumEl = document.getElementById('peel-summary');
  if (!tabsEl || !stageEl) return;

  tabsEl.innerHTML = '';
  PEEL_CASES.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = item.label;
    if (idx === currentPeelIdx) btn.classList.add('active');
    btn.addEventListener('click', () => {
      currentPeelIdx = idx;
      renderPeelBox();
    });
    tabsEl.appendChild(btn);
  });

  const c = PEEL_CASES[currentPeelIdx];
  qEl.textContent = c.question;
  stageEl.className = 'peel-stage' + (hideFluff ? ' hide-fluff' : '') + (markBackbone ? ' mark-backbone' : '');
  stageEl.innerHTML = c.segments.map(s => `<span class="${s.kind}">${s.text}</span>`).join('');
  sumEl.innerHTML = `<strong>${c.tagSummary}</strong><br><span style="color:#334155">${c.takeaway}</span>`;

  const btnHide = document.getElementById('btn-hide-fluff');
  const btnMark = document.getElementById('btn-mark-backbone');
  if (btnHide) btnHide.classList.toggle('on', hideFluff);
  if (btnMark) btnMark.classList.toggle('on', markBackbone);
}

const btnHide = document.getElementById('btn-hide-fluff');
const btnMark = document.getElementById('btn-mark-backbone');
const btnResetPeel = document.getElementById('btn-reset-peel');
if (btnHide) btnHide.addEventListener('click', () => { hideFluff = !hideFluff; renderPeelBox(); });
if (btnMark) btnMark.addEventListener('click', () => { markBackbone = !markBackbone; renderPeelBox(); });
if (btnResetPeel) btnResetPeel.addEventListener('click', () => { hideFluff = false; markBackbone = false; renderPeelBox(); });

/* --- 2. 全学科迁移工作台 --- */
let currentSubjIdx = 0;

function renderTransferLab() {
  const tabsEl = document.getElementById('subj-tabs');
  const bodyEl = document.getElementById('subj-body');
  if (!tabsEl || !bodyEl) return;

  tabsEl.innerHTML = '';
  TRANSFER_SUBJECTS.forEach((s, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = s.tab;
    if (idx === currentSubjIdx) btn.classList.add('active');
    btn.addEventListener('click', () => {
      currentSubjIdx = idx;
      renderTransferLab();
    });
    tabsEl.appendChild(btn);
  });

  const s = TRANSFER_SUBJECTS[currentSubjIdx];
  bodyEl.innerHTML = `
    <div class="formula-banner">${s.formula}</div>
    <div class="compare">
      <div class="bad">
        <span class="bad-label">${s.badTitle}</span>
        <p>${s.badText.replace(/\n/g, '<br>')}</p>
        <small><strong>失分症结：</strong>${s.whyBad}</small>
      </div>
      <div class="good">
        <span class="good-label">${s.goodTitle}</span>
        <p>${s.goodText.replace(/\n/g, '<br>')}</p>
      </div>
    </div>
  `;
}

/* --- 3. 6 道实战交互闯关 --- */
function updateDrillProgress() {
  const doneCount = DRILLS.filter(d => state.drillsDone[d.id]).length;
  const label = document.getElementById('drill-count');
  const bar = document.getElementById('drill-bar');
  if (label) label.textContent = `已完成 ${doneCount} / ${DRILLS.length} 关`;
  if (bar) {
    bar.max = DRILLS.length;
    bar.value = doneCount;
  }
}

function renderDrills() {
  const wrap = document.getElementById('drills-wrap');
  if (!wrap) return;
  wrap.innerHTML = '';

  DRILLS.forEach(d => {
    const card = document.createElement('article');
    card.className = 'drill-card';
    const isDone = !!state.drillsDone[d.id];
    const savedAns = state.answers[d.id] || '';

    card.innerHTML = `
      <div class="drill-meta">
        <span>${d.tag}</span>
        <span class="drill-badge ${isDone ? 'done' : ''}" id="badge-${d.id}">${isDone ? '已核对过关' : '待完成'}</span>
      </div>
      <h3>${d.title}</h3>
      <blockquote>${d.prompt.replace(/\n/g, '<br>')}</blockquote>
      <p style="font-weight:650;margin:10px 0 6px;">第一步 · 先选出低分答案卡在哪里：${d.diagQ}</p>
      <div class="mc-options" id="mc-${d.id}"></div>
      <div class="mc-feedback" id="mcf-${d.id}" hidden></div>
      <p style="font-weight:650;margin:14px 0 4px;">第二步 · 自己用骨架改写一遍（先动笔写，再对答案）：</p>
      <p class="muted" style="margin:0 0 6px;">${d.hint}</p>
      <textarea class="drill-input" id="ta-${d.id}" placeholder="在这里写下你的精简/论证答案...">${savedAns}</textarea>
      <div class="drill-actions">
        <button type="button" class="method-button primary" id="check-${d.id}">核对采分点与满分拆解</button>
        <button type="button" class="method-button" id="fill-${d.id}">清空重写</button>
      </div>
      <div class="drill-answer" id="ans-${d.id}" hidden></div>
    `;
    wrap.appendChild(card);

    // Options
    const mcWrap = card.querySelector(`#mc-${d.id}`);
    const mcf = card.querySelector(`#mcf-${d.id}`);
    d.options.forEach(opt => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = opt.text;
      b.addEventListener('click', () => {
        mcWrap.querySelectorAll('button').forEach(x => x.classList.remove('right', 'wrong'));
        b.classList.add(opt.ok ? 'right' : 'wrong');
        mcf.hidden = false;
        mcf.textContent = opt.msg;
      });
      mcWrap.appendChild(b);
    });

    // Textarea auto-save
    const ta = card.querySelector(`#ta-${d.id}`);
    ta.addEventListener('input', () => {
      state.answers[d.id] = ta.value;
      saveState();
    });

    // Check answer & keyword hits
    const ansBox = card.querySelector(`#ans-${d.id}`);
    const badge = card.querySelector(`#badge-${d.id}`);
    card.querySelector(`#check-${d.id}`).addEventListener('click', () => {
      const val = ta.value.trim();
      const hits = d.keywords.filter(k => val.includes(k));
      const pills = d.keywords.map(k => `<span class="hit-pill ${val.includes(k) ? 'ok' : ''}">${val.includes(k) ? '✓ ' : '缺 '}${k}</span>`).join('');
      ansBox.hidden = false;
      ansBox.innerHTML = `
        <p style="margin-bottom:8px;"><strong>核心关键词覆盖：</strong>${val ? `命中 ${hits.length} / ${d.keywords.length} 个核心维度词` : '你还未输入作答，建议遮住下面范例自己写一遍再核对。'}</p>
        <div class="hit-bar">${pills}</div>
        <p style="margin:10px 0 6px;"><strong>满分参考改写：</strong>${d.model.replace(/\n/g, '<br>')}</p>
        <p class="muted" style="margin:0;"><strong>${d.rubric}</strong></p>
      `;
      state.drillsDone[d.id] = true;
      saveState();
      badge.textContent = '已核对过关';
      badge.classList.add('done');
      updateDrillProgress();
    });

    card.querySelector(`#fill-${d.id}`).addEventListener('click', () => {
      ta.value = '';
      state.answers[d.id] = '';
      state.drillsDone[d.id] = false;
      saveState();
      ansBox.hidden = true;
      badge.textContent = '待完成';
      badge.classList.remove('done');
      updateDrillProgress();
    });
  });

  updateDrillProgress();
}

/* --- 4. 自查清单持久化 --- */
const checkInputs = document.querySelectorAll('.checks input[data-chk]');
checkInputs.forEach(inp => {
  const key = inp.getAttribute('data-chk');
  if (state.checks[key]) inp.checked = true;
  inp.addEventListener('change', () => {
    state.checks[key] = inp.checked;
    saveState();
  });
});

const resetBtn = document.querySelector('#reset-checks');
if (resetBtn) {
  resetBtn.addEventListener('click', () => {
    checkInputs.forEach(inp => { inp.checked = false; });
    state.checks = {};
    saveState();
  });
}

renderPeelBox();
renderTransferLab();
renderDrills();

/* ==========================================================================
   墨韵写作 (EssayFlow) - 内置精选范文与配置数据
   兼容 file:// 双击直接运行，挂载于 window.EssayFlow.Data
   ========================================================================== */
(function (global) {
  'use strict';

  var EssayFlow = (global.EssayFlow = global.EssayFlow || {});

  var CATEGORIES = [
    { id: 'all', label: '全部范文' },
    { id: 'cet4', label: '四级 CET-4' },
    { id: 'cet6', label: '六级 CET-6' },
    { id: 'kaoyan', label: '考研英语' },
    { id: 'ielts', label: '雅思 IELTS' },
    { id: 'gaokao', label: '高考英语' },
    { id: 'custom', label: '自定义导入' }
  ];

  var DEFAULT_GROUPS = [
    { id: 'grp_sprint', name: '考前冲刺必背', color: '#4f46e5' },
    { id: 'grp_argument', name: '议论文模板', color: '#0891b2' },
    { id: 'grp_letter', name: '应用文书信', color: '#10b981' }
  ];

  var BUILTIN_ESSAYS = [
    {
      id: 'essay_cet4_reading',
      title: 'The Enduring Value of Reading Classics in the Digital Era',
      titleZh: '数字时代阅读经典的永恒价值',
      category: 'cet4',
      categoryLabel: '四级 CET-4',
      genre: '议论文',
      scoreTag: '高分范文 14/15',
      difficulty: 2,
      tags: ['阅读习惯', '数字时代', '文化传承'],
      summary: '三段式经典议论文：由短视频碎片化阅读现象切入，分两层论证经典阅读的价值，最后提出平衡建议。',
      writingTips: [
        '首段用 "In an era dominated by..." 句型快速引出时代背景并亮明观点。',
        '主体段使用 "First and foremost" 与 "Equally important" 形成清晰递进，句式长短结合。',
        '结尾段用 "Only by doing so can we..." 倒装句提升语言得分档次。'
      ],
      paragraphs: [
        {
          role: 'Introduction',
          roleZh: '引言段 · 现象与观点',
          sentences: [
            {
              id: 's1',
              en: 'In an era dominated by short videos and instant messages, reading literary classics seems to have fallen out of favor among young people.',
              zh: '在短视频和即时通讯主导的时代，阅读文学经典似乎在年轻人中逐渐失宠。',
              note: '开篇点题：dominated by（被……主导），fall out of favor（失宠）。'
            },
            {
              id: 's2',
              en: 'However, I firmly believe that classics remain an irreplaceable source of wisdom and emotional resonance.',
              zh: '然而，我坚信经典作品依然是智慧与情感共鸣不可替代的源泉。'
            }
          ]
        },
        {
          role: 'Body',
          roleZh: '主体段 · 双层论证',
          sentences: [
            {
              id: 's3',
              en: 'First and foremost, timeless masterpieces cultivate deep thinking that fragmented information can never provide.',
              zh: '首先，永恒的名著能够培养碎片化信息永远无法提供的深度思考能力。',
              note: '对比论证：timeless masterpieces 与 fragmented information 形成鲜明对照。'
            },
            {
              id: 's4',
              en: 'By immersing ourselves in complex plots and rich characters, we learn to examine human nature from diverse perspectives.',
              zh: '通过沉浸在复杂的情节与丰满的人物中，我们学会从多元视角审视人性。'
            },
            {
              id: 's5',
              en: 'Equally important, reading classics enriches our language and elevates our aesthetic taste over time.',
              zh: '同样重要的是，阅读经典能够丰富我们的语言，并随着时间推移提升我们的审美情趣。'
            }
          ]
        },
        {
          role: 'Conclusion',
          roleZh: '结尾段 · 呼吁升华',
          sentences: [
            {
              id: 's6',
              en: 'Therefore, we should set aside quiet time each day to dialogue with great minds through books.',
              zh: '因此，我们每天都应当留出安静的时间，通过书籍与伟大的心灵对话。'
            },
            {
              id: 's7',
              en: 'Only by embracing both modern technology and classic literature can we achieve genuine intellectual growth.',
              zh: '只有同时拥抱现代科技与经典文学，我们才能实现真正的智识成长。',
              note: '高分倒装句：Only by + doing + can we... 强烈建议背诵套用。'
            }
          ]
        }
      ],
      vocabulary: [
        { word: 'irreplaceable', phonetic: '/ˌɪrɪˈpleɪsəbl/', pos: 'adj.', meaning: '不可替代的', usage: 'an irreplaceable source of...（……不可替代的源泉）' },
        { word: 'fragmented', phonetic: '/ˈfræɡmentɪd/', pos: 'adj.', meaning: '碎片化的；零散的', usage: 'fragmented information / reading（碎片化信息/阅读）' },
        { word: 'immersing', phonetic: '/ɪˈmɜːrsɪŋ/', pos: 'v.', meaning: '沉浸于；专心于', usage: 'immerse oneself in...（沉浸在……之中）' },
        { word: 'diverse perspectives', phonetic: '/daɪˈvɜːrs pərˈspektɪvz/', pos: 'phrase', meaning: '多元视角', usage: 'examine an issue from diverse perspectives' },
        { word: 'aesthetic taste', phonetic: '/esˈθetɪk teɪst/', pos: 'phrase', meaning: '审美情趣；审美品味', usage: 'elevate one\'s aesthetic taste' }
      ]
    },
    {
      id: 'essay_cet6_ai',
      title: 'Balancing Artificial Intelligence and Human Creativity',
      titleZh: '平衡人工智能与人类创造力',
      category: 'cet6',
      categoryLabel: '六级 CET-6',
      genre: '议论文',
      scoreTag: '高分范文 14.5/15',
      difficulty: 3,
      tags: ['人工智能', '科技与人文', '独立思考'],
      summary: '六级高频科技话题，辩证看待 AI 辅助与人类原创能力的关系，词汇精准、逻辑严密。',
      writingTips: [
        '辩证段落用 "Undeniably, ... Nevertheless, ..." 展示客观立场。',
        '善用非谓语动词和定语从句（such as "while relying excessively on..."）增强句子紧密度。',
        '用 "serve as a catalyst rather than a substitute" 作为核心金句收束全文。'
      ],
      paragraphs: [
        {
          role: 'Introduction',
          roleZh: '引言段 · 提出议题',
          sentences: [
            {
              id: 's1',
              en: 'With the rapid proliferation of generative artificial intelligence, how to preserve human creativity has become a pressing concern.',
              zh: '随着生成式人工智能的迅速普及，如何守护人类创造力已成为一个紧迫的问题。'
            },
            {
              id: 's2',
              en: 'Rather than viewing AI as a threat, we should establish a healthy balance between technological assistance and independent thought.',
              zh: '与其将人工智能视为威胁，我们更应当在技术辅助与独立思考之间建立健康的平衡。',
              note: 'Rather than doing..., we should... 经典观点表达句式。'
            }
          ]
        },
        {
          role: 'Body',
          roleZh: '主体段 · 辩证剖析',
          sentences: [
            {
              id: 's3',
              en: 'Undeniably, intelligent tools streamline repetitive tasks and liberate people to focus on higher-order problem solving.',
              zh: '不可否认，智能工具简化了重复性任务，使人们得以专注于更高层次的问题解决。'
            },
            {
              id: 's4',
              en: 'Nevertheless, excessive reliance on automated outputs can erode critical thinking and homogenize our ideas.',
              zh: '然而，过度依赖自动化生成的内容可能会削弱批判性思维，并使我们的观点趋于同质化。',
              note: '高阶动词：erode（削弱/侵蚀）、homogenize（使同质化）。'
            },
            {
              id: 's5',
              en: 'True innovation stems from lived experience, empathy, and the courage to challenge conventional wisdom—qualities algorithms cannot replicate.',
              zh: '真正的创新源于亲身经历、共情能力以及挑战传统观念的勇气——这些都是算法无法复制的品质。'
            }
          ]
        },
        {
          role: 'Conclusion',
          roleZh: '结尾段 · 总结提炼',
          sentences: [
            {
              id: 's6',
              en: 'In conclusion, artificial intelligence ought to serve as a catalyst for inspiration rather than a substitute for human intellect.',
              zh: '总之，人工智能应当充当激发灵感的催化剂，而非人类智慧的替代品。',
              note: '点睛金句：a catalyst for... rather than a substitute for...'
            }
          ]
        }
      ],
      vocabulary: [
        { word: 'proliferation', phonetic: '/prəˌlɪfəˈreɪʃn/', pos: 'n.', meaning: '激增；迅速扩散', usage: 'the rapid proliferation of digital tools' },
        { word: 'streamline', phonetic: '/ˈstriːmlaɪn/', pos: 'v.', meaning: '简化；使……更高效', usage: 'streamline workflows / repetitive tasks' },
        { word: 'erode', phonetic: '/ɪˈroʊd/', pos: 'v.', meaning: '削弱；逐步侵蚀', usage: 'erode trust / critical thinking' },
        { word: 'conventional wisdom', phonetic: '/kənˈvenʃənl ˈwɪzdəm/', pos: 'phrase', meaning: '传统观念；普遍看法', usage: 'challenge conventional wisdom' },
        { word: 'catalyst', phonetic: '/ˈkætəlɪst/', pos: 'n.', meaning: '催化剂；促进因素', usage: 'serve as a catalyst for innovation' }
      ]
    },
    {
      id: 'essay_kaoyan_persistence',
      title: 'Persistence and Continuous Effort Behind Success',
      titleZh: '成功背后的坚持与持续积累',
      category: 'kaoyan',
      categoryLabel: '考研英语',
      genre: '图画哲理作文',
      scoreTag: '考研一 18/20',
      difficulty: 4,
      tags: ['坚持不懈', '自我成长', '哲理思辨'],
      summary: '考研大作文万能哲理母题，涵盖图画/寓意阐述、多维度原因分析与青年行动号召。',
      writingTips: [
        '第一段简洁揭示寓意，避免赘述细节，用 "What the drawing conveys is..." 引出核心主旨。',
        '第二段从个人成长与社会竞争两个维度展开，句间衔接自然流畅。',
        '结尾段结合青年身份落脚，体现积极向上的价值观。'
      ],
      paragraphs: [
        {
          role: 'Theme',
          roleZh: '开篇段 · 揭示寓意',
          sentences: [
            {
              id: 's1',
              en: 'What this thought-provoking message conveys is simple yet profound: remarkable achievements are rarely born overnight, but forged through sustained perseverance.',
              zh: '这则发人深省的启示简单而深刻：卓越的成就很少一蹴而就，而是在持续的坚持中锻造而成。',
              note: 'What... conveys is... 考研大作文开篇高频主语从句。'
            }
          ]
        },
        {
          role: 'Analysis',
          roleZh: '论证段 · 深层分析',
          sentences: [
            {
              id: 's2',
              en: 'In a fast-paced society obsessed with instant gratification, many individuals abandon their aspirations at the first sign of adversity.',
              zh: '在一个痴迷于即时满足的快节奏社会里，许多人在遭遇最初的逆境时便放弃了理想。'
            },
            {
              id: 's3',
              en: 'Yet history repeatedly demonstrates that steady accumulation turns modest daily progress into extraordinary breakthroughs.',
              zh: '然而历史一再证明，稳步的积累会将微小的日常进步转化为非凡的突破。'
            },
            {
              id: 's4',
              en: 'Just as water wears away stone through persistence rather than force, consistent dedication equips us with resilience when facing uncertainty.',
              zh: '正如水滴石穿靠的是恒心而非蛮力，持续的投入赋予我们在面对不确定性时的韧性。',
              note: '巧用类比：water wears away stone（水滴石穿），地道且加分。'
            }
          ]
        },
        {
          role: 'Action',
          roleZh: '结尾段 · 行动展望',
          sentences: [
            {
              id: 's5',
              en: 'As young strivers, we should anchor ourselves in long-term goals and treat every setback as a stepping stone.',
              zh: '作为年轻的奋斗者，我们应当锚定长远目标，并将每一次挫折视为垫脚石。'
            },
            {
              id: 's6',
              en: 'With unwavering determination and disciplined action, we are bound to turn our blueprints into reality.',
              zh: '怀揣坚定的决心与自律的行动，我们终将把蓝图变为现实。'
            }
          ]
        }
      ],
      vocabulary: [
        { word: 'thought-provoking', phonetic: '/ˈθɔːt prəˌvoʊkɪŋ/', pos: 'adj.', meaning: '发人深省的', usage: 'a thought-provoking cartoon / message' },
        { word: 'perseverance', phonetic: '/ˌpɜːrsəˈvɪrəns/', pos: 'n.', meaning: '毅力；坚持不懈', usage: 'forged through sustained perseverance' },
        { word: 'instant gratification', phonetic: '/ˈɪnstənt ˌɡrætɪfɪˈkeɪʃn/', pos: 'phrase', meaning: '即时满足', usage: 'a society obsessed with instant gratification' },
        { word: 'resilience', phonetic: '/rɪˈzɪliəns/', pos: 'n.', meaning: '韧性；抗逆力', usage: 'equip us with resilience' },
        { word: 'stepping stone', phonetic: '/ˈstepɪŋ stoʊn/', pos: 'phrase', meaning: '垫脚石；进阶阶梯', usage: 'treat setbacks as stepping stones' }
      ]
    },
    {
      id: 'essay_ielts_remote',
      title: 'Remote Work: Productivity Boost or Social Isolation?',
      titleZh: '远程办公：效率提升还是社交孤立？',
      category: 'ielts',
      categoryLabel: '雅思 IELTS',
      genre: 'Task 2 双边讨论',
      scoreTag: 'Band 8.0 范文',
      difficulty: 4,
      tags: ['远程办公', '工作与生活', '职场趋势'],
      summary: '雅思 Task 2 经典双边讨论结构：先探讨灵活办公的效率优势，再分析团队协作隐患，最终提出混合办公折中方案。',
      writingTips: [
        '避免模板化套话，用精准的学术短语（"eliminate grueling commutes", "spontaneous collaboration"）提升 Lexical Resource 分数。',
        '主体段坚持“中心句 + 因果解释 + 具体例证”的 PEEL 展开逻辑。',
        '结尾提出 Hybrid Model 折中立场，体现辩证深度。'
      ],
      paragraphs: [
        {
          role: 'Introduction',
          roleZh: '引言段 · 改写背景与立场',
          sentences: [
            {
              id: 's1',
              en: 'The widespread adoption of remote work has fundamentally reshaped how modern organizations operate.',
              zh: '远程办公的广泛采用从根本上重塑了现代组织的运作方式。'
            },
            {
              id: 's2',
              en: 'While working from home undeniably enhances flexibility and individual output, I contend that a hybrid model is essential to prevent professional isolation.',
              zh: '尽管居家办公无疑提升了灵活性和个人产出，但我认为混合办公模式对于防止职业孤立至关重要。'
            }
          ]
        },
        {
          role: 'Body 1',
          roleZh: '主体段一 · 效率与福祉优势',
          sentences: [
            {
              id: 's3',
              en: 'On the one hand, telecommuting eliminates grueling daily commutes, allowing employees to redirect precious time toward focused work and personal well-being.',
              zh: '一方面，远程办公免去了令人疲惫的日常通勤，使员工能将宝贵时间重新投入到专注工作与个人福祉中。'
            },
            {
              id: 's4',
              en: 'Without frequent office interruptions, many knowledge workers report higher concentration and measurable gains in efficiency.',
              zh: '没有了频繁的办公室打扰，许多知识工作者表示专注度更高，效率也获得了可衡量的提升。'
            }
          ]
        },
        {
          role: 'Body 2',
          roleZh: '主体段二 · 沟通与归属隐患',
          sentences: [
            {
              id: 's5',
              en: 'On the other hand, prolonged physical separation can weaken team cohesion and stifle spontaneous collaboration.',
              zh: '另一方面，长期的物理隔离会削弱团队凝聚力，并抑制自发的协作交流。',
              note: '雅思 8 分地道搭配：weaken team cohesion, stifle spontaneous collaboration。'
            },
            {
              id: 's6',
              en: 'New hires, in particular, may struggle to absorb corporate culture or seek timely mentorship solely through virtual meetings.',
              zh: '尤其是新员工，仅靠线上会议可能很难融入企业文化或获得及时的指导。'
            }
          ]
        },
        {
          role: 'Conclusion',
          roleZh: '结尾段 · 折中方案',
          sentences: [
            {
              id: 's7',
              en: 'In light of these factors, combining flexible remote schedules with regular in-person gatherings offers the most sustainable path forward.',
              zh: '鉴于上述因素，将灵活的远程安排与定期的线下相聚相结合，是最具可持续性的前行路径。'
            }
          ]
        }
      ],
      vocabulary: [
        { word: 'telecommuting', phonetic: '/ˌtelɪkəˈmjuːtɪŋ/', pos: 'n.', meaning: '远程办公', usage: 'remote work 的高级同义替换词' },
        { word: 'grueling', phonetic: '/ˈɡruːəlɪŋ/', pos: 'adj.', meaning: '令人精疲力竭的', usage: 'grueling daily commutes（疲惫的日常通勤）' },
        { word: 'team cohesion', phonetic: '/tiːm koʊˈhiːʒn/', pos: 'phrase', meaning: '团队凝聚力', usage: 'weaken / strengthen team cohesion' },
        { word: 'spontaneous', phonetic: '/spɑːnˈteɪniəs/', pos: 'adj.', meaning: '自发的；即兴的', usage: 'spontaneous collaboration / conversations' },
        { word: 'sustainable', phonetic: '/səˈsteɪnəbl/', pos: 'adj.', meaning: '可持续的', usage: 'the most sustainable path forward' }
      ]
    },
    {
      id: 'essay_gaokao_invitation',
      title: 'An Invitation to the Campus Cultural Festival',
      titleZh: '校园传统文化节邀请信',
      category: 'gaokao',
      categoryLabel: '高考英语',
      genre: '应用文 · 邀请信',
      scoreTag: '满分应用文 15/15',
      difficulty: 2,
      tags: ['邀请信', '传统文化', '校园活动'],
      summary: '高考英语高频应用文体裁，涵盖写信目的、时间地点、核心活动亮点与真诚期待，礼貌自然、即背即用。',
      writingTips: [
        '开头直奔主题："I am writing with great enthusiasm to invite you to..."。',
        '中间用 "Scheduled for..." 过去分词作状语精炼交代时间地点，用并列结构呈现活动亮点。',
        '结尾礼貌收尾并提示回复："Your presence would certainly add brilliance to the event."。'
      ],
      paragraphs: [
        {
          role: 'Opening',
          roleZh: '开头段 · 表明来意',
          sentences: [
            {
              id: 's1',
              en: 'Knowing that you have a keen interest in Chinese heritage, I am writing with great enthusiasm to invite you to our upcoming Campus Cultural Festival.',
              zh: '得知你对中国传统文化怀有浓厚兴趣，我怀着极大热情写信邀请你参加即将举办的校园文化节。',
              note: '分词开头 Knowing that... 自然拉近距离，高频应用文加分句型。'
            }
          ]
        },
        {
          role: 'Details',
          roleZh: '主体段 · 时间地点与亮点',
          sentences: [
            {
              id: 's2',
              en: 'Scheduled for next Saturday afternoon in the school auditorium, the festival aims to celebrate traditional arts through interactive experiences.',
              zh: '文化节定于下周六下午在学校礼堂举行，旨在通过互动体验弘扬传统艺术。'
            },
            {
              id: 's3',
              en: 'A wide array of engaging activities awaits you, ranging from calligraphy workshops and paper-cutting displays to a live folk music performance.',
              zh: '一系列精彩纷呈的活动正等着你，涵盖书法工作坊、剪纸展示以及现场民乐演出。',
              note: 'ranging from... to... 轻松串联多项活动内容。'
            },
            {
              id: 's4',
              en: 'Additionally, you will have the chance to taste authentic regional snacks prepared by student volunteers.',
              zh: '此外，你还将有机会品尝由学生志愿者亲手制作的地道地方小吃。'
            }
          ]
        },
        {
          role: 'Closing',
          roleZh: '结尾段 · 真诚期待',
          sentences: [
            {
              id: 's5',
              en: 'Your presence would certainly add brilliance to the event, and I would be delighted if you could let me know your decision by Thursday.',
              zh: '你的到来必将为活动增光添彩，如能在周四前告知你的决定，我将不胜欣喜。'
            }
          ]
        }
      ],
      vocabulary: [
        { word: 'keen interest', phonetic: '/kiːn ˈɪntrəst/', pos: 'phrase', meaning: '浓厚的兴趣', usage: 'have a keen interest in...' },
        { word: 'Scheduled for', phonetic: '/ˈskedʒuːld fɔːr/', pos: 'phrase', meaning: '定于……举行', usage: 'Scheduled for next Saturday...' },
        { word: 'wide array of', phonetic: '/waɪd əˈreɪ əv/', pos: 'phrase', meaning: '各种各样的；大量的', usage: 'a wide array of engaging activities' },
        { word: 'authentic', phonetic: '/ɔːˈθentɪk/', pos: 'adj.', meaning: '地道的；正宗的', usage: 'authentic regional snacks' },
        { word: 'add brilliance to', phonetic: '/æd ˈbrɪliəns tuː/', pos: 'phrase', meaning: '为……增光添彩', usage: 'Your presence will add brilliance to the event.' }
      ]
    }
  ];

  // Ebbinghaus review intervals (in days)
  var REVIEW_INTERVALS = [1, 2, 4, 7, 15, 30];

  EssayFlow.Data = {
    CATEGORIES: CATEGORIES,
    DEFAULT_GROUPS: DEFAULT_GROUPS,
    BUILTIN_ESSAYS: BUILTIN_ESSAYS,
    REVIEW_INTERVALS: REVIEW_INTERVALS
  };
})(window);

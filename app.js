/**
 * 莫声·张｜品牌总站与场景互动决策工具箱
 * 说明：新增每一期工具或节目时，只需向下方 TOOLS_CATALOG / EPISODES_CATALOG 追加一条对象即可自动渲染。
 */

const SANBIAO_PILLARS = {
  ben: {
    question: '第一表 · 看「本」：依据到底在哪？',
    explain: '不靠链接存不存在、语气够不够笃定来判断。点进一手出处，分清主观态度与客观数据，核对前提边界。',
    checks: [
      '分清态度与数据：受访者主观感受 ≠ 经过测算的客观事实。',
      '盯住样本与前提：特定人群/特定实验条件，套回你的处境还成立吗？',
      '抓出逻辑跳跃：别把“同时发生”的相关性偷换成“一定导致”的因果承诺。',
    ],
    redlineTag: '看「本」核心红线',
    redlineTitle: '查不到一手原文 → 心里先标「待核实」',
    redlineText: '哪怕链接点得开、文章也体面，只要原文没证明你准备采纳的那句结论，就绝不当成既有事实往下推。',
  },
  yuan: {
    question: '第二表 · 看「原」：错了，代价谁扛？',
    explain: '核查要花时间，不靠勤快靠风险分级。低代价可逆的事随手过；一旦错不起，就必须把核对节奏压慢。',
    checks: [
      '风险线一（可修正性）：内部草稿、日常整理错一点随手可改，不必逐字溯源。',
      '风险线二（外溢与沉淀）：涉及资金进出、对外承诺、职业方向与信誉，一旦判错多年难挽回。',
      '责任归属清醒：AI 不会替你赔钱，权威专家也不会替你担责，站在原地买单的只有你自己。',
    ],
    redlineTag: '看「原」铁律',
    redlineTitle: '后果越不可逆，核对就要越慢',
    redlineText: '面对离职转行、大额投入、签约合伙等高代价节点，强制给自己留出冷静期与第三方交叉核实窗口。',
  },
  yong: {
    question: '第三表 · 看「用」：落到拍板前，我凭什么采用？',
    explain: '知道道理不难，难在动手拍板那一刻守住动作边界。证据不够一半时，把未知摆桌面，而不是靠脑补圆过去。',
    checks: [
      '红线 01：原文查不到 → 立刻暂停，不把顺畅表达当成事实继续推导。',
      '红线 02：涉对外承诺、金钱或他人利益 → 拿合同、流水与当事人确认逐条核对。',
      '红线 03：证据只撑得起一半把握 → 把未知边界摆上桌面，先做低成本小步验证。',
    ],
    redlineTag: '看「用」底线',
    redlineTitle: '工具语气再肯定 ≠ 你已经完成了思考',
    redlineText: '真正的判断力，是在别人三秒秒答的时候，敢因为证据不够而让自己先停一下。',
  },
};

const TOOLS_CATALOG = [
  {
    id: 'tool-001',
    num: '工具 001',
    category: 'info',
    categoryLabel: '信息与 AI 核查',
    status: 'live',
    statusLabel: '已上线 · 可直接使用',
    title: '判断，别外包：真链接失真与三表推演器',
    desc: '针对 AI 报告、行业分析、权威建议“看着有出处实则失真”的场景，3 分钟模拟踩坑并生成个人决策清单。',
    bullets: [
      '2 个真实沉浸式演练（员工培训幻觉 / AI 高回报诱饵）',
      '「本·原·用」9 题自测打分 + 一键导出手机核查图',
      '附带可直接复制的「清醒核实话术」',
    ],
    href: 'tools/001-panduan-biewaibao.html',
    cta: '进入 001 推演器',
  },
  {
    id: 'tool-002',
    num: '工具 002',
    category: 'choice',
    categoryLabel: '关键选择（工作 / 人生）',
    status: 'new',
    statusLabel: '本期新增 · 无需输入直接点选',
    title: '人生岔路口：动与不动三表推演器',
    desc: '专为 30–45 岁成年人面对离职跳槽、副业合伙掏钱、接手高风险岗位时设计的「冷静刹车与行动清单」工具。',
    bullets: [
      '覆盖 3 大高压岔路口（离职 / 副业投入 / 内部转岗）',
      '现金流安全垫 × 不可逆代价 × 依据扎实度三维量表',
      '输出绿/黄/红灯结论 + 定制缓兵话术 + 一键复制分析单',
    ],
    href: 'tools/002-rensheng-chalukou.html',
    cta: '进入 002 推演器',
  },
  {
    id: 'tool-003',
    num: '工具 003（筹备中）',
    category: 'upcoming',
    categoryLabel: '职场边界（即将上线）',
    status: 'soon',
    statusLabel: '规划排期中',
    title: '拒绝与边界：一次性失望 vs 反复忽视自测',
    desc: '针对“不好意思拒绝同事/亲友/客户请求”的处境，区分对方是一次性求助还是长期消耗，并生成低冲突拒绝话术。',
    bullets: [
      '辨别「情绪内疚」与「真实责任边界」',
      '3 种不同关系亲疏的体面拒绝模板',
      '即将随后续节目同步开放',
    ],
    href: null,
    cta: '即将上线',
  },
];

const TALK_SCRIPT =
  '“你给的这个思路/方案很清楚，我想先对照一下原始依据和适用条件，确认清楚咱们各自承担的边界和风险，明天再给你明确答复。”';

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    el.style.display = 'none';
  }, 2200);
}

function copyText(text, okMsg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(
      () => showToast(okMsg),
      () => fallbackCopy(text, okMsg)
    );
  } else {
    fallbackCopy(text, okMsg);
  }
}

function fallbackCopy(text, okMsg) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(okMsg);
  } catch {
    showToast('当前环境不支持自动复制，请长按手动复制');
  }
  document.body.removeChild(ta);
}

function renderSanbiao(key) {
  const data = SANBIAO_PILLARS[key];
  if (!data) return;

  document.querySelectorAll('.sanbiao-tab').forEach((btn) => {
    const active = btn.dataset.pillar === key;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  const body = document.getElementById('sanbiao-body');
  if (!body) return;
  body.innerHTML = `
    <div>
      <h3 class="sanbiao-question">${data.question}</h3>
      <p class="sanbiao-explain">${data.explain}</p>
      <ul class="sanbiao-checks">
        ${data.checks.map((item) => `<li>${item}</li>`).join('')}
      </ul>
    </div>
    <div class="sanbiao-redline">
      <small>${data.redlineTag}</small>
      <h3>${data.redlineTitle}</h3>
      <p>${data.redlineText}</p>
    </div>
  `;
}

function renderTools(filter = 'all') {
  const grid = document.getElementById('tools-grid');
  if (!grid) return;

  const list = TOOLS_CATALOG.filter((item) => {
    if (filter === 'all') return true;
    return item.category === filter;
  });

  grid.innerHTML = list
    .map((item) => {
      const badgeClass =
        item.status === 'new' ? 'badge-new' : item.status === 'live' ? 'badge-live' : 'badge-soon';
      const cardClass = item.status === 'soon' ? 'tool-card upcoming' : 'tool-card';
      const btnHtml = item.href
        ? `<a class="btn ${item.status === 'new' ? 'btn-gold' : 'btn-bamboo'}" href="${item.href}">${item.cta} →</a>`
        : `<button class="btn btn-outline" type="button" disabled style="opacity:0.65;cursor:not-allowed;">${item.cta}</button>`;

      return `
        <article class="${cardClass}">
          <div>
            <div class="tool-top-row">
              <span class="badge ${badgeClass}">${item.statusLabel}</span>
              <span class="tool-num">${item.num}</span>
            </div>
            <h3>${item.title}</h3>
            <p>${item.desc}</p>
            <ul class="tool-bullets">
              ${item.bullets.map((b) => `<li>${b}</li>`).join('')}
            </ul>
          </div>
          <div class="tool-actions">${btnHtml}</div>
        </article>
      `;
    })
    .join('');
}

document.addEventListener('DOMContentLoaded', () => {
  // Mobile nav drawer
  const toggleBtn = document.getElementById('nav-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (toggleBtn && drawer) {
    toggleBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Sanbiao interactive tabs
  document.querySelectorAll('.sanbiao-tab').forEach((btn) => {
    btn.addEventListener('click', () => renderSanbiao(btn.dataset.pillar));
  });
  renderSanbiao('ben');

  // Toolbox filter chips
  document.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      renderTools(chip.dataset.filter);
    });
  });
  renderTools('all');

  // Modal preview for checkcard PNG
  const modal = document.getElementById('card-modal');
  const openCardBtns = [
    document.getElementById('open-card-modal'),
    document.getElementById('preview-card-btn'),
  ];
  const closeCardBtn = document.getElementById('close-card-modal');

  openCardBtns.forEach((btn) => {
    if (btn && modal) {
      btn.addEventListener('click', () => modal.classList.add('open'));
    }
  });
  if (closeCardBtn && modal) {
    closeCardBtn.addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
  }

  // Copy buttons
  const copyKeywordBtn = document.getElementById('copy-keyword-btn');
  if (copyKeywordBtn) {
    copyKeywordBtn.addEventListener('click', () =>
      copyText('尺子', '已复制关键词「尺子」，打开公众号发送即可领长图')
    );
  }

  const copyTalkBtn = document.getElementById('copy-talk-btn');
  if (copyTalkBtn) {
    copyTalkBtn.addEventListener('click', () =>
      copyText(TALK_SCRIPT, '已复制「清醒核实话术」，可直接发给对方')
    );
  }
});

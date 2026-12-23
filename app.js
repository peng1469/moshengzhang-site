/**
 * 莫声·张｜X3-A 敦煌青橙电影 × 宣纸石青官网交互逻辑
 * 架构说明：
 * - 全部数据读取自 window.MSZ_DATA（兼容 file:// 双击预览，零构建依赖）。
 * - 预留 window.MSZ_REMOTE_ADAPTER 异步插槽，阶段 B 接入 Vercel + LLM Agentic RAG 时无需改动 UI。
 */

(function () {
  const DATA = window.MSZ_DATA;
  if (!DATA) return;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      el.style.display = 'none';
    }, 2400);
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
      showToast('当前环境不支持自动复制，请长按手动选择复制');
    }
    document.body.removeChild(ta);
  }

  /* ===== 1. 鼠标跟随暗金微光 ===== */
  function initSpotlight() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest('.spotlight-card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  }

  /* ===== 2. 移动端导航抽屉 ===== */
  function initMobileNav() {
    const toggle = document.getElementById('nav-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (!toggle || !drawer) return;
    toggle.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    drawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        drawer.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ===== 3. 通用高清长图 Lightbox ===== */
  function openModal(title, imgSrc, downloadName) {
    const modal = document.getElementById('card-modal');
    const titleEl = document.getElementById('modal-title');
    const imgEl = document.getElementById('modal-img');
    const dlEl = document.getElementById('modal-download');
    if (!modal || !imgEl) return;
    titleEl.textContent = title || '高清长图预览';
    imgEl.src = imgSrc;
    imgEl.alt = title || '高清核查长图';
    if (dlEl) {
      dlEl.href = imgSrc;
      dlEl.setAttribute('download', downloadName || '莫声张_核查长图.png');
    }
    modal.classList.add('open');
  }

  function initModal() {
    const modal = document.getElementById('card-modal');
    const closeBtn = document.getElementById('close-card-modal');
    if (!modal) return;
    if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') modal.classList.remove('open');
    });
  }

  /* ===== 4. Hero 右侧三表案头尺 ===== */
  function renderRuler(key) {
    const p = DATA.sanbiaoPillars[key];
    const panel = document.getElementById('ruler-panel');
    const srcEl = document.getElementById('ruler-source');
    if (!p || !panel) return;
    document.querySelectorAll('.ruler-tab').forEach((btn) => {
      const active = btn.dataset.pillar === key;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (srcEl) srcEl.textContent = p.source;
    panel.innerHTML = `
      <h2 class="ruler-panel-title">${escapeHtml(p.question)}</h2>
      <p class="ruler-panel-summary">${escapeHtml(p.summary)}</p>
      <ul class="ruler-checks">
        ${p.checks.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
      </ul>
      <div class="ruler-bottom-rule">${escapeHtml(p.rule)}</div>
    `;
  }

  function initRuler() {
    document.querySelectorAll('.ruler-tab').forEach((btn) => {
      btn.addEventListener('click', () => renderRuler(btn.dataset.pillar));
    });
    renderRuler('ben');
  }

  /* ===== 5. 镇站模块 1：6 大高代价决策风险图谱 ===== */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  let activeRiskId = DATA.riskNodes[0].id;

  function renderAtlas() {
    const edgesG = document.getElementById('atlas-edges');
    const nodesG = document.getElementById('atlas-nodes');
    const mobilePicker = document.getElementById('atlas-mobile-picker');
    if (!edgesG || !nodesG) return;

    edgesG.innerHTML = '';
    nodesG.innerHTML = '';
    if (mobilePicker) mobilePicker.innerHTML = '';

    DATA.riskNodes.forEach((node) => {
      const isActive = node.id === activeRiskId;

      // 连线
      const path = document.createElementNS(SVG_NS, 'path');
      const cx = (280 + node.x) / 2;
      const cy = (232 + node.y) / 2 + (node.x < 280 ? -14 : 14);
      path.setAttribute('d', `M 280 232 Q ${cx} ${cy} ${node.x} ${node.y}`);
      path.setAttribute('class', `atlas-edge${isActive ? ' active' : ''}`);
      edgesG.appendChild(path);

      // 节点组
      const g = document.createElementNS(SVG_NS, 'g');
      g.setAttribute('class', `atlas-node ${node.status}${isActive ? ' active' : ''}`);
      g.setAttribute('transform', `translate(${node.x},${node.y})`);
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', `${node.shortName}，${node.subLabel}`);

      const pulse = document.createElementNS(SVG_NS, 'circle');
      pulse.setAttribute('class', 'node-pulse');
      pulse.setAttribute('r', '52');
      g.appendChild(pulse);

      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('class', 'node-ring');
      rect.setAttribute('x', '-60');
      rect.setAttribute('y', '-29');
      rect.setAttribute('width', '120');
      rect.setAttribute('height', '58');
      rect.setAttribute('rx', '16');
      g.appendChild(rect);

      const t1 = document.createElementNS(SVG_NS, 'text');
      t1.setAttribute('class', 'node-title');
      t1.setAttribute('y', '-3');
      t1.textContent = node.shortName;
      g.appendChild(t1);

      const t2 = document.createElementNS(SVG_NS, 'text');
      t2.setAttribute('class', 'node-sub');
      t2.setAttribute('y', '15');
      t2.textContent = node.subLabel;
      g.appendChild(t2);

      const activate = () => {
        activeRiskId = node.id;
        renderAtlas();
      };
      g.addEventListener('click', activate);
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      });
      nodesG.appendChild(g);

      // 移动端选择器
      if (mobilePicker) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `atlas-mobile-btn${isActive ? ' active' : ''}`;
        btn.innerHTML = `<strong>${escapeHtml(node.shortName)}</strong><span>${escapeHtml(node.subLabel)}</span>`;
        btn.addEventListener('click', activate);
        mobilePicker.appendChild(btn);
      }
    });

    renderAtlasDetail();
  }

  function renderAtlasDetail() {
    const detail = document.getElementById('atlas-detail');
    const node = DATA.riskNodes.find((n) => n.id === activeRiskId) || DATA.riskNodes[0];
    if (!detail || !node) return;
    const isLive = node.status === 'live';

    detail.innerHTML = `
      <div>
        <div class="detail-meta-row">
          <span class="status-badge ${isLive ? 'live' : 'upcoming'}">${escapeHtml(node.subLabel)}</span>
          <span style="font-size:12px;color:var(--text-muted);">${escapeHtml(node.source)}</span>
        </div>
        <p class="detail-pain">${escapeHtml(node.painQuote)}</p>
        <div class="detail-trap"><strong>常见认知陷阱：</strong>${escapeHtml(node.trapName)}</div>
        <ul class="detail-redlines">
          ${node.redlines.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
        </ul>
      </div>
      <div>
        <div class="script-quote-box">
          <small>今晚可直接复制的体面原话</small>
          <p>${escapeHtml(node.script)}</p>
        </div>
        <div class="detail-actions" style="margin-top:14px;">
          <button class="btn btn-gold btn-sm" type="button" id="atlas-copy-script">复制这句原话</button>
          <a class="btn btn-ghost btn-sm" href="${escapeHtml(node.toolHref)}">${escapeHtml(node.toolLabel)} →</a>
          ${node.cardImg ? `<button class="btn btn-subtle btn-sm" type="button" id="atlas-open-card">看核查长图</button>` : ''}
        </div>
      </div>
    `;

    const copyBtn = document.getElementById('atlas-copy-script');
    if (copyBtn) {
      copyBtn.addEventListener('click', () =>
        copyText(node.script, `已复制「${node.shortName}」体面原话，可直接发消息`)
      );
    }
    const cardBtn = document.getElementById('atlas-open-card');
    if (cardBtn && node.cardImg) {
      cardBtn.addEventListener('click', () =>
        openModal(node.cardTitle, node.cardImg, `莫声张_${node.shortName}_核查卡.png`)
      );
    }
  }

  /* ===== 6. 镇站模块 2：问莫声·张 纯前端三表诊脉台 ===== */
  function scoreKnowledge(query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return null;
    let best = null;
    let bestScore = 0;

    DATA.askKnowledge.forEach((item) => {
      let score = 0;
      item.keywords.forEach((kw) => {
        if (q.includes(kw.toLowerCase())) score += 3;
      });
      if (item.category && q.includes(item.category.toLowerCase())) score += 2;
      // 双向字词微匹配，防止长问句错过短关键词
      const cleanTokens = q.replace(/[？?！!，,。.\s]+/g, '');
      if (cleanTokens.length >= 2 && item.sampleQuestion.includes(cleanTokens.slice(0, 3))) {
        score += 1;
      }
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    });

    return bestScore > 0 ? best : null;
  }

  function fillIntakeAndJump(queryText) {
    const input = document.getElementById('in-choice');
    if (input && queryText) input.value = queryText;
    const sec = document.getElementById('service-69');
    if (sec) sec.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      if (input) input.focus();
    }, 520);
  }

  function renderAskResult(entry, originalQuery) {
    const box = document.getElementById('ask-result');
    if (!box) return;

    if (!entry) {
      box.innerHTML = `
        <div class="ask-result-head">
          <span class="source-pill">通用三表初筛框架 · 暂未命中单一专题</span>
          <span style="font-size:12px;color:var(--text-muted);">依据：《墨子·非命上》三表法</span>
        </div>
        <p class="ask-anchor">这个问题涉及具体细节，先别急着找标准答案。按「本·原·用」三步自检一遍，最容易漏掉的盲区自己就会浮出来：</p>
        <ul class="ask-redlines">
          <li><strong>1. 问「本」查真依据：</strong>撇开情绪和对方口头承诺，白纸黑字、历史流水或独立一线当事人的反馈在哪？</li>
          <li><strong>2. 问「原」算最坏账：</strong>若半年后结果最糟，会不会动摇家里 ≥ 6 个月刚性底钱、或触发借贷与连带担保？</li>
          <li><strong>3. 问「用」立缓兵线：</strong>拿不准时给自己留出 72 小时冷静期，先用低成本、可逆的一小步去试真实反馈。</li>
        </ul>
        <div class="ask-result-footer">
          <span style="font-size:13px;color:var(--text-sub);">你的处境更具体？带入下方「2 分钟处境收集表」，先免费回 3 句针对性核查方向。</span>
          <button class="btn btn-gold btn-sm" type="button" id="ask-to-intake">带入 2 分钟处境收集表 →</button>
        </div>
      `;
      const btn = document.getElementById('ask-to-intake');
      if (btn) btn.addEventListener('click', () => fillIntakeAndJump(originalQuery));
      return;
    }

    box.innerHTML = `
      <div class="ask-result-head">
        <span class="source-pill">出处：${escapeHtml(entry.sourceLabel)}</span>
        <span class="status-badge live">${escapeHtml(entry.category)}</span>
      </div>
      <p class="ask-anchor">${escapeHtml(entry.anchorReply)}</p>
      <ul class="ask-redlines">
        ${entry.redlines.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
      </ul>
      <div class="script-quote-box">
        <small>对应可复制体面原话</small>
        <p>${escapeHtml(entry.script)}</p>
      </div>
      <div class="ask-result-footer">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-gold btn-sm" type="button" id="ask-copy-script">复制这句原话</button>
          <a class="btn btn-ghost btn-sm" href="${escapeHtml(entry.actionHref)}">${escapeHtml(entry.actionLabel)} →</a>
          ${entry.cardImg ? `<button class="btn btn-subtle btn-sm" type="button" id="ask-open-card">查看配套核查卡</button>` : ''}
        </div>
        <button class="btn btn-subtle btn-sm" type="button" id="ask-to-intake">处境更复杂？带入收集表 →</button>
      </div>
    `;

    const copyBtn = document.getElementById('ask-copy-script');
    if (copyBtn) copyBtn.addEventListener('click', () => copyText(entry.script, '已复制对应体面原话'));
    const cardBtn = document.getElementById('ask-open-card');
    if (cardBtn && entry.cardImg) {
      cardBtn.addEventListener('click', () => openModal(entry.cardTitle, entry.cardImg, '莫声张_配套核查卡.png'));
    }
    const intakeBtn = document.getElementById('ask-to-intake');
    if (intakeBtn) intakeBtn.addEventListener('click', () => fillIntakeAndJump(originalQuery || entry.sampleQuestion));
  }

  async function runAskQuery(queryText) {
    const q = (queryText || '').trim();
    const box = document.getElementById('ask-result');
    if (!box) return;

    box.classList.add('loading');

    // 预留阶段 B 真 AI RAG 适配器插槽（挂载 window.MSZ_REMOTE_ADAPTER 即可无感升级）
    if (typeof window.MSZ_REMOTE_ADAPTER === 'function') {
      try {
        const remote = await window.MSZ_REMOTE_ADAPTER(q);
        box.classList.remove('loading');
        renderAskResult(remote, q);
        return;
      } catch {
        // 远端异常时自动优雅降级为本地知识库检索
      }
    }

    setTimeout(() => {
      const hit = scoreKnowledge(q);
      box.classList.remove('loading');
      renderAskResult(hit, q);
    }, 180);
  }

  function initAskModule() {
    const chipsWrap = document.getElementById('prompt-chips');
    const form = document.getElementById('ask-form');
    const input = document.getElementById('ask-input');

    if (chipsWrap) {
      chipsWrap.innerHTML = DATA.quickPrompts
        .map((q) => `<button class="prompt-chip" type="button">${escapeHtml(q)}</button>`)
        .join('');
      chipsWrap.querySelectorAll('.prompt-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          const text = chip.textContent;
          if (input) input.value = text;
          runAskQuery(text);
        });
      });
    }

    if (form && input) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        runAskQuery(input.value);
      });
    }

    // 默认展示 EP.004 熟人合伙精选回答，避免空屏
    renderAskResult(DATA.askKnowledge[0], DATA.askKnowledge[0].sampleQuestion);
  }

  /* ===== 7. 场景互动决策工具箱 ===== */
  function renderTools(filter) {
    const grid = document.getElementById('tools-grid');
    if (!grid) return;
    const list = DATA.toolsCatalog.filter((item) => filter === 'all' || item.category === filter);
    grid.innerHTML = list
      .map((item) => {
        const isFeatured = item.status === 'featured';
        return `
          <article class="tool-card spotlight-card${isFeatured ? ' featured' : ''}">
            <div>
              <div class="tool-top">
                <span class="status-badge ${isFeatured ? 'featured' : 'live'}">${escapeHtml(item.statusLabel)}</span>
                <span class="tool-num">${escapeHtml(item.num)}</span>
              </div>
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.desc)}</p>
              <ul class="tool-bullets">
                ${item.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
              </ul>
            </div>
            <div>
              <a class="btn ${isFeatured ? 'btn-gold' : 'btn-ghost'}" href="${escapeHtml(item.href)}">${escapeHtml(item.cta)} →</a>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function initToolbox() {
    document.querySelectorAll('.filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        renderTools(chip.dataset.filter);
      });
    });
    renderTools('all');
  }

  /* ===== 8. 节目档案与核查长图库 ===== */
  function initEpisodes() {
    const grid = document.getElementById('episodes-grid');
    if (!grid) return;
    grid.innerHTML = DATA.episodesCatalog
      .map(
        (ep) => `
          <article class="episode-card spotlight-card">
            <div class="episode-cover">
              <img src="${escapeHtml(ep.cover)}" alt="${escapeHtml(ep.code)} ${escapeHtml(ep.title)}" loading="lazy" />
              <span class="episode-code-tag">${escapeHtml(ep.code)} · ${escapeHtml(ep.column)}</span>
            </div>
            <div class="episode-body">
              <div>
                <div class="episode-meta">
                  <span>${escapeHtml(ep.duration)}</span>
                  <span>口令：${escapeHtml(ep.keyword)}</span>
                </div>
                <h3>${escapeHtml(ep.title)}</h3>
                <p>${escapeHtml(ep.summary)}</p>
                <div class="episode-classic">原典依据：${escapeHtml(ep.classic)}</div>
              </div>
              <div class="episode-actions">
                <a class="btn btn-gold btn-sm" href="${escapeHtml(ep.toolHref)}">打开推演器 →</a>
                <button class="btn btn-ghost btn-sm" type="button" data-open-card="${escapeHtml(ep.id)}">看核查长图</button>
                <button class="btn btn-subtle btn-sm" type="button" data-copy-kw="${escapeHtml(ep.keyword)}">复制口令「${escapeHtml(ep.keyword)}」</button>
              </div>
            </div>
          </article>
        `
      )
      .join('');

    grid.querySelectorAll('[data-open-card]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ep = DATA.episodesCatalog.find((x) => x.id === btn.dataset.openCard);
        if (ep) openModal(`${ep.code}｜《${ep.title}》手机核查卡`, ep.cardImg, ep.cardDownloadName);
      });
    });

    grid.querySelectorAll('[data-copy-kw]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const kw = btn.dataset.copyKw;
        copyText(kw, `已复制公众号领卡口令「${kw}」`);
      });
    });
  }

  /* ===== 9. ¥69 暖宣纸示范样张 ===== */
  let activeScriptIdx = 0;

  function initDossier() {
    const el = document.getElementById('sample-dossier');
    const s = DATA.sampleReport69;
    if (!el || !s) return;

    el.innerHTML = `
      <div class="dossier-head">
        <div>
          <div class="dossier-kicker">${escapeHtml(s.code)} · 真实交付示范样张</div>
          <h3>${escapeHtml(s.title)}</h3>
        </div>
        <div class="dossier-price-tag">
          <strong>¥69</strong>
          <span>24h 书面交付 + 7天回访</span>
        </div>
      </div>

      <p class="dossier-meta">${escapeHtml(s.meta)}</p>

      <div class="dossier-signal">
        <strong>🔴 ${escapeHtml(s.signalLabel)}</strong>
        <p>${escapeHtml(s.signalReason)}</p>
      </div>

      <div class="dossier-subhead">
        <span>问「本」· 5 项硬数据核查清单</span>
        <small>点击可勾选体验</small>
      </div>
      <div class="ben-checklist">
        ${s.benItems
          .map(
            (item) => `
              <label class="ben-row">
                <input type="checkbox" />
                <div class="ben-row-body">
                  <div class="ben-row-top">
                    <strong>${escapeHtml(item.num)} · ${escapeHtml(item.title)}</strong>
                    <span class="ben-badge ${item.type}">${escapeHtml(item.status)}</span>
                  </div>
                  <p>${escapeHtml(item.desc)}</p>
                </div>
              </label>
            `
          )
          .join('')}
      </div>

      <div class="dossier-subhead">
        <span>问「原」· 最坏账与不可逆红线</span>
      </div>
      <ul style="padding-left:18px;font-size:12.8px;color:var(--paper-muted);display:flex;flex-direction:column;gap:5px;margin-bottom:18px;">
        ${s.yuanChecks.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
      </ul>

      <div class="dossier-subhead">
        <span>问「用」· 3 句定制体面沟通原话</span>
      </div>
      <div class="dossier-script-tabs" id="dossier-script-tabs">
        ${s.scripts
          .map(
            (sc, i) =>
              `<button class="d-tab${i === 0 ? ' active' : ''}" type="button" data-idx="${i}">${escapeHtml(sc.tab)}</button>`
          )
          .join('')}
      </div>
      <div class="dossier-script-box" id="dossier-script-box"></div>

      <div class="dossier-actions">
        <a class="btn btn-paper-dark btn-sm" href="sample-report.html">在线把玩完整互动版 →</a>
        <button class="btn btn-paper-outline btn-sm" type="button" id="dossier-copy-script">复制当前原话</button>
        <button class="btn btn-paper-outline btn-sm" type="button" id="dossier-view-png">放大完整暗金样张 PNG</button>
        <a class="btn btn-paper-outline btn-sm" href="${escapeHtml(s.fullPdf)}" download="莫声张_69元专属三表分析单_示范样张.pdf">下载 A4 PDF</a>
      </div>
    `;

    el.querySelectorAll('.ben-row input').forEach((cb) => {
      cb.addEventListener('change', () => {
        cb.closest('.ben-row').classList.toggle('checked', cb.checked);
      });
    });

    const renderScript = () => {
      const sc = s.scripts[activeScriptIdx];
      const box = document.getElementById('dossier-script-box');
      if (box && sc) {
        box.innerHTML = `<small>${escapeHtml(sc.label)}</small><p>${escapeHtml(sc.text)}</p>`;
      }
      el.querySelectorAll('.d-tab').forEach((t) => {
        t.classList.toggle('active', Number(t.dataset.idx) === activeScriptIdx);
      });
    };

    el.querySelectorAll('.d-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeScriptIdx = Number(btn.dataset.idx);
        renderScript();
      });
    });
    renderScript();

    document.getElementById('dossier-copy-script').addEventListener('click', () => {
      const sc = s.scripts[activeScriptIdx];
      copyText(sc.text, '已复制示范分析单原话');
    });
    document.getElementById('dossier-view-png').addEventListener('click', () => {
      openModal('示范样张｜¥69《专属三表决策分析单》完整高清长图', s.fullPng, '莫声张_69元示范样张_EP004熟人合伙.png');
    });
  }

  /* ===== 10. 2 分钟处境收集生成器 ===== */
  function initIntake() {
    const presetsWrap = document.getElementById('intake-presets');
    const form = document.getElementById('intake-form');
    const outBox = document.getElementById('intake-output-box');
    const outText = document.getElementById('intake-output-text');

    if (presetsWrap) {
      presetsWrap.innerHTML = DATA.intakePresets
        .map((p, i) => `<button class="preset-chip" type="button" data-p="${i}">${escapeHtml(p.label)}</button>`)
        .join('');
      presetsWrap.querySelectorAll('.preset-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = DATA.intakePresets[Number(btn.dataset.p)];
          document.getElementById('in-choice').value = p.choice;
          document.getElementById('in-cost').value = p.cost;
          document.getElementById('in-fear').value = p.fear;
          showToast(`已填入「${p.label}」模板，可按实际微调`);
        });
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const choice = document.getElementById('in-choice').value.trim() || '（待补充）';
        const cost = document.getElementById('in-cost').value.trim() || '（待补充）';
        const pressure = document.getElementById('in-pressure').value.trim() || '（待补充）';
        const bottom = document.getElementById('in-bottom').value;
        const fear = document.getElementById('in-fear').value.trim() || '（待补充）';

        const formatted = [
          '【莫声·张｜2 分钟处境收集表（脱敏填写）】',
          `1. 纠结的具体选择：${choice}`,
          `2. 涉及多大代价：${cost}`,
          `3. 对方目前表态/催促：${pressure}`,
          `4. 最坏结果是否动底钱：${bottom}`,
          `5. 当前最担心什么：${fear}`,
        ].join('\n');

        if (outText && outBox) {
          outText.textContent = formatted;
          outBox.classList.add('open');
        }
        copyText(formatted, '已生成并复制！打开公众号「莫声·张」粘贴发送即可');
      });
    }
  }

  /* ===== 11. 阶段演进透明看板 ===== */
  function initRoadmap() {
    const grid = document.getElementById('roadmap-grid');
    const footerSched = document.getElementById('footer-schedule');
    const m = DATA.studioMetrics;
    if (footerSched) {
      footerSched.textContent = `全平台同名搜索「${DATA.brand.name}」 · ${m.updateSchedule}`;
    }
    if (!grid) return;

    const epPct = Math.min(100, Math.round((m.episodesLive / m.episodesTarget) * 100));
    const casePct = Math.min(100, Math.round((m.casesLive / m.casesTarget) * 100));

    grid.innerHTML = `
      <div class="roadmap-card spotlight-card">
        <span class="status-badge upcoming">阶段 B · 筹备中</span>
        <h3>场景互动决策工具箱 · 年度会员（创始价 ¥199/年）</h3>
        <p>含 6 赛道 × 24 场景武器库、核查卡原话全集与 7 天追踪案例剧场。达成双门槛后正式启售，当前可先体验防坑账对比器与 24 场景切口。</p>
        <div class="progress-item">
          <div class="progress-label"><span>主片长视频沉淀</span><span>${m.episodesLive} / ${m.episodesTarget} 期</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${epPct}%"></div></div>
        </div>
        <div class="progress-item">
          <div class="progress-label"><span>真实脱敏书面案例（含 7 天回访）</span><span>${m.casesLive} / ${m.casesTarget} 例</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${casePct}%"></div></div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;">
          <a class="btn btn-gold btn-sm" href="vip.html">进入年卡全景体验馆 →</a>
          <a class="btn btn-subtle btn-sm" href="assets/brochure_stage_b_vip.pdf" download="莫声张_年卡权益介绍手册_创始价199.pdf">下载手册 PDF</a>
        </div>
      </div>

      <div class="roadmap-card spotlight-card">
        <span class="status-badge upcoming">阶段 C · 按需邀约</span>
        <h3>熟客 1v1 深度顾问 &amp; B 端团队沟通与决策实训</h3>
        <p>先做「90 秒团队决策内耗体检」：自动生成三维雷达、诊断拍脑袋立项/背锅内耗病灶，匹配半天或一天工作坊（¥1 万–¥5 万/场）及熟客深度顾问。</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px;">
          <a class="btn btn-gold btn-sm" href="enterprise.html">开始 90 秒企业体检 →</a>
          <a class="btn btn-subtle btn-sm" href="assets/brochure_stage_c_enterprise.pdf" download="莫声张_B端团队沟通与决策实训包_对外方案书.pdf">下载方案书 PDF</a>
        </div>
      </div>
    `;
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSpotlight();
    initMobileNav();
    initModal();
    initRuler();
    renderAtlas();
    initAskModule();
    initToolbox();
    initEpisodes();
    initDossier();
    initIntake();
    initRoadmap();
  });
})();

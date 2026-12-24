/* 莫声·张｜盲派命理研习社（MoSheng Bazi）
 * 前店免费「盲派结构初测」纯前端内核（零服务器 / 零 AI 账单 / 不泄露完整 99 节规则总典）
 * 对齐 bazi_tool.mjs [R0-03] 问真口径：北京时间东经120° + 均时差 + ec.setSect(1) 不选早晚子时
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.MSZ_BAZI_HOOK = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STEMS = {
    '甲': { el: '木', yang: 1 }, '乙': { el: '木', yang: 0 },
    '丙': { el: '火', yang: 1 }, '丁': { el: '火', yang: 0 },
    '戊': { el: '土', yang: 1 }, '己': { el: '土', yang: 0 },
    '庚': { el: '金', yang: 1 }, '辛': { el: '金', yang: 0 },
    '壬': { el: '水', yang: 1 }, '癸': { el: '水', yang: 0 },
  };
  const BRANCHES = {
    '子': { el: '水' }, '丑': { el: '土', tomb: '湿土金库' },
    '寅': { el: '木' }, '卯': { el: '木' },
    '辰': { el: '土', tomb: '湿土木库' }, '巳': { el: '火' },
    '午': { el: '火' }, '未': { el: '土', tomb: '燥土木库' },
    '申': { el: '金' }, '酉': { el: '金' },
    '戌': { el: '土', tomb: '燥土火库' }, '亥': { el: '水' },
  };
  const HIDDEN_STEMS = {
    '子': ['癸'], '丑': ['己', '癸', '辛'], '寅': ['甲', '丙', '戊'],
    '卯': ['乙'], '辰': ['戊', '乙', '癸'], '巳': ['丙', '庚', '戊'],
    '午': ['丁', '己'], '未': ['己', '丁', '乙'], '申': ['庚', '壬', '戊'],
    '酉': ['辛'], '戌': ['戊', '辛', '丁'], '亥': ['壬', '甲'],
  };
  const GEN_NEXT = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };
  const CTL_NEXT = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };
  const EL_COLOR = { '木': '#157A5E', '火': '#E23D28', '土': '#9B6B20', '金': '#4C646B', '水': '#0B5B5E' };

  const KUIGANG = new Set(['庚辰', '庚戌', '壬辰', '戊戌']);
  const STEM_COMB = [
    ['甲', '己', '甲己合'], ['乙', '庚', '乙庚合'], ['丙', '辛', '丙辛合'],
    ['丁', '壬', '丁壬合'], ['戊', '癸', '戊癸合'],
  ];
  const BR_CLASH = [
    ['子', '午', '子午冲'], ['丑', '未', '丑未冲'], ['寅', '申', '寅申冲'],
    ['卯', '酉', '卯酉冲'], ['辰', '戌', '辰戌冲'], ['巳', '亥', '巳亥冲'],
  ];
  const BR_PIERCE = [
    ['子', '未', '子未穿'], ['丑', '午', '丑午穿'], ['寅', '巳', '寅巳穿'],
    ['卯', '辰', '卯辰穿'], ['申', '亥', '申亥穿'], ['酉', '戌', '酉戌穿'],
  ];
  const POS_META = [
    { pos: '年柱', zone: '家外 · 弱点', isIn: false },
    { pos: '月柱', zone: '家外 · 旺点(最大)', isIn: false },
    { pos: '日柱', zone: '家里 · 弱点', isIn: true },
    { pos: '时柱', zone: '家里 · 旺点(第二)', isIn: true },
  ];

  function pad2(n) { return String(n).padStart(2, '0'); }

  function equationOfTimeMinutes(year, month, day) {
    const start = Date.UTC(year, 0, 1);
    const current = Date.UTC(year, month - 1, day);
    const doy = Math.floor((current - start) / 86400000) + 1;
    const B = (2 * Math.PI * (doy - 81)) / 365;
    return 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  }

  function getTenGod(dayStem, targetStem) {
    const d = STEMS[dayStem];
    const t = STEMS[targetStem];
    if (!d || !t) return '';
    const samePol = d.yang === t.yang;
    if (d.el === t.el) return samePol ? '比肩' : '劫财';
    if (GEN_NEXT[d.el] === t.el) return samePol ? '食神' : '伤官';
    if (CTL_NEXT[d.el] === t.el) return samePol ? '偏财' : '正财';
    if (CTL_NEXT[t.el] === d.el) return samePol ? '七杀' : '正官';
    if (GEN_NEXT[t.el] === d.el) return samePol ? '偏印' : '正印';
    return '';
  }

  function parseSolarStr(solarStr) {
    const m = String(solarStr || '').trim().match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{1,2}))?/);
    if (!m) throw new Error('请输入有效公历日期与时间（例：1990-05-18 14:35）');
    const year = Number(m[1]), month = Number(m[2]), day = Number(m[3]);
    const hour = m[4] !== undefined ? Number(m[4]) : 12;
    const minute = m[5] !== undefined ? Number(m[5]) : 0;
    if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31 || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
      throw new Error('日期或时间超出有效范围（1900–2100）');
    }
    return { year, month, day, hour, minute };
  }

  function computeHook(solarStr, gender, lunarLib) {
    const lib = lunarLib || (typeof globalThis !== 'undefined' && globalThis.Solar ? globalThis : null);
    if (!lib || !lib.Solar) throw new Error('排盘历法库尚未加载，请刷新页面重试');
    const dt = parseSolarStr(solarStr);
    const eotMin = equationOfTimeMinutes(dt.year, dt.month, dt.day);
    const eotRounded = Math.round(eotMin);
    const bjUtcMs = Date.UTC(dt.year, dt.month - 1, dt.day, dt.hour, dt.minute, 0);
    const tsDate = new Date(bjUtcMs + eotRounded * 60000);
    const trueSolar = lib.Solar.fromYmdHms(
      tsDate.getUTCFullYear(), tsDate.getUTCMonth() + 1, tsDate.getUTCDate(),
      tsDate.getUTCHours(), tsDate.getUTCMinutes(), 0
    );
    const ec = trueSolar.getLunar().getEightChar();
    ec.setSect(1); // [R0-03] 23:00 子初换次日，不选早晚子时

    const rawPillars = [ec.getYear(), ec.getMonth(), ec.getDay(), ec.getTime()];
    const dayStem = rawPillars[2][0];
    const gLabel = gender === 'female' ? '元女' : '元男';

    const elCount = { '木': 0, '火': 0, '土': 0, '金': 0, '水': 0 };
    const pillars = rawPillars.map((gz, i) => {
      const stem = gz[0], branch = gz[1];
      const stemEl = STEMS[stem].el;
      const branchEl = BRANCHES[branch].el;
      elCount[stemEl] += 1;
      elCount[branchEl] += 1;
      const hidden = (HIDDEN_STEMS[branch] || []).map((hs) => `${hs}·${STEMS[hs].el}/${getTenGod(dayStem, hs)}`);
      return {
        pos: POS_META[i].pos,
        zone: POS_META[i].zone,
        isIn: POS_META[i].isIn,
        gz,
        stem,
        stemEl,
        branch,
        branchEl,
        mainStar: i === 2 ? gLabel : getTenGod(dayStem, stem),
        hidden,
      };
    });

    const hooks = [];
    const warnings = [];

    if (dt.year >= 1986 && dt.year <= 1991 && dt.month >= 4 && dt.month <= 9) {
      warnings.push('1986–1991 年 4–9 月出生：若当时按夏令时登记，须先退回 1 小时核对时柱 [R6-07]');
    }
    const tsMinMod = tsDate.getUTCHours() * 60 + tsDate.getUTCMinutes();
    if (tsMinMod % 120 <= 20 || tsMinMod % 120 >= 100 || (tsDate.getUTCHours() === 23 && tsDate.getUTCMinutes() <= 20)) {
      warnings.push('出生时间贴近换时辰边界（±20 分钟），正式详批前建议再做经度校盘 [R0-03]');
    }

    const kgFound = rawPillars.filter((gz) => KUIGANG.has(gz));
    if (kgFound.length) {
      hooks.push({
        tag: '特殊强柱',
        tone: 'warn',
        text: `原局见魁罡柱「${kgFound.join(' / ')}」：旺点体量按特殊权重计，需核对是否受冲穿或纯家外压力引动 [R3-07][R3-27]。`,
      });
    }

    const tombs = pillars.filter((p) => BRANCHES[p.branch].tomb);
    if (tombs.length) {
      const desc = tombs.map((t) => `${t.pos[0]}${t.branch}(${BRANCHES[t.branch].tomb})`).join('、');
      hooks.push({
        tag: '四墓库结构',
        tone: 'teal',
        text: `原局含墓库 ${desc}：开闭绝不靠“花钱补财库”，要查锁（六合）与钥匙（刑冲）及湿土是否生干 [R3-04][R4-01~11]。`,
      });
    }

    const stems = rawPillars.map((gz) => gz[0]);
    const branches = rawPillars.map((gz) => gz[1]);
    const combHits = [];
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        for (const [a, b, label] of STEM_COMB) {
          if ((stems[i] === a && stems[j] === b) || (stems[i] === b && stems[j] === a)) {
            combHits.push(`${POS_META[i].pos[0]}/${POS_META[j].pos[0]}${label}`);
          }
        }
      }
    }
    const relHits = [];
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        for (const [a, b, label] of BR_CLASH) {
          if ((branches[i] === a && branches[j] === b) || (branches[i] === b && branches[j] === a)) relHits.push(label);
        }
        for (const [a, b, label] of BR_PIERCE) {
          if ((branches[i] === a && branches[j] === b) || (branches[i] === b && branches[j] === a)) relHits.push(label);
        }
      }
    }
    if (combHits.length || relHits.length) {
      const parts = [];
      if (combHits.length) parts.push(`天干五合：${combHits.slice(0, 2).join('、')}`);
      if (relHits.length) parts.push(`地支冲穿：${[...new Set(relHits)].slice(0, 3).join('、')}`);
      hooks.push({
        tag: '做工与内耗点',
        tone: relHits.some((x) => x.includes('穿')) ? 'red' : 'warn',
        text: `初测检测到 ${parts.join('；')}。是否有干扰星贴身破坏或旺点被穿降级，需跑完整路径核验 [R2-05][R3-07]。`,
      });
    }

    const missing = Object.entries(elCount).filter(([, v]) => v === 0).map(([k]) => k);
    const crowded = Object.entries(elCount).filter(([, v]) => v >= 3).map(([k, v]) => `${k}(${v}个)`);
    if (missing.length) {
      hooks.push({
        tag: '破除补缺误区',
        tone: 'teal',
        text: `原局明字缺「${missing.join('、')}」——盲派绝不主张“缺啥补啥”戴饰品 [R0-05]，单点缺失不等于喜用神。`,
      });
    } else if (crowded.length) {
      hooks.push({
        tag: '破除多旺误区',
        tone: 'teal',
        text: `原局明字偏多：${crowded.join('、')}——盲派强调「多≠旺」，必须核查月/时两大旺点是否真有实根 [R6-34]。`,
      });
    }

    return {
      inputSolar: `${dt.year}-${pad2(dt.month)}-${pad2(dt.day)} ${pad2(dt.hour)}:${pad2(dt.minute)}`,
      gender: gender === 'female' ? 'female' : 'male',
      genderLabel: gender === 'female' ? '女（元女）' : '男（元男）',
      eotMinutes: Number(eotMin.toFixed(2)),
      trueSolarTime: `${tsDate.getUTCFullYear()}-${pad2(tsDate.getUTCMonth() + 1)}-${pad2(tsDate.getUTCDate())} ${pad2(tsDate.getUTCHours())}:${pad2(tsDate.getUTCMinutes())}`,
      pillarsText: rawPillars.join(' '),
      pillars,
      elCount,
      hooks: hooks.slice(0, 4),
      warnings,
      EL_COLOR,
    };
  }

  function mountUI() {
    if (typeof document === 'undefined') return;
    const dateEl = document.getElementById('pp-date');
    const timeEl = document.getElementById('pp-time');
    const genderEl = document.getElementById('pp-gender');
    const runBtn = document.getElementById('pp-run');
    const fillBtn = document.getElementById('pp-to-booking');
    const errEl = document.getElementById('pp-err');
    const outEl = document.getElementById('pp-result');
    if (!dateEl || !timeEl || !genderEl || !runBtn || !outEl) return;

    let lastRes = null;

    function esc(s) {
      return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function render(res) {
      lastRes = res;
      const pHtml = res.pillars.map((p) => `
        <div class="pp-pbox ${p.isIn ? 'pp-in' : 'pp-out'}">
          <div class="pp-ptop"><span>${esc(p.pos)}</span><span class="pp-zone">${esc(p.zone)}</span></div>
          <div class="pp-star">${esc(p.mainStar)}</div>
          <div class="pp-gz">
            <span style="color:${EL_COLOR[p.stemEl]}">${esc(p.stem)}<small>${esc(p.stemEl)}</small></span>
            <span style="color:${EL_COLOR[p.branchEl]}">${esc(p.branch)}<small>${esc(p.branchEl)}</small></span>
          </div>
          <div class="pp-hid">${p.hidden.map((h) => `<span>${esc(h)}</span>`).join('')}</div>
        </div>
      `).join('');

      const elHtml = Object.entries(res.elCount).map(([k, v]) => `
        <span class="pp-el"><b style="color:${EL_COLOR[k]}">${k}</b> ${v}</span>
      `).join('');

      const warnHtml = res.warnings.length
        ? `<div class="pp-warn">⚠ ${res.warnings.map(esc).join('；')}</div>`
        : '';

      const hookHtml = res.hooks.map((h) => `
        <div class="pp-hook pp-tone-${h.tone}">
          <span class="pp-htag">${esc(h.tag)}</span>
          <p>${esc(h.text)}</p>
        </div>
      `).join('');

      outEl.innerHTML = `
        <div class="pp-meta">
          <span>问真口径真太阳时：<b>${esc(res.trueSolarTime)}</b>（均时差 ${res.eotMinutes >= 0 ? '+' : ''}${res.eotMinutes} 分）[R0-03]</span>
          <span>四柱：<b>${esc(res.pillarsText)}</b> · ${esc(res.genderLabel)}</span>
        </div>
        ${warnHtml}
        <div class="pp-grid">${pHtml}</div>
        <div class="pp-elrow">五行明字分布：${elHtml} <small>（仅作单点参考 [R0-05]）</small></div>
        <div class="pp-hooks">${hookHtml}</div>
        <div class="pp-cta-bar">
          <span>已锁定 <strong>16 条合法作用路径 [R1-04]</strong> · 想要秒出报告或高阶人工详批：</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a class="btn ov-btn-red btn-sm" href="https://mangpai-bazi.vercel.app" target="_blank" rel="noopener">$9.9/$19.9 秒解锁 →</a>
            <button class="btn ov-btn-outline btn-sm" id="pp-to-booking-inner" type="button">预约 $169/$299 1v1 ↓</button>
          </div>
        </div>
      `;

      const innerBtn = document.getElementById('pp-to-booking-inner');
      if (innerBtn) innerBtn.addEventListener('click', sendToBooking);
    }

    function sendToBooking() {
      if (!lastRes) return;
      const fGender = document.getElementById('f-gender');
      const fBirth = document.getElementById('f-birth');
      const fQ = document.getElementById('f-q');
      if (fGender) fGender.value = lastRes.gender === 'female' ? '女' : '男';
      if (fBirth) fBirth.value = `${lastRes.inputSolar}（真太阳时 ${lastRes.trueSolarTime}）`;
      if (fQ) {
        const tag = `【初测四柱：${lastRes.pillarsText}】`;
        if (!fQ.value.includes('【初测四柱：')) {
          fQ.value = fQ.value.trim() ? `${tag}\n${fQ.value.trim()}` : `${tag}\n`;
        }
      }
      const sec = document.getElementById('booking');
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function runCalc() {
      try {
        errEl.style.display = 'none';
        const d = dateEl.value.trim();
        const t = timeEl.value.trim() || '12:00';
        const res = computeHook(`${d} ${t}`, genderEl.value);
        render(res);
      } catch (err) {
        errEl.textContent = err.message || '排盘出错，请检查日期格式';
        errEl.style.display = 'block';
      }
    }

    runBtn.addEventListener('click', runCalc);
    if (fillBtn) fillBtn.addEventListener('click', sendToBooking);

    // 默认演示盘，首屏滚动即见真实渲染结果
    runCalc();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mountUI);
    } else {
      mountUI();
    }
  }

  return { computeHook, equationOfTimeMinutes };
});

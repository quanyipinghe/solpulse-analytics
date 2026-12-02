/**
 * SolPulse 主前端交互控制器（零第三方依赖）
 * 负责实时数据拉取、纯 SVG 叙事轮动图表渲染、每日简报生成与嵌入式组件预览。
 */

import {
  ALL_TRACKED_TOKENS,
  computeNarrativeRotation,
  fetchNarrativeMarkets,
  fetchSolanaPools,
  fetchSolanaTelemetry,
  formatInt,
  formatPct,
  formatUsd,
  generateMarketBrief,
  solscanTokenUrl
} from './api.js';

const state = {
  useLocalProxy: false,
  markets: [],
  rotation: null,
  trendingPools: [],
  newPools: [],
  telemetry: null,
  weighting: 'eq', // 'eq' | 'cap'
  timeframe: '24h', // '24h' | '7d'
  poolTab: 'trending', // 'trending' | 'new'
  briefFormat: 'x-thread', // 'x-thread' | 'newsletter'
  currentBrief: null,
  embedMint: 'So11111111111111111111111111111111111111112',
  embedTheme: 'dark',
  embedHeight: 260
};

const EMBED_PRESETS = [
  { symbol: 'SOL', mint: 'So11111111111111111111111111111111111111112' },
  { symbol: 'JUP', mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN' },
  { symbol: 'RAY', mint: '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R' },
  { symbol: 'JTO', mint: 'jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL' },
  { symbol: 'PYTH', mint: 'HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3' },
  { symbol: 'RENDER', mint: 'rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof' },
  { symbol: 'BONK', mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263' },
  { symbol: 'WIF', mint: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm' }
];

const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2200);
}

async function copyText(text, label = 'Copied to clipboard') {
  try {
    await navigator.clipboard.writeText(text);
    showToast(`✓ ${label}`);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast(`✓ ${label}`);
  }
}

/**
 * 检测是否运行在本地 server.mjs 下，以自动复用 .env 配置
 */
async function detectLocalProxy() {
  if (!['localhost', '127.0.0.1'].includes(window.location.hostname)) return false;
  try {
    const res = await fetch('/api/health');
    if (res.ok) {
      const json = await res.json();
      return json?.status === 'ok';
    }
  } catch {
    return false;
  }
  return false;
}

/**
 * 生成代币卡片的纯 SVG 7d 迷你折线图
 */
function buildSparklineSvg(points, isPositive) {
  if (!Array.isArray(points) || points.length < 2) {
    return '<svg class="tile-spark" viewBox="0 0 100 24"></svg>';
  }
  // 采样约 28 个点保持轻量清晰
  const step = Math.max(1, Math.floor(points.length / 28));
  const sampled = points.filter((_, idx) => idx % step === 0);
  if (sampled[sampled.length - 1] !== points[points.length - 1]) {
    sampled.push(points[points.length - 1]);
  }
  const min = Math.min(...sampled);
  const max = Math.max(...sampled);
  const span = max - min || 1;
  const coords = sampled.map((v, i) => {
    const x = (i / (sampled.length - 1)) * 100;
    const y = 21 - ((v - min) / span) * 18;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const stroke = isPositive ? '#10b981' : '#f43f5e';
  return `<svg class="tile-spark" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true">
    <polyline fill="none" stroke="${stroke}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" points="${coords.join(' ')}" />
  </svg>`;
}

/**
 * 根据涨跌幅返回热力格背景色
 */
function heatBackground(pct) {
  const clamped = Math.max(-12, Math.min(12, Number(pct) || 0));
  const intensity = Math.min(0.42, 0.08 + (Math.abs(clamped) / 12) * 0.34);
  if (clamped >= 0) {
    return `rgba(16, 185, 129, ${intensity.toFixed(2)})`;
  }
  return `rgba(244, 63, 94, ${intensity.toFixed(2)})`;
}

/**
 * 渲染顶部 Solana 主网遥测信息
 */
function renderTelemetry() {
  const t = state.telemetry;
  if (!t) return;
  $('rpcSlot').textContent = `#${formatInt(t.slot)}`;
  $('rpcEpoch').textContent = `${t.epoch} (${t.epochProgressPct.toFixed(1)}%)`;
  $('rpcBlockHeight').textContent = formatInt(t.blockHeight);
}

/**
 * 渲染顶部 4 项生态 KPI
 */
function renderKpis() {
  const summary = state.rotation?.summary;
  if (!summary) return;
  $('kpiEcoCap').textContent = formatUsd(summary.ecosystemMcap, true);
  const ecoClass = summary.ecosystemCap24h >= 0 ? 'pos' : 'neg';
  $('kpiEcoChange').innerHTML = `<span class="${ecoClass}">${formatPct(summary.ecosystemCap24h)}</span> cap-wt 24h · Vol ${formatUsd(summary.ecosystemVol24h, true)}`;

  if (summary.leadingSector) {
    const s = summary.leadingSector;
    $('kpiLeader').textContent = s.name;
    const cls = s.eq24h >= 0 ? 'pos' : 'neg';
    $('kpiLeaderSub').innerHTML = `<span class="${cls}">${formatPct(s.eq24h)} eq 24h</span> · Top: ${escapeHtml(s.leader?.symbol || '—')} (${formatPct(s.leader?.change24h)})`;
  }

  if (summary.hottestSector) {
    const h = summary.hottestSector;
    $('kpiHottest').textContent = h.name;
    $('kpiHottestSub').textContent = `${h.turnoverHeatPct.toFixed(2)}% Vol/MCap · ${formatUsd(h.totalVolume24h, true)} 24h`;
  }

  const totalPoolVol = state.trendingPools.reduce((sum, p) => sum + (p.volume24h || 0), 0);
  $('kpiPoolVol').textContent = formatUsd(totalPoolVol, true);
  $('kpiPoolSub').textContent = `${state.trendingPools.length} active trending pools · Solana DEX`;
}

/**
 * 渲染 5 大叙事热力矩阵
 */
function renderHeatmap() {
  const container = $('heatmapContainer');
  const sectors = state.rotation?.sectors || [];
  if (!sectors.length) {
    container.innerHTML = '<div class="kpi-sub">No market data available.</div>';
    return;
  }

  const isCap = state.weighting === 'cap';
  const is7d = state.timeframe === '7d';
  const sectorMetric = (s) => (is7d ? (isCap ? s.cap7d : s.eq7d) : (isCap ? s.cap24h : s.eq24h));

  const sorted = [...sectors].sort((a, b) => sectorMetric(b) - sectorMetric(a));

  container.innerHTML = sorted
    .map((sector) => {
      const val = sectorMetric(sector);
      const valCls = val >= 0 ? 'pos' : 'neg';
      const phaseKey = sector.phase.split(' ')[0];
      const tilesHtml = sector.members
        .map((m) => {
          const chg = is7d ? m.change7d : m.change24h;
          const chgCls = chg >= 0 ? 'pos' : 'neg';
          return `<div class="token-tile" data-embed-mint="${escapeHtml(m.mint)}" style="background:${heatBackground(chg)}" title="Click to load ${escapeHtml(m.symbol)} in Embed Widget">
            <div class="tile-head">
              <span>${escapeHtml(m.symbol)}</span>
              <span class="mono ${chgCls}">${formatPct(chg)}</span>
            </div>
            <div class="tile-price mono">${formatUsd(m.price)} · ${m.turnoverPct.toFixed(1)}% vol</div>
            ${buildSparklineSvg(m.sparkline, m.change7d >= 0)}
          </div>`;
        })
        .join('');

      return `<div class="sector-card">
        <div class="sector-top">
          <div class="sector-name-wrap">
            <span class="sector-dot" style="background:${sector.color}"></span>
            <span class="sector-name">${escapeHtml(sector.name)}</span>
            <span class="phase-badge phase-${phaseKey}">${escapeHtml(sector.phase)}</span>
          </div>
          <div class="sector-metrics mono">
            <span>${state.timeframe} (${isCap ? 'Cap' : 'Eq'}): <strong class="${valCls}">${formatPct(val)}</strong></span>
            <span>Heat: <strong>${sector.turnoverHeatPct.toFixed(1)}%</strong></span>
            <span>MCap: <strong>${formatUsd(sector.totalMarketCap, true)}</strong></span>
          </div>
        </div>
        <div class="token-tiles">${tilesHtml}</div>
      </div>`;
    })
    .join('');

  // 点击任意代币瓷砖直接加载到下方嵌入式组件构建器
  container.querySelectorAll('[data-embed-mint]').forEach((tile) => {
    tile.addEventListener('click', () => {
      const mint = tile.getAttribute('data-embed-mint');
      if (mint) {
        setEmbedMint(mint, true);
      }
    });
  });
}

/**
 * 渲染纯 SVG 叙事动量柱状图（24h vs 7d）与换手热度条形图
 */
function renderSvgCharts() {
  const sectors = state.rotation?.sectors || [];
  if (!sectors.length) return;

  const isCap = state.weighting === 'cap';
  $('chartSubtitle').textContent = `${isCap ? 'Cap-Weighted' : 'Equal-Weighted'} · 24h (solid) vs 7d (outlined)`;

  // 1. 动量双向柱状图
  const values = sectors.flatMap((s) => [isCap ? s.cap24h : s.eq24h, isCap ? s.cap7d : s.eq7d]);
  const maxAbs = Math.max(4, ...values.map((v) => Math.abs(v))) * 1.15;

  const width = 500;
  const rowH = 44;
  const padTop = 20;
  const padLeft = 104;
  const padRight = 64;
  const chartW = width - padLeft - padRight;
  const zeroX = padLeft + chartW / 2;
  const height = padTop + sectors.length * rowH + 22;

  const sorted = [...sectors].sort(
    (a, b) => (isCap ? b.cap24h - a.cap24h : b.eq24h - a.eq24h)
  );

  const barsSvg = sorted
    .map((s, idx) => {
      const y = padTop + idx * rowH;
      const v24 = isCap ? s.cap24h : s.eq24h;
      const v7d = isCap ? s.cap7d : s.eq7d;

      const w24 = (Math.abs(v24) / maxAbs) * (chartW / 2);
      const x24 = v24 >= 0 ? zeroX : zeroX - w24;
      const col24 = v24 >= 0 ? '#10b981' : '#f43f5e';

      const w7d = (Math.abs(v7d) / maxAbs) * (chartW / 2);
      const x7d = v7d >= 0 ? zeroX : zeroX - w7d;
      const col7d = v7d >= 0 ? '#38bdf8' : '#fb7185';

      return `
        <text x="6" y="${y + 18}" fill="#e2e8f0" font-size="12" font-weight="600">${escapeHtml(s.shortName)}</text>
        <rect x="${x24.toFixed(1)}" y="${y + 4}" width="${Math.max(2, w24).toFixed(1)}" height="12" rx="3" fill="${col24}" />
        <rect x="${x7d.toFixed(1)}" y="${y + 19}" width="${Math.max(2, w7d).toFixed(1)}" height="9" rx="3" fill="${col7d}" fill-opacity="0.55" />
        <text x="${width - 6}" y="${y + 14}" text-anchor="end" fill="${col24}" font-size="11" font-family="ui-monospace, monospace">${formatPct(v24)}</text>
        <text x="${width - 6}" y="${y + 27}" text-anchor="end" fill="#94a3b8" font-size="10" font-family="ui-monospace, monospace">7d ${formatPct(v7d)}</text>
      `;
    })
    .join('');

  $('momentumChartContainer').innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Solana Narrative Momentum Bar Chart">
      <line x1="${zeroX}" y1="${padTop - 6}" x2="${zeroX}" y2="${height - 16}" stroke="rgba(148,163,184,0.35)" stroke-dasharray="3 3" />
      <text x="${zeroX}" y="11" text-anchor="middle" fill="#64748b" font-size="10" font-family="ui-monospace, monospace">0%</text>
      <text x="${padLeft}" y="11" text-anchor="start" fill="#64748b" font-size="10" font-family="ui-monospace, monospace">-${maxAbs.toFixed(0)}%</text>
      <text x="${padLeft + chartW}" y="11" text-anchor="end" fill="#64748b" font-size="10" font-family="ui-monospace, monospace">+${maxAbs.toFixed(0)}%</text>
      ${barsSvg}
    </svg>`;

  // 2. 换手热度（24h Volume / Market Cap %）横向条形图
  const byHeat = [...sectors].sort((a, b) => b.turnoverHeatPct - a.turnoverHeatPct);
  const maxHeat = Math.max(5, ...byHeat.map((s) => s.turnoverHeatPct)) * 1.15;
  const hRow = 32;
  const hHeight = byHeat.length * hRow + 12;

  const heatBars = byHeat
    .map((s, idx) => {
      const y = 6 + idx * hRow;
      const barW = (s.turnoverHeatPct / maxHeat) * (width - padLeft - 72);
      return `
        <text x="6" y="${y + 16}" fill="#cbd5e1" font-size="12" font-weight="600">${escapeHtml(s.shortName)}</text>
        <rect x="${padLeft}" y="${y + 5}" width="${(width - padLeft - 72).toFixed(1)}" height="14" rx="4" fill="rgba(148,163,184,0.1)" />
        <rect x="${padLeft}" y="${y + 5}" width="${Math.max(4, barW).toFixed(1)}" height="14" rx="4" fill="${s.color}" fill-opacity="0.82" />
        <text x="${width - 6}" y="${y + 16}" text-anchor="end" fill="#f1f5f9" font-size="11" font-family="ui-monospace, monospace">${s.turnoverHeatPct.toFixed(2)}%</text>
      `;
    })
    .join('');

  $('turnoverChartContainer').innerHTML = `
    <svg viewBox="0 0 ${width} ${hHeight}" role="img" aria-label="Solana Sector Volume to Market Cap Turnover Heat">
      ${heatBars}
    </svg>`;
}

/**
 * 渲染 GeckoTerminal Solana 热门池 / 新池表格
 */
function renderPoolsTable() {
  const tbody = $('poolsTableBody');
  const rows = state.poolTab === 'new' ? state.newPools : state.trendingPools;
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="10" class="kpi-sub">No pool data available right now.</td></tr>';
    return;
  }

  tbody.innerHTML = rows
    .map((p, idx) => {
      const c1 = p.change1h >= 0 ? 'pos' : 'neg';
      const c24 = p.change24h >= 0 ? 'pos' : 'neg';
      return `<tr>
        <td class="mono">${idx + 1}</td>
        <td>
          <strong>${escapeHtml(p.name)}</strong>
        </td>
        <td><span class="dex-tag">${escapeHtml(p.dex)}</span></td>
        <td class="mono">${formatUsd(p.priceUsd)}</td>
        <td class="mono ${c1}">${formatPct(p.change1h)}</td>
        <td class="mono ${c24}">${formatPct(p.change24h)}</td>
        <td class="mono">${formatUsd(p.volume24h, true)}</td>
        <td class="mono">${formatUsd(p.reserveUsd, true)}</td>
        <td class="mono"><span class="pos">${formatInt(p.buys24h)}</span> / <span class="neg">${formatInt(p.sells24h)}</span></td>
        <td>
          <div class="pool-actions">
            ${p.solscanPoolUrl ? `<a href="${escapeHtml(p.solscanPoolUrl)}" target="_blank" rel="noopener noreferrer">Solscan ↗</a>` : ''}
            ${p.baseMint ? `<button type="button" class="btn btn-sm" data-pool-embed="${escapeHtml(p.baseMint)}">Embed</button>` : ''}
          </div>
        </td>
      </tr>`;
    })
    .join('');

  tbody.querySelectorAll('[data-pool-embed]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mint = btn.getAttribute('data-pool-embed');
      if (mint) setEmbedMint(mint, true);
    });
  });
}

/**
 * 渲染一键每日市场简报（X Thread 或 Markdown Newsletter）
 */
function renderBrief() {
  if (!state.rotation) return;
  const brief = generateMarketBrief({
    rotation: state.rotation,
    trendingPools: state.trendingPools,
    telemetry: state.telemetry,
    format: state.briefFormat,
    weighting: state.weighting
  });
  state.currentBrief = brief;

  const out = $('briefOutput');
  if (brief.format === 'newsletter') {
    out.innerHTML = `<pre class="markdown-preview">${escapeHtml(brief.text)}</pre>`;
    return;
  }

  out.innerHTML = `<div class="tweets-list">
    ${brief.tweets
      .map((tweet, idx) => {
        const over = tweet.length > 280 ? 'neg' : '';
        return `<article class="tweet-card">
          <p class="tweet-body">${escapeHtml(tweet)}</p>
          <div class="tweet-footer">
            <span class="mono ${over}">Post ${idx + 1}/5 · ${tweet.length} / 280 chars</span>
            <button type="button" class="btn btn-sm" data-copy-tweet="${idx}">Copy Post</button>
          </div>
        </article>`;
      })
      .join('')}
  </div>`;

  out.querySelectorAll('[data-copy-tweet]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-copy-tweet'));
      const tweet = state.currentBrief?.tweets?.[idx];
      if (tweet) copyText(tweet, `Post ${idx + 1}/5 copied`);
    });
  });
}

/**
 * 更新嵌入式组件预览与复制代码
 */
function updateEmbedBuilder() {
  const mint = state.embedMint.trim() || EMBED_PRESETS[0].mint;
  const theme = state.embedTheme;
  const height = state.embedHeight;
  const relUrl = `./embed.html?mint=${encodeURIComponent(mint)}&theme=${encodeURIComponent(theme)}`;
  const absUrl = new URL(relUrl, window.location.href).href;

  const snippet = `<iframe src="${absUrl}" width="100%" height="${height}" style="border:0;border-radius:14px;overflow:hidden;" loading="lazy" title="SolPulse Live Solana Token Chart"></iframe>`;

  $('embedMintInput').value = mint;
  $('embedCodeBox').textContent = snippet;
  $('embedPreviewFrame').setAttribute('height', String(height));
  $('embedPreviewFrame').setAttribute('src', relUrl);
  $('openEmbedDirect').setAttribute('href', relUrl);
  $('embedPreviewLabel').textContent = `embed.html?mint=${mint.slice(0, 6)}…${mint.slice(-4)}&theme=${theme}`;

  document.querySelectorAll('#embedPresets .pill-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-preset-mint') === mint);
  });
}

function setEmbedMint(mint, scrollIntoView = false) {
  state.embedMint = mint;
  updateEmbedBuilder();
  if (scrollIntoView) {
    $('embed').scrollIntoView({ behavior: 'smooth', block: 'start' });
    showToast('Loaded token into Embed Widget Builder');
  }
}

/**
 * 渲染预设代币按钮
 */
function renderEmbedPresets() {
  $('embedPresets').innerHTML = EMBED_PRESETS.map(
    (p) => `<button type="button" class="pill-btn" data-preset-mint="${p.mint}">${p.symbol}</button>`
  ).join('');

  $('embedPresets').querySelectorAll('[data-preset-mint]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setEmbedMint(btn.getAttribute('data-preset-mint'), false);
    });
  });
}

/**
 * 并行拉取全部实时数据
 */
async function loadAllData() {
  const banner = $('statusBanner');
  banner.classList.remove('visible');
  const refreshBtn = $('refreshBtn');
  refreshBtn.disabled = true;
  refreshBtn.textContent = '↻ Fetching live data…';

  try {
    const [marketsRes, trendingRes, newRes, telemetryRes] = await Promise.allSettled([
      fetchNarrativeMarkets({ useLocalProxy: state.useLocalProxy }),
      fetchSolanaPools('trending_pools', { limit: 10 }),
      fetchSolanaPools('new_pools', { limit: 10 }),
      fetchSolanaTelemetry({ useLocalProxy: state.useLocalProxy })
    ]);

    const errors = [];

    if (marketsRes.status === 'fulfilled') {
      state.markets = marketsRes.value;
      state.rotation = computeNarrativeRotation(state.markets);
    } else {
      errors.push(`CoinGecko markets: ${marketsRes.reason?.message || 'failed'}`);
    }

    if (trendingRes.status === 'fulfilled') {
      state.trendingPools = trendingRes.value;
    } else {
      errors.push(`GeckoTerminal trending pools: ${trendingRes.reason?.message || 'failed'}`);
    }

    if (newRes.status === 'fulfilled') {
      state.newPools = newRes.value;
    }

    if (telemetryRes.status === 'fulfilled') {
      state.telemetry = telemetryRes.value;
    } else {
      errors.push(`Solana RPC: ${telemetryRes.reason?.message || 'failed'}`);
    }

    renderTelemetry();
    renderKpis();
    renderHeatmap();
    renderSvgCharts();
    renderPoolsTable();
    renderBrief();

    $('lastUpdated').textContent = new Date().toLocaleTimeString();

    if (errors.length) {
      banner.textContent = `Partial data warning: ${errors.join(' | ')}`;
      banner.classList.add('visible');
    }
  } finally {
    refreshBtn.disabled = false;
    refreshBtn.textContent = '↻ Refresh Live Data';
  }
}

/**
 * 绑定所有交互控件事件
 */
function bindEvents() {
  $('refreshBtn').addEventListener('click', loadAllData);

  document.querySelectorAll('[data-weight]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.weighting = btn.getAttribute('data-weight');
      document.querySelectorAll('[data-weight]').forEach((b) => b.classList.toggle('active', b === btn));
      renderHeatmap();
      renderSvgCharts();
      renderBrief();
    });
  });

  document.querySelectorAll('[data-tf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.timeframe = btn.getAttribute('data-tf');
      document.querySelectorAll('[data-tf]').forEach((b) => b.classList.toggle('active', b === btn));
      renderHeatmap();
    });
  });

  document.querySelectorAll('[data-pool-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.poolTab = btn.getAttribute('data-pool-tab');
      document.querySelectorAll('[data-pool-tab]').forEach((b) => b.classList.toggle('active', b === btn));
      renderPoolsTable();
    });
  });

  document.querySelectorAll('[data-brief-format]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.briefFormat = btn.getAttribute('data-brief-format');
      document.querySelectorAll('[data-brief-format]').forEach((b) => b.classList.toggle('active', b === btn));
      renderBrief();
    });
  });

  $('copyBriefBtn').addEventListener('click', () => {
    if (!state.currentBrief?.text) return;
    copyText(
      state.currentBrief.text,
      state.briefFormat === 'newsletter' ? 'Markdown Newsletter copied' : 'Full X Thread copied'
    );
  });

  $('downloadBriefBtn').addEventListener('click', () => {
    if (!state.rotation) return;
    const md = generateMarketBrief({
      rotation: state.rotation,
      trendingPools: state.trendingPools,
      telemetry: state.telemetry,
      format: 'newsletter',
      weighting: state.weighting
    }).text;
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solpulse-brief-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('✓ Downloaded Markdown brief');
  });

  $('applyMintBtn').addEventListener('click', () => {
    setEmbedMint($('embedMintInput').value.trim(), false);
  });

  $('embedMintInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') setEmbedMint($('embedMintInput').value.trim(), false);
  });

  document.querySelectorAll('[data-embed-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.embedTheme = btn.getAttribute('data-embed-theme');
      document.querySelectorAll('[data-embed-theme]').forEach((b) => b.classList.toggle('active', b === btn));
      updateEmbedBuilder();
    });
  });

  document.querySelectorAll('[data-embed-height]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.embedHeight = Number(btn.getAttribute('data-embed-height'));
      document.querySelectorAll('[data-embed-height]').forEach((b) => b.classList.toggle('active', b === btn));
      updateEmbedBuilder();
    });
  });

  $('copyEmbedBtn').addEventListener('click', () => {
    copyText($('embedCodeBox').textContent, 'Embed HTML snippet copied');
  });
}

async function init() {
  state.useLocalProxy = await detectLocalProxy();
  renderEmbedPresets();
  updateEmbedBuilder();
  bindEvents();
  await loadAllData();
}

init();

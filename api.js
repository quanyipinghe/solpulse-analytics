/**
 * SolPulse 核心数据与分析引擎（零第三方依赖，兼容浏览器与 Node.js ESM）
 * 集成 CoinGecko API、GeckoTerminal Solana DEX API 与 Solana Mainnet RPC。
 */

export const COINGECKO_BASE = 'https://api.coingecko.com/api/v3';
export const GECKOTERMINAL_BASE = 'https://api.geckoterminal.com/api/v2';
export const DEFAULT_SOLANA_RPC = 'https://api.mainnet-beta.solana.com';

/**
 * 5 大核心 Solana 生态叙事分类及对应 CoinGecko ID 与主网 Mint 地址
 */
export const NARRATIVES = [
  {
    id: 'core-lst',
    name: 'Core & LST',
    shortName: 'Core / LST',
    color: '#14F195',
    description: 'Solana Layer-1 native asset & liquid staking infrastructure',
    tokens: [
      { id: 'solana', symbol: 'SOL', name: 'Solana', mint: 'So11111111111111111111111111111111111111112' },
      { id: 'jito-governance-token', symbol: 'JTO', name: 'Jito', mint: 'jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL' },
      { id: 'marinade', symbol: 'MNDE', name: 'Marinade', mint: 'MNDEFzGvMt87ueuHvVU9VcTqsAP5b3fTGPsHuuPA5ey' },
      { id: 'sanctum-2', symbol: 'CLOUD', name: 'Sanctum', mint: 'CLoUDKc4Ane7HeQcPpE3YHnznRxhMimJ4MyaUqyHFzAu' }
    ]
  },
  {
    id: 'defi-dex',
    name: 'DeFi & DEX',
    shortName: 'DeFi / DEX',
    color: '#9945FF',
    description: 'DEX aggregators, AMMs, perpetuals & lending protocols',
    tokens: [
      { id: 'jupiter-exchange-solana', symbol: 'JUP', name: 'Jupiter', mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN' },
      { id: 'raydium', symbol: 'RAY', name: 'Raydium', mint: '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R' },
      { id: 'orca', symbol: 'ORCA', name: 'Orca', mint: 'orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE' },
      { id: 'drift-protocol', symbol: 'DRIFT', name: 'Drift', mint: 'DriFtupJYLTosbwoN8koMbEYSx54aFAVLddWsbksjwg7' },
      { id: 'kamino', symbol: 'KMNO', name: 'Kamino', mint: 'KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS' }
    ]
  },
  {
    id: 'ai-compute',
    name: 'AI & Compute',
    shortName: 'AI / Compute',
    color: '#38BDF8',
    description: 'Decentralized GPU networks, AI data scraping & inference compute',
    tokens: [
      { id: 'render-token', symbol: 'RENDER', name: 'Render', mint: 'rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof' },
      { id: 'io', symbol: 'IO', name: 'io.net', mint: 'BZLbGTNCSFfoth2GYDtwr7e4imWzpR5jqcUuGEwr646K' },
      { id: 'grass', symbol: 'GRASS', name: 'Grass', mint: 'Grass7B4RdKfBCjTKgSqnXkqjwiGvQyFbuSCUJr3XXjs' },
      { id: 'nosana', symbol: 'NOS', name: 'Nosana', mint: 'nosXBVoaCTtYdLvKY6Csb4AC8JCdQKKAaWYtx2ZMoo7' }
    ]
  },
  {
    id: 'depin-infra',
    name: 'DePIN & Infra',
    shortName: 'DePIN / Infra',
    color: '#F59E0B',
    description: 'Wireless networks, real-time oracles & cross-chain messaging',
    tokens: [
      { id: 'helium', symbol: 'HNT', name: 'Helium', mint: 'hntyVP6YFm1Hg25TN9WGLqM12b8TQmcknKrdu1oxWux' },
      { id: 'pyth-network', symbol: 'PYTH', name: 'Pyth Network', mint: 'HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3' },
      { id: 'wormhole', symbol: 'W', name: 'Wormhole', mint: '85VBFQZC9TZkfaptBWjvUw7YbZjy52A6mjtPGjstQAmQ' }
    ]
  },
  {
    id: 'memecoins',
    name: 'Memecoins',
    shortName: 'Memecoins',
    color: '#F43F5E',
    description: 'High-beta Solana cultural assets & community liquidity magnets',
    tokens: [
      { id: 'bonk', symbol: 'BONK', name: 'Bonk', mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263' },
      { id: 'dogwifcoin', symbol: 'WIF', name: 'dogwifhat', mint: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm' },
      { id: 'pudgy-penguins', symbol: 'PENGU', name: 'Pudgy Penguins', mint: '2zMMhcVQEXDtdE6vsFS7S7D5oUodfJHE8vd1gnBouauv' },
      { id: 'popcat', symbol: 'POPCAT', name: 'Popcat', mint: '7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr' },
      { id: 'fartcoin', symbol: 'FARTCOIN', name: 'Fartcoin', mint: '9BB6NFEcjBCtnNLFko2FqVQBq8HHM13kCyYcdQbgpump' },
      { id: 'peanut-the-squirrel', symbol: 'PNUT', name: 'Peanut the Squirrel', mint: '2qEHjDLDLbuBgRYvsxhc5D6uDWAivNFZGan56P1tpump' }
    ]
  }
];

/**
 * 所有跟踪代币的扁平列表与快速索引
 */
export const ALL_TRACKED_TOKENS = NARRATIVES.flatMap((n) =>
  n.tokens.map((t) => ({ ...t, narrativeId: n.id, narrativeName: n.name }))
);

/**
 * 格式化数字工具集
 */
export function formatUsd(value, compact = false) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  const num = Number(value);
  if (compact) {
    const abs = Math.abs(num);
    if (abs >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (abs >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (abs >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    if (abs >= 1e3) return `$${(num / 1e3).toFixed(1)}K`;
    return `$${num.toFixed(2)}`;
  }
  const abs = Math.abs(num);
  if (abs === 0) return '$0.00';
  if (abs >= 1000) return `$${num.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  if (abs >= 1) return `$${num.toFixed(2)}`;
  if (abs >= 0.01) return `$${num.toFixed(4)}`;
  if (abs >= 0.0001) return `$${num.toFixed(6)}`;
  return `$${num.toFixed(8)}`;
}

export function formatPct(value, showSign = true) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  const num = Number(value);
  const sign = showSign && num > 0 ? '+' : '';
  return `${sign}${num.toFixed(2)}%`;
}

export function formatInt(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return Number(value).toLocaleString('en-US');
}

export function solscanTokenUrl(mint) {
  return `https://solscan.io/token/${encodeURIComponent(mint)}`;
}

export function solscanAccountUrl(address) {
  return `https://solscan.io/account/${encodeURIComponent(address)}`;
}

/**
 * 带超时与重试机制的 JSON 请求封装
 */
async function fetchJson(url, options = {}, retries = 2) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeoutMs || 12000);
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          ...(options.headers || {})
        }
      });
      clearTimeout(timer);
      if (response.status === 429 && attempt < retries) {
        await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
        continue;
      }
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} from ${url}`);
      }
      return await response.json();
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

/**
 * 1. 从 CoinGecko 获取 5 大叙事共 22 个 Solana 生态代币实时行情
 */
export async function fetchNarrativeMarkets({ apiKey = '', useLocalProxy = false } = {}) {
  const ids = ALL_TRACKED_TOKENS.map((t) => t.id).join(',');
  const query = `vs_currency=usd&ids=${encodeURIComponent(ids)}&order=market_cap_desc&per_page=50&page=1&sparkline=true&price_change_percentage=24h,7d`;
  const url = useLocalProxy
    ? `/api/coingecko/coins/markets?${query}`
    : `${COINGECKO_BASE}/coins/markets?${query}`;

  const headers = {};
  if (apiKey && !useLocalProxy) {
    headers['x-cg-demo-api-key'] = apiKey;
  }

  const data = await fetchJson(url, { headers });
  if (!Array.isArray(data)) {
    throw new Error('Unexpected CoinGecko markets response');
  }

  const metaById = new Map(ALL_TRACKED_TOKENS.map((t) => [t.id, t]));
  return data.map((coin) => {
    const meta = metaById.get(coin.id) || {};
    const mcap = Number(coin.market_cap) || 0;
    const vol24h = Number(coin.total_volume) || 0;
    const turnoverPct = mcap > 0 ? (vol24h / mcap) * 100 : 0;
    return {
      id: coin.id,
      symbol: (meta.symbol || coin.symbol || '').toUpperCase(),
      name: meta.name || coin.name,
      image: coin.image || '',
      mint: meta.mint || '',
      narrativeId: meta.narrativeId || 'other',
      narrativeName: meta.narrativeName || 'Other',
      price: Number(coin.current_price) || 0,
      marketCap: mcap,
      volume24h: vol24h,
      turnoverPct,
      change24h: Number(coin.price_change_percentage_24h_in_currency ?? coin.price_change_percentage_24h ?? 0),
      change7d: Number(coin.price_change_percentage_7d_in_currency ?? 0),
      high24h: Number(coin.high_24h) || 0,
      low24h: Number(coin.low_24h) || 0,
      sparkline: Array.isArray(coin.sparkline_in_7d?.price) ? coin.sparkline_in_7d.price : [],
      lastUpdated: coin.last_updated || new Date().toISOString()
    };
  });
}

/**
 * 2. 计算 5 大叙事的等权 / 市值加权 24h 与 7d 表现、换手热度（Volume/MCap）与轮动状态
 */
export function computeNarrativeRotation(markets) {
  const byId = new Map(markets.map((m) => [m.id, m]));

  const sectors = NARRATIVES.map((narrative) => {
    const members = narrative.tokens
      .map((t) => byId.get(t.id))
      .filter(Boolean);

    const count = members.length || 1;
    const totalMarketCap = members.reduce((sum, m) => sum + m.marketCap, 0);
    const totalVolume24h = members.reduce((sum, m) => sum + m.volume24h, 0);

    // 等权平均收益率
    const eq24h = members.reduce((sum, m) => sum + m.change24h, 0) / count;
    const eq7d = members.reduce((sum, m) => sum + m.change7d, 0) / count;

    // 市值加权收益率
    const cap24h = totalMarketCap > 0
      ? members.reduce((sum, m) => sum + m.change24h * m.marketCap, 0) / totalMarketCap
      : eq24h;
    const cap7d = totalMarketCap > 0
      ? members.reduce((sum, m) => sum + m.change7d * m.marketCap, 0) / totalMarketCap
      : eq7d;

    // 成交额/市值换手热度（%）
    const turnoverHeatPct = totalMarketCap > 0 ? (totalVolume24h / totalMarketCap) * 100 : 0;

    // 组内领涨与领跌标的
    const sortedBy24h = [...members].sort((a, b) => b.change24h - a.change24h);
    const leader = sortedBy24h[0] || null;
    const laggard = sortedBy24h[sortedBy24h.length - 1] || null;

    // 轮动阶段判定（24h 动量 vs 7d 动量）
    let phase = 'Consolidating';
    if (eq24h >= 0 && eq7d >= 0) phase = 'Leading';
    else if (eq24h > 0 && eq7d < 0) phase = 'Rotating In';
    else if (eq24h < 0 && eq7d > 0) phase = 'Cooling';
    else if (eq24h < 0 && eq7d < 0) phase = 'Lagging';

    return {
      id: narrative.id,
      name: narrative.name,
      shortName: narrative.shortName,
      color: narrative.color,
      description: narrative.description,
      tokenCount: members.length,
      totalMarketCap,
      totalVolume24h,
      turnoverHeatPct,
      eq24h,
      eq7d,
      cap24h,
      cap7d,
      phase,
      leader,
      laggard,
      members
    };
  });

  // 整体生态汇总指标
  const ecosystemMcap = sectors.reduce((s, sec) => s + sec.totalMarketCap, 0);
  const ecosystemVol24h = sectors.reduce((s, sec) => s + sec.totalVolume24h, 0);
  const ecosystemCap24h = ecosystemMcap > 0
    ? sectors.reduce((s, sec) => s + sec.cap24h * sec.totalMarketCap, 0) / ecosystemMcap
    : 0;
  const ecosystemEq24h = sectors.reduce((s, sec) => s + sec.eq24h, 0) / (sectors.length || 1);

  const byEq24h = [...sectors].sort((a, b) => b.eq24h - a.eq24h);
  const byHeat = [...sectors].sort((a, b) => b.turnoverHeatPct - a.turnoverHeatPct);

  return {
    sectors,
    summary: {
      ecosystemMcap,
      ecosystemVol24h,
      ecosystemCap24h,
      ecosystemEq24h,
      leadingSector: byEq24h[0] || null,
      laggingSector: byEq24h[byEq24h.length - 1] || null,
      hottestSector: byHeat[0] || null,
      computedAt: new Date().toISOString()
    }
  };
}

/**
 * 3. 从 GeckoTerminal 获取 Solana 热门池（trending_pools）与最新池（new_pools）
 */
export async function fetchSolanaPools(type = 'trending_pools', { limit = 10 } = {}) {
  const endpoint = type === 'new_pools' ? 'new_pools' : 'trending_pools';
  const url = `${GECKOTERMINAL_BASE}/networks/solana/${endpoint}?page=1&include=base_token,dex`;
  const payload = await fetchJson(url);

  const includedMap = new Map();
  if (Array.isArray(payload.included)) {
    for (const item of payload.included) {
      includedMap.set(`${item.type}:${item.id}`, item);
    }
  }

  const rows = Array.isArray(payload.data) ? payload.data.slice(0, limit) : [];
  return rows.map((pool) => {
    const attrs = pool.attributes || {};
    const baseTokenId = pool.relationships?.base_token?.data?.id || '';
    const dexId = pool.relationships?.dex?.data?.id || '';
    const baseTokenObj = includedMap.get(`token:${baseTokenId}`);
    const dexObj = includedMap.get(`dex:${dexId}`);

    const baseMint = baseTokenObj?.attributes?.address || baseTokenId.replace(/^solana_/, '');
    const poolAddress = attrs.address || '';
    const vol24h = Number(attrs.volume_usd?.h24 || 0);
    const reserveUsd = Number(attrs.reserve_in_usd || 0);
    const change24h = Number(attrs.price_change_percentage?.h24 || 0);
    const change1h = Number(attrs.price_change_percentage?.h1 || 0);
    const buys24h = Number(attrs.transactions?.h24?.buys || 0);
    const sells24h = Number(attrs.transactions?.h24?.sells || 0);

    return {
      id: pool.id,
      name: attrs.name || 'Unknown Pool',
      symbol: baseTokenObj?.attributes?.symbol || (attrs.name || '').split('/')[0]?.trim() || 'TOKEN',
      dex: dexObj?.attributes?.name || dexId || 'Solana DEX',
      poolAddress,
      baseMint,
      priceUsd: Number(attrs.base_token_price_usd || 0),
      change1h,
      change24h,
      volume24h: vol24h,
      reserveUsd,
      volToLiq: reserveUsd > 0 ? vol24h / reserveUsd : 0,
      buys24h,
      sells24h,
      poolCreatedAt: attrs.pool_created_at || null,
      solscanPoolUrl: poolAddress ? solscanAccountUrl(poolAddress) : '',
      solscanTokenUrl: baseMint ? solscanTokenUrl(baseMint) : ''
    };
  });
}

/**
 * 4. 获取嵌入式组件（embed.html）所需的单币实时价格、顶级 DEX 池流动性与 24h OHLCV 序列
 */
export async function fetchTokenWidgetData(mint) {
  const cleanMint = String(mint || '').trim();
  if (!cleanMint) throw new Error('Missing Solana token mint address');

  const [tokenRes, poolsRes] = await Promise.all([
    fetchJson(`${GECKOTERMINAL_BASE}/networks/solana/tokens/${encodeURIComponent(cleanMint)}`),
    fetchJson(`${GECKOTERMINAL_BASE}/networks/solana/tokens/${encodeURIComponent(cleanMint)}/pools?page=1`)
  ]);

  const tokenAttrs = tokenRes?.data?.attributes || {};
  const topPool = Array.isArray(poolsRes?.data) ? poolsRes.data[0] : null;
  const poolAttrs = topPool?.attributes || {};
  const poolAddress = poolAttrs.address || '';

  let ohlcv = [];
  if (poolAddress) {
    try {
      const ohlcvRes = await fetchJson(
        `${GECKOTERMINAL_BASE}/networks/solana/pools/${encodeURIComponent(poolAddress)}/ohlcv/hour?aggregate=1&limit=24`
      );
      const rawList = ohlcvRes?.data?.attributes?.ohlcv_list || [];
      // GeckoTerminal 返回按时间倒序的 [ts, open, high, low, close, volume]，转为正序
      ohlcv = rawList
        .map((row) => ({
          ts: Number(row[0]),
          open: Number(row[1]),
          high: Number(row[2]),
          low: Number(row[3]),
          close: Number(row[4]),
          volume: Number(row[5])
        }))
        .reverse();
    } catch {
      ohlcv = [];
    }
  }

  // 若 24h 涨跌幅不在 token 属性中，则优先取主池 24h 涨跌幅或基于 OHLCV 推算
  let change24h = Number(poolAttrs.price_change_percentage?.h24);
  if (Number.isNaN(change24h) && ohlcv.length >= 2 && ohlcv[0].open > 0) {
    change24h = ((ohlcv[ohlcv.length - 1].close - ohlcv[0].open) / ohlcv[0].open) * 100;
  }

  return {
    mint: cleanMint,
    name: tokenAttrs.name || poolAttrs.name?.split('/')[0]?.trim() || 'Solana Token',
    symbol: (tokenAttrs.symbol || '').toUpperCase() || 'SPL',
    imageUrl: tokenAttrs.image_url || '',
    priceUsd: Number(tokenAttrs.price_usd || poolAttrs.base_token_price_usd || 0),
    fdvUsd: Number(tokenAttrs.fdv_usd || 0),
    marketCapUsd: Number(tokenAttrs.market_cap_usd || 0),
    volume24hUsd: Number(tokenAttrs.volume_usd?.h24 || poolAttrs.volume_usd?.h24 || 0),
    change24h: Number.isNaN(change24h) ? 0 : change24h,
    topPool: topPool
      ? {
          name: poolAttrs.name || 'Top Pool',
          address: poolAddress,
          reserveUsd: Number(poolAttrs.reserve_in_usd || 0),
          volume24hUsd: Number(poolAttrs.volume_usd?.h24 || 0),
          solscanUrl: solscanAccountUrl(poolAddress)
        }
      : null,
    ohlcv,
    solscanTokenUrl: solscanTokenUrl(cleanMint),
    fetchedAt: new Date().toISOString()
  };
}

/**
 * 5. 从 Solana Mainnet RPC 获取实时 Slot 与 Epoch 链上遥测信息
 */
export async function fetchSolanaTelemetry({ rpcUrl = DEFAULT_SOLANA_RPC, useLocalProxy = false } = {}) {
  const endpoint = useLocalProxy ? '/api/solana-rpc' : rpcUrl;

  const [slotRes, epochRes] = await Promise.all([
    fetchJson(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getSlot' })
    }),
    fetchJson(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'getEpochInfo' })
    })
  ]);

  const epochInfo = epochRes?.result || {};
  const slot = Number(slotRes?.result ?? epochInfo.absoluteSlot ?? 0);
  const epoch = Number(epochInfo.epoch ?? 0);
  const slotIndex = Number(epochInfo.slotIndex ?? 0);
  const slotsInEpoch = Number(epochInfo.slotsInEpoch ?? 432000);
  const epochProgressPct = slotsInEpoch > 0 ? (slotIndex / slotsInEpoch) * 100 : 0;

  return {
    slot,
    epoch,
    blockHeight: Number(epochInfo.blockHeight ?? 0),
    slotIndex,
    slotsInEpoch,
    epochProgressPct,
    transactionCount: Number(epochInfo.transactionCount ?? 0),
    fetchedAt: new Date().toISOString()
  };
}

/**
 * 6. 一键生成每日 Solana 市场简报（支持 X Thread 与 Markdown Newsletter 两种格式）
 * 所有数据均直接来自实时 API 计算结果，零虚构指标。
 */
export function generateMarketBrief({
  rotation,
  trendingPools = [],
  telemetry = null,
  format = 'x-thread',
  weighting = 'eq'
}) {
  const sectors = rotation?.sectors || [];
  const summary = rotation?.summary || {};
  const isCap = weighting === 'cap';
  const metric24 = (s) => (isCap ? s.cap24h : s.eq24h);
  const metric7d = (s) => (isCap ? s.cap7d : s.eq7d);

  const ranked24 = [...sectors].sort((a, b) => metric24(b) - metric24(a));
  const rankedHeat = [...sectors].sort((a, b) => b.turnoverHeatPct - a.turnoverHeatPct);

  const leader = ranked24[0];
  const laggard = ranked24[ranked24.length - 1];
  const hottest = rankedHeat[0];
  const topPools = trendingPools.slice(0, 3);
  const dateLabel = new Date().toISOString().slice(0, 10);
  const weightLabel = isCap ? 'cap-weighted' : 'equal-weighted';

  if (format === 'newsletter') {
    const sectorRows = ranked24
      .map(
        (s) =>
          `| **${s.name}** | ${formatPct(s.eq24h)} | ${formatPct(s.cap24h)} | ${formatPct(s.eq7d)} | ${s.turnoverHeatPct.toFixed(2)}% | ${s.leader ? `${s.leader.symbol} (${formatPct(s.leader.change24h)})` : '—'} | ${s.phase} |`
      )
      .join('\n');

    const poolRows = topPools
      .map(
        (p, idx) =>
          `${idx + 1}. **${p.name}** (${p.dex}) — Price: ${formatUsd(p.priceUsd)} | 24h: ${formatPct(p.change24h)} | 24h Vol: ${formatUsd(p.volume24h, true)} | Liquidity: ${formatUsd(p.reserveUsd, true)} · [Solscan](${p.solscanPoolUrl})`
      )
      .join('\n');

    const rpcLine = telemetry
      ? `> **Solana Mainnet Telemetry:** Slot \`#${formatInt(telemetry.slot)}\` · Epoch \`${telemetry.epoch}\` (${telemetry.epochProgressPct.toFixed(1)}% complete) · Block Height \`${formatInt(telemetry.blockHeight)}\``
      : '';

    const markdown = [
      `# SolPulse Daily Solana Narrative Brief — ${dateLabel}`,
      '',
      rpcLine,
      '',
      `## Executive Summary`,
      `- **Tracked Solana Ecosystem Cap:** ${formatUsd(summary.ecosystemMcap, true)} (24h Vol: ${formatUsd(summary.ecosystemVol24h, true)}, Cap-Weighted 24h: ${formatPct(summary.ecosystemCap24h)})`,
      leader
        ? `- **Leading Narrative (${weightLabel}):** **${leader.name}** at **${formatPct(metric24(leader))}** (24h) / **${formatPct(metric7d(leader))}** (7d), led by **${leader.leader?.symbol}** (${formatPct(leader.leader?.change24h)}).`
        : '',
      laggard
        ? `- **Lagging Narrative (${weightLabel}):** **${laggard.name}** at **${formatPct(metric24(laggard))}** (24h), dragged by **${laggard.laggard?.symbol}** (${formatPct(laggard.laggard?.change24h)}).`
        : '',
      hottest
        ? `- **Highest Turnover Heat:** **${hottest.name}** with **${hottest.turnoverHeatPct.toFixed(2)}%** 24h Volume/MCap ratio (${formatUsd(hottest.totalVolume24h, true)} traded).`
        : '',
      '',
      `## Narrative Rotation Scorecard`,
      `| Sector | 24h (Eq) | 24h (Cap) | 7d (Eq) | Vol/MCap Heat | Top Mover | Phase |`,
      `| --- | ---: | ---: | ---: | ---: | --- | --- |`,
      sectorRows,
      '',
      `## Top Trending Solana DEX Pools (GeckoTerminal)`,
      poolRows || '_No trending pool data available._',
      '',
      `---`,
      `_Generated live by **SolPulse** · Powered by [CoinGecko API](https://www.coingecko.com/en/api) & GeckoTerminal._`
    ]
      .filter((line) => line !== undefined)
      .join('\n');

    return {
      format: 'newsletter',
      text: markdown,
      tweets: []
    };
  }

  // 默认输出 X Thread（每条控制在 280 字符内，带实时数字）
  const tweet1 = [
    `Solana Narrative Rotation Brief (${dateLabel}) 🧵`,
    '',
    `Tracked SOL ecosystem cap: ${formatUsd(summary.ecosystemMcap, true)} (${formatPct(summary.ecosystemCap24h)} cap-weighted 24h).`,
    leader ? `🏆 Leader (${weightLabel}): ${leader.name} (${formatPct(metric24(leader))} 24h)` : '',
    laggard ? `🧊 Laggard: ${laggard.name} (${formatPct(metric24(laggard))} 24h)` : '',
    hottest ? `🔥 Hottest turnover: ${hottest.name} (${hottest.turnoverHeatPct.toFixed(1)}% Vol/MCap)` : ''
  ]
    .filter(Boolean)
    .join('\n');

  const tweet2Lines = ranked24.map(
    (s, i) => `${i + 1}. ${s.shortName}: ${formatPct(metric24(s))} 24h | ${formatPct(metric7d(s))} 7d (${s.phase})`
  );
  const tweet2 = [`2/5 Sector Scoreboard (${weightLabel}):`, '', ...tweet2Lines].join('\n');

  const tweet3Lines = ranked24.slice(0, 3).map(
    (s) =>
      `• ${s.shortName}: ${s.leader ? `${s.leader.symbol} ${formatPct(s.leader.change24h)}` : '—'} | Vol/MCap ${s.turnoverHeatPct.toFixed(1)}%`
  );
  const tweet3 = [`3/5 Rotation Leaders & Capital Velocity:`, '', ...tweet3Lines].join('\n');

  const tweet4Lines = topPools.map(
    (p, i) =>
      `${i + 1}. ${p.name} (${p.dex}): ${formatPct(p.change24h)} | Vol ${formatUsd(p.volume24h, true)} | Liq ${formatUsd(p.reserveUsd, true)}`
  );
  const tweet4 = [
    `4/5 Top Trending Solana DEX Pools (live on GeckoTerminal):`,
    '',
    ...(tweet4Lines.length ? tweet4Lines : ['No active pool data available.'])
  ].join('\n');

  const tweet5 = [
    `5/5 On-chain Pulse:`,
    telemetry
      ? `Solana Mainnet Slot #${formatInt(telemetry.slot)} | Epoch ${telemetry.epoch} (${telemetry.epochProgressPct.toFixed(1)}%).`
      : 'Solana Mainnet live telemetry active.',
    '',
    `All metrics computed live from @coingecko API & @GeckoTerminal — zero guesswork.`,
    `#Solana #DeFi #CoinGecko`
  ].join('\n');

  const tweets = [tweet1, tweet2, tweet3, tweet4, tweet5];
  return {
    format: 'x-thread',
    tweets,
    text: tweets.join('\n\n---\n\n')
  };
}

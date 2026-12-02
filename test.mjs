/**
 * SolPulse 端到端与核心算法测试套件（零第三方依赖）
 * 验证：CoinGecko 实时叙事行情、轮动聚合数学准确性、GeckoTerminal 池与 OHLCV 数据、
 * 每日简报生成（X Thread & Markdown Newsletter）以及 Solana Mainnet RPC 遥测。
 */

import assert from 'node:assert/strict';
import {
  NARRATIVES,
  computeNarrativeRotation,
  fetchNarrativeMarkets,
  fetchSolanaPools,
  fetchSolanaTelemetry,
  fetchTokenWidgetData,
  generateMarketBrief
} from './api.js';

async function runTests() {
  let passed = 0;

  // Test 1: 确定性轮动聚合数学验证（等权 / 市值加权 / 换手热度 / 轮动阶段）
  {
    const mockMarkets = [
      { id: 'solana', symbol: 'SOL', marketCap: 1000, volume24h: 100, change24h: 10, change7d: 20, turnoverPct: 10 },
      { id: 'jito-governance-token', symbol: 'JTO', marketCap: 100, volume24h: 50, change24h: -2, change7d: -4, turnoverPct: 50 }
    ];
    const res = computeNarrativeRotation(mockMarkets);
    const core = res.sectors.find((s) => s.id === 'core-lst');
    assert.ok(core, 'Core & LST sector must exist');
    assert.equal(core.tokenCount, 2);
    // 等权 24h = (10 + -2) / 2 = 4.0
    assert.ok(Math.abs(core.eq24h - 4) < 1e-9, `Expected eq24h=4, got ${core.eq24h}`);
    // 市值加权 24h = (10*1000 + (-2)*100) / 1100 = 9800 / 1100 ≈ 8.90909
    assert.ok(Math.abs(core.cap24h - 9800 / 1100) < 1e-6, `Expected cap24h≈8.909, got ${core.cap24h}`);
    // 换手热度 = (100 + 50) / 1100 * 100 ≈ 13.63636%
    assert.ok(Math.abs(core.turnoverHeatPct - (150 / 1100) * 100) < 1e-6);
    assert.equal(core.phase, 'Leading');
    assert.equal(core.leader.symbol, 'SOL');
    assert.equal(core.laggard.symbol, 'JTO');
    console.log('✓ [1/6] Narrative rotation aggregation math (equal-weighted, cap-weighted, turnover heat)');
    passed += 1;
  }

  // Test 2: 实时 CoinGecko 5 大叙事行情拉取与聚合
  const liveMarkets = await fetchNarrativeMarkets({
    apiKey: process.env.COINGECKO_API_KEY || ''
  });
  {
    assert.ok(Array.isArray(liveMarkets), 'Markets must be an array');
    assert.ok(liveMarkets.length >= 18, `Expected >= 18 tracked Solana tokens, got ${liveMarkets.length}`);
    const sol = liveMarkets.find((m) => m.id === 'solana');
    assert.ok(sol && sol.price > 0 && sol.marketCap > 0, 'SOL live price & marketCap must be > 0');

    const rotation = computeNarrativeRotation(liveMarkets);
    assert.equal(rotation.sectors.length, NARRATIVES.length, 'Must compute all 5 narratives');
    for (const sec of rotation.sectors) {
      assert.ok(sec.tokenCount > 0, `Sector ${sec.name} must have live tokens`);
      assert.ok(sec.totalMarketCap > 0, `Sector ${sec.name} must have marketCap > 0`);
      assert.ok(Number.isFinite(sec.eq24h) && Number.isFinite(sec.cap24h));
    }
    console.log(
      `✓ [2/6] Live CoinGecko narrative fetch (${liveMarkets.length} tokens across 5 sectors; SOL=$${sol.price.toFixed(2)}, Leader=${rotation.summary.leadingSector.name} ${rotation.summary.leadingSector.eq24h.toFixed(2)}%)`
    );
    passed += 1;

    // Test 3: GeckoTerminal Solana 热门池与新池
    const [trendingPools, newPools] = await Promise.all([
      fetchSolanaPools('trending_pools', { limit: 5 }),
      fetchSolanaPools('new_pools', { limit: 5 })
    ]);
    assert.ok(trendingPools.length > 0, 'Must return live Solana trending pools');
    assert.ok(newPools.length > 0, 'Must return live Solana new pools');
    assert.ok(trendingPools[0].solscanPoolUrl.startsWith('https://solscan.io/account/'));
    console.log(
      `✓ [3/6] Live GeckoTerminal Solana pools (trending=${trendingPools.length} top="${trendingPools[0].name}", new=${newPools.length})`
    );
    passed += 1;

    // Test 4: 嵌入式组件单币数据 + OHLCV（以 JUP 主网 Mint 为例）
    const jupMint = 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN';
    const widgetData = await fetchTokenWidgetData(jupMint);
    assert.equal(widgetData.mint, jupMint);
    assert.ok(widgetData.priceUsd > 0, 'Widget token price must be > 0');
    assert.ok(widgetData.topPool && widgetData.topPool.reserveUsd > 0, 'Top pool liquidity must be > 0');
    assert.ok(Array.isArray(widgetData.ohlcv) && widgetData.ohlcv.length >= 6, 'Must include 24h OHLCV candles');
    console.log(
      `✓ [4/6] Live embed widget data (${widgetData.symbol} $${widgetData.priceUsd.toFixed(4)}, top pool liq=$${Math.round(widgetData.topPool.reserveUsd).toLocaleString()}, ohlcv=${widgetData.ohlcv.length} pts)`
    );
    passed += 1;

    // Test 5: Solana Mainnet RPC 链上遥测（getSlot + getEpochInfo）
    const telemetry = await fetchSolanaTelemetry({
      rpcUrl: process.env.SOLANA_RPC_URL || undefined
    });
    assert.ok(telemetry.slot > 100_000_000, `Expected valid Mainnet slot, got ${telemetry.slot}`);
    assert.ok(telemetry.epoch > 500, `Expected valid Mainnet epoch, got ${telemetry.epoch}`);
    assert.ok(telemetry.epochProgressPct >= 0 && telemetry.epochProgressPct <= 100);
    console.log(
      `✓ [5/6] Live Solana Mainnet RPC telemetry (slot=#${telemetry.slot.toLocaleString()}, epoch=${telemetry.epoch} @ ${telemetry.epochProgressPct.toFixed(1)}%)`
    );
    passed += 1;

    // Test 6: 每日市场简报生成（X Thread + Markdown Newsletter）
    const xBrief = generateMarketBrief({
      rotation,
      trendingPools,
      telemetry,
      format: 'x-thread',
      weighting: 'eq'
    });
    assert.equal(xBrief.tweets.length, 5, 'X Thread must contain 5 posts');
    assert.ok(xBrief.text.includes(rotation.summary.leadingSector.name), 'X Thread must include leading sector');
    assert.ok(xBrief.text.includes('@coingecko'), 'X Thread must credit CoinGecko');

    const mdBrief = generateMarketBrief({
      rotation,
      trendingPools,
      telemetry,
      format: 'newsletter',
      weighting: 'cap'
    });
    assert.ok(mdBrief.text.includes('## Narrative Rotation Scorecard'), 'Newsletter must contain scorecard table');
    assert.ok(mdBrief.text.includes('https://solscan.io/account/'), 'Newsletter must include Solscan pool links');
    assert.ok(mdBrief.text.includes('Powered by [CoinGecko API]'), 'Newsletter must include CoinGecko attribution');
    console.log(
      `✓ [6/6] Daily Market Brief generator (X Thread=${xBrief.tweets.length} posts, Newsletter=${mdBrief.text.length} chars)`
    );
    passed += 1;
  }

  console.log(`\nALL ${passed}/6 LIVE TESTS PASSED.`);
}

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});

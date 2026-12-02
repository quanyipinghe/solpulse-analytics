/**
 * SolPulse 本地静态资源与可选 API 代理服务器（零第三方依赖）
 * 默认监听端口 3004，支持读取 .env 中的 COINGECKO_API_KEY 与 SOLANA_RPC_URL。
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * 简易 .env 文件解析器（避免引入第三方依赖）
 */
function loadDotEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadDotEnv(path.join(__dirname, '.env'));

const PORT = Number(process.env.PORT || 3004);
const COINGECKO_API_KEY = process.env.COINGECKO_API_KEY || '';
const SOLANA_RPC_URL = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

/**
 * 读取 HTTP POST 请求体
 */
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = urlObj.pathname;

    // 1. CoinGecko 可选代理路由（自动注入服务端 COINGECKO_API_KEY）
    if (pathname.startsWith('/api/coingecko/')) {
      const upstreamPath = pathname.replace('/api/coingecko/', '');
      const upstreamUrl = `https://api.coingecko.com/api/v3/${upstreamPath}${urlObj.search}`;
      const headers = { Accept: 'application/json' };
      if (COINGECKO_API_KEY) {
        headers['x-cg-demo-api-key'] = COINGECKO_API_KEY;
      }
      const upstreamRes = await fetch(upstreamUrl, { headers });
      const text = await upstreamRes.text();
      res.writeHead(upstreamRes.status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=30'
      });
      res.end(text);
      return;
    }

    // 2. Solana Mainnet RPC 可选代理路由
    if (pathname === '/api/solana-rpc' && req.method === 'POST') {
      const body = await readBody(req);
      const upstreamRes = await fetch(SOLANA_RPC_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body
      });
      const text = await upstreamRes.text();
      res.writeHead(upstreamRes.status, {
        'Content-Type': 'application/json; charset=utf-8'
      });
      res.end(text);
      return;
    }

    // 3. 健康检查端点
    if (pathname === '/api/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(
        JSON.stringify({
          status: 'ok',
          service: 'solpulse-analytics',
          hasCoinGeckoKey: Boolean(COINGECKO_API_KEY),
          solanaRpcConfigured: Boolean(SOLANA_RPC_URL),
          timestamp: new Date().toISOString()
        })
      );
      return;
    }

    // 4. 静态文件服务（防止路径穿越）
    const safePath = pathname === '/' ? '/index.html' : pathname;
    const resolvedPath = path.resolve(__dirname, `.${safePath}`);
    if (!resolvedPath.startsWith(__dirname)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    if (!fs.existsSync(resolvedPath) || fs.statSync(resolvedPath).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(resolvedPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      // 允许 embed.html 被外部博客/Newsletter iframe 嵌入
      'X-Content-Type-Options': 'nosniff'
    });
    fs.createReadStream(resolvedPath).pipe(res);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: err.message || 'Internal server error' }));
  }
});

server.listen(PORT, () => {
  console.log(`SolPulse server running at http://localhost:${PORT}`);
  console.log(`Embeddable widget preview: http://localhost:${PORT}/embed.html?mint=So11111111111111111111111111111111111111112&theme=dark`);
});

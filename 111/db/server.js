// ============================================================
// 作者：吴一鸣  时间：2026-11-13  大模型：Kimi-K3.1-Pro
// 功能：诗词数据服务器——Express 5，端口 3004
//   GET /api/poems  → 返回诗词数组（pic / title / content / author）
//   GET /api/authors → 返回作者列表（name / dynasty / works / desc）
//   静态托管 111 目录 → 让 wym_poems.html 也能通过 3004 端口访问
// 启动：cd db && node server.js
// ============================================================

const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3004;

// ① CORS 跨域通行证（file:// 打开的页面也能请求本接口）
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// ② 读 db.json 的公共函数
function wymReadDB() {
  const dbPath = path.join(__dirname, 'db.json');
  return JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
}

// 接口 1：诗词列表
app.get('/api/poems', (req, res) => {
  try {
    const data = wymReadDB();
    res.json(data.poems);
  } catch (e) {
    res.status(500).json({ error: '读取 db.json 失败：' + e.message });
  }
});

// 接口 2：作者列表（任务二新增）
app.get('/api/authors', (req, res) => {
  try {
    const data = wymReadDB();
    res.json(data.authors);
  } catch (e) {
    res.status(500).json({ error: '读取 db.json 失败：' + e.message });
  }
});

// ③ 静态托管：把 111 目录作为根，这样
//    http://localhost:3004/wym_poems.html 就能直接打开页面
app.use(express.static(path.join(__dirname, '..')));

// ④ 启动监听
app.listen(PORT, () => {
  console.log('========================================');
  console.log(' 数据服务器已启动  http://localhost:' + PORT);
  console.log(' 诗词接口         http://localhost:' + PORT + '/api/poems');
  console.log(' 作者接口         http://localhost:' + PORT + '/api/authors');
  console.log(' 页面入口         http://localhost:' + PORT + '/wym_poems.html');
  console.log('========================================');
});

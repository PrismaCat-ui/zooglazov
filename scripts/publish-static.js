#!/usr/bin/env node
'use strict';

/*
 * Публикация контента статической демо-версии в textdb.online.
 * Используется при деплое, чтобы на GitHub Pages сразу открывалась актуальная демо-версия,
 * а также для сброса опубликованного контента к docs/data/content.json.
 *
 * Запуск: node scripts/publish-static.js [путь-к-json]
 */

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const CHUNK_SIZE = 140000;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

function loadConfig() {
  const code = fs.readFileSync(path.join(ROOT, 'static', 'static-config.js'), 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox);
  return sandbox.window.ZOO_STATIC_CONFIG;
}

async function postRecord(base, key, value) {
  const res = await fetch(base + 'update/?key=' + encodeURIComponent(key), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': UA,
      'Origin': 'https://prismacat-ui.github.io',
      'Referer': 'https://prismacat-ui.github.io/'
    },
    body: 'value=' + encodeURIComponent(value),
    signal: AbortSignal.timeout(45000)
  });
  let data = null;
  try { data = await res.json(); } catch (err) { data = null; }
  if (!res.ok || !data || data.status !== 1) throw new Error(`textdb ответил ошибкой (HTTP ${res.status})`);
}

async function main() {
  const cfg = loadConfig();
  if (!cfg.remoteBase || !cfg.remoteKey) throw new Error('В static-config.js не заданы remoteBase/remoteKey');
  const file = path.resolve(process.argv[2] || path.join(ROOT, 'docs', 'data', 'content.json'));
  const content = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!Array.isArray(content.animals) || !Array.isArray(content.categories) || !content.settings) throw new Error('Некорректный файл контента');
  const base = cfg.remoteBase;
  const key = cfg.remoteKey;
  const text = JSON.stringify(content);
  const gen = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const chunks = [];
  for (let i = 0; i < text.length; i += CHUNK_SIZE) chunks.push(text.slice(i, i + CHUNK_SIZE));
  console.log(`Публикуем ${content.animals.length} карточек, ${content.categories.length} категорий, версия ${content.version}: ${text.length} символов, ${chunks.length} ${chunks.length === 1 ? 'часть' : 'частей'}…`);
  for (let i = 0; i < chunks.length; i++) {
    await postRecord(base, `${key}-${gen}-${i + 1}`, chunks[i]);
    console.log(`  часть ${i + 1}/${chunks.length} отправлена`);
  }
  const meta = { v: 1, gen, chunks: chunks.length, updatedAt: content.updatedAt || new Date().toISOString(), size: text.length, version: content.version };
  await postRecord(base, key, JSON.stringify(meta));
  console.log(`Готово. Контент опубликован: ${base}${key} (gen ${gen})`);
}

main().catch((err) => { console.error('Ошибка публикации:', err.message); process.exitCode = 1; });

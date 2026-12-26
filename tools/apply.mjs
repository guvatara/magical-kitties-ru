// Применяет перевод work/<pack>.ru.json в LevelDB-пак (с бэкапом пака).
// Запуск (из корня проекта): node tools/apply.mjs <pack> [<pack>...]
import { ClassicLevel } from 'classic-level';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cpSync, rmSync, existsSync } from 'node:fs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Путь к пакам системы: переменная окружения MK_PACKS или путь по умолчанию.
const PACKS = process.env.MK_PACKS || path.join(process.env.HOME || '.', 'foundrynewdata/Data/systems/magical-kitties/packs');
const WORK = path.join(ROOT, 'work');
const BACK = path.join(ROOT, 'backups');

function merge(doc, t) {
  const changes = [];
  if (t.name !== undefined) { doc.name = t.name; changes.push('name'); }
  if (doc.text && t.content !== undefined) { doc.text.content = t.content; changes.push('text.content'); }
  if (doc.system) {
    for (const k of ['category', 'reactions', 'notes', 'ingredients', 'description']) if (t[k] !== undefined) { doc.system[k] = t[k]; changes.push('system.' + k); }
    if (t.note !== undefined) { doc.system.difficulty = doc.system.difficulty || {}; doc.system.difficulty.note = t.note; changes.push('difficulty.note'); }
  }
  return changes;
}

for (const pack of process.argv.slice(2)) {
  const ru = JSON.parse(fs.readFileSync(`${WORK}/${pack}.ru.json`, 'utf8'));
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const bak = `${BACK}/${pack}-${stamp}`;
  if (!existsSync(bak)) cpSync(`${PACKS}/${pack}`, bak, { recursive: true });
  const db = new ClassicLevel(`${PACKS}/${pack}`, { keyEncoding: 'utf8', valueEncoding: 'utf8' });
  await db.open();
  let applied = 0, missing = [];
  for (const [key, t] of Object.entries(ru)) {
    let raw;
    try { raw = await db.get(key); } catch { missing.push(key); continue; }
    const doc = JSON.parse(raw);
    const ch = merge(doc, t);
    if (!ch.length) { missing.push(key + ' (пустые поля)'); continue; }
    doc.flags = doc.flags || {};
    doc.flags.mkRu = true;
    await db.put(key, JSON.stringify(doc));
    applied++;
  }
  await db.close();
  console.log(`${pack}: применено ${applied}/${Object.keys(ru).length}, пропущено ${missing.length}`);
  if (missing.length) console.log('  пропуски:', missing.slice(0, 10));
}

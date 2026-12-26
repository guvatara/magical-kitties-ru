// Экспорт текстов паков magical-kitties для перевода.
// Запуск (из корня проекта): node tools/export.mjs <pack> [<pack>...]
// Без аргументов — сводка по всем пакам.
import { ClassicLevel } from 'classic-level';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Путь к пакам системы: переменная окружения MK_PACKS или путь по умолчанию.
const PACKS = process.env.MK_PACKS || path.join(process.env.HOME || '.', 'foundrynewdata/Data/systems/magical-kitties/packs');
const WORK = path.join(ROOT, 'work');
// Строка «на английском»: латиницы заметно больше, чем кириллицы (слово/фраза),
// либо латиницы >= 20 знаков и кириллицы меньше половины (смешанный текст).
const needs = (s) => {
  if (typeof s !== 'string') return false;
  const lat = (s.match(/[A-Za-z]/g) || []).length;
  const cyr = (s.match(/[А-Яа-яЁё]/g) || []).length;
  if (lat < 2 || s.trim().length < 2) return false;
  if (BILINGUAL.test(s.trim()) || KEEP.has(s.trim())) return false;
  if (cyr === 0) return true;
  if (lat >= 20 && cyr < lat * 0.5) return true;
  // короткие подписи/имена: «Chemical Spill — ранг 3»
  return s.length < 90 && lat >= 3 && cyr <= lat * 0.5;
};
// Двуязычные имена «Русское (English)» — так и задумано, не трогаем.
const BILINGUAL = /^[А-Яа-яЁё][^()]*\([A-Za-z][^()]*\)$/;
// Названия-заголовки книги/дополнения, оставленные как есть.
const KEEP = new Set(['Power Up!']);
const isText = needs;
// Паки без текста для перевода: комикс и ГМ-кит — только картинки-страницы.
const SKIP = new Set(['comic-big', 'gm-kit']);
const hasCyr = (s) => /[А-Яа-яЁё]/.test(s || '');

function units(key, doc) {
  const out = [];
  const add = (kind, strs) => {
    const strings = {};
    for (const [k, v] of Object.entries(strs)) if (needs(v)) strings[k] = v;
    if (Object.keys(strings).length) out.push({ key, kind, docName: doc.name, strings });
  };
  if (key.startsWith('!journal.pages!')) add('page', { name: doc.name, content: doc.text?.content });
  else if (key.startsWith('!journal!')) add('journal', { name: doc.name });
  else if (key.startsWith('!folders!')) add('folder', { name: doc.name });
  else if (key.startsWith('!actors!')) {
    const f = doc.system || {};
    add('actor', { name: doc.name, category: f.category, reactions: f.reactions, notes: f.notes, ingredients: f.ingredients, note: f.difficulty?.note });
  } else if (key.startsWith('!items!')) add('item', { name: doc.name, description: doc.system?.description });
  else if (key.startsWith('!scenes!')) add('scene', { name: doc.name });
  return out;
}

async function scan(pack) {
  const db = new ClassicLevel(`${PACKS}/${pack}`, { keyEncoding: 'utf8', valueEncoding: 'utf8' });
  await db.open();
  const list = [];
  for await (const [k, v] of db.iterator()) {
    if (!k.startsWith('!')) continue;
    list.push(...units(k, JSON.parse(v)));
  }
  await db.close();
  return list;
}

const args = process.argv.slice(2);
if (!args.length) {
  let rows = [];
  for (const p of fs.readdirSync(PACKS).sort()) {
    if (SKIP.has(p)) continue;
    const u = await scan(p);
    const chars = u.reduce((a, x) => a + Object.values(x.strings).join('').length, 0);
    const done = fs.existsSync(`${WORK}/${p}.ru.json`) ? Object.keys(JSON.parse(fs.readFileSync(`${WORK}/${p}.ru.json`, 'utf8'))).length : 0;
    rows.push({ pack: p, units: u.length, chars, translated: done });
  }
  rows.sort((a, b) => b.chars - a.chars);
  for (const r of rows) console.log(`${r.pack.padEnd(13)} ${String(r.units).padStart(4)} строк  ${String(r.chars).padStart(7)} зн.  перевод: ${r.translated}/${r.units}`);
} else {
  for (const p of args) {
    const u = await scan(p);
    fs.writeFileSync(`${WORK}/${p}.json`, JSON.stringify(u, null, 1));
    console.log(`${p}: ${u.length} строк → work/${p}.json`);
  }
}

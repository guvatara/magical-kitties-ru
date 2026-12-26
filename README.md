# Перевод компендиумов Magical Kitties на русский

Система: `/home/guvatara/foundrynewdata/Data/systems/magical-kitties` (прод), репо-копия `/home/guvatara/git/magical-kitties`.

## Что уже переведено

Правила/листы интерфейса — в `lang/ru.json`. Паки `talents`, `powers`, `flaws`, `pu-powers` — переведены (двуязычно: RU + EN под `<hr />`, у предметов `flags.bilingual`).

Остальные паки (приключения, локации, враги, катастрофы, проблемы, персонажи) — на английском; их и переводим.

## Конвейер

```
node tools/export.mjs <pack>   # → work/<pack>.json: ключи LevelDB + англ. строки без кириллицы
# перевод пишется в work/<pack>.ru.json: { "<key>": { "name": "...", "notes": "...", ... } }
node tools/apply.mjs <pack>    # бэкап пака в backups/ и запись перевода в LevelDB
node tools/export.mjs          # сводка: сколько строк/знаков осталось
```

- Скрипты требуют `classic-level`; `node_modules` в проекте — симлинк на `/home/guvatara/foundry/node_modules`.
- `apply.mjs` ставит `flags.mkRu = true` на переведённые документы.
- Перевод замещает английский текст (оригинал остаётся в `work/<pack>.json` и в истории git).
- После записи в паки **перезапустить Foundry** (`pm2 restart foundry`), иначе он отдаёт старые данные паков.
- Откат: `backups/<pack>-<время>/` → `cp -a` обратно в `packs/`.

## Поля, которые переводятся

- `!actors!` (foe, disaster): `name`, `category`, `reactions`, `notes`, `ingredients`, `difficulty.note` (`note`).
- `!journal!` / `!folders!` (JournalEntry): `name`.
- `!journal.pages!` (страницы журналов): `name`, `text.content` (HTML).
- `!items!`: `name`, `description`.

## Порядок работы

1. Экспортировать пак, перевести целиком (термины — `glossary.md`), применить, проверить `export.mjs` (0 строк).
2. Затем следующий пак. В `backups/` после применения — точки отката.

## Статус

| пак | что это | объём (знаков) | статус |
|---|---|---|---|
| rb-disasters | Катастрофы (книга правил) | 6 518 | готово |
| rb-foes | Враги (книга правил) | 30 786 | готово |
| rc-locations | Локации Ривер-Сити | 24 227 | готово |
| rc-foes / rc-disasters / rc-problems / rc-cast | Враги, катастрофы, Проблемы, персонажи Ривер-Сити | 9 777 / 5 965 / 12 096 / 13 509 | готово |
| rc-adventure | Приключение Save the Library! | 51 929 | готово |
| pu-rules | Power Up!: правила, эпические серии, Эпические Враги | 85 375 | готово |
| fa-kingdoms | Фантастика: Девять королевств (9 журналов × 4 страницы) | 47 585 | готово |
| mc-adventure | Марсианская колония: «Спасти базу Первой колонии» | 25 550 | готово |
| wo-adventure | «Дикие»: «Спасти Золотого хранителя» | 25 088 | готово |
| wo-locations | Локации «Диких» (17 локаций: описание + идеи) | 21 276 | готово |
| kn-locations | Kitty Noir: локации Города Заката (7 авеню, 34 журнала, 41 страница) | 20 648 | готово |
| kn-cast | Kitty Noir: персонажи (17 персонажей + 49 страниц) | 19 769 | готово |
| kn-problems | Kitty Noir: 13 Проблем города (26 страниц) | 16 159 | готово |
| fa-foes | Фантастика: 10 Врагов | 15 140 | готово |
| wo-cast | Персонажи «Диких» (20 журналов, 33 страницы) | 14 770 | готово |
| ai-*, wo-*, mc-*, kn-*, fa-* | остальные книги | ~450 000 | |

Полная картина — `node tools/export.mjs` без аргументов.

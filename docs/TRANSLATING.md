# Adding a language

Translations live in `src/i18n/locales/`, one JSON file per language. Adding a language is one new file. No code changes are needed: the app finds every `*.json` in that folder and lists it in the language menu.

1. Copy `src/i18n/locales/en.json` to `src/i18n/locales/<code>.json`, using a [BCP 47](https://www.w3.org/International/articles/language-tags/) code (`de`, `es`, `fr`, `pt-BR`, …).
2. Translate the **values**. Keep the keys exactly as they are.
3. Set `"language.name"` to the language's name _in that language_ (e.g. `"Deutsch"`). This is what the menu shows.
4. Keep `{placeholders}` such as `{count}` unchanged. You can move them around in the sentence.
5. Run `pnpm test`. It checks that your file has the same keys and placeholders as `en.json`.
6. Open a pull request.

Please only translate languages you speak well. A missing translation is better than a wrong one.

## Good to know

- The site picks the language from the browser (`navigator.languages`) and lets users override it in the menu. A regional file such as `pt-BR` is used before the base `pt` file when both exist.
- Keys missing from a file fall back to English at runtime, but the tests require every key, so CI will flag an incomplete file.
- Opening names (like "Italian Game") come from the Lichess dataset and are not translated yet. Move notation (`Nf3`) is standard algebraic notation.
- The static page title and description in `index.html` are English only.

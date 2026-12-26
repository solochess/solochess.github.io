import { For } from "solid-js";
import { languageOptions, languagePref, setLanguagePref, t } from "../../i18n";
import { setThemePref, type ThemePref, themePref } from "../../settings/theme";

const THEMES: { value: ThemePref; icon: string }[] = [
  { value: "light", icon: "☀︎" },
  { value: "auto", icon: "◐" },
  { value: "dark", icon: "☾" },
];

/** Gear button + popover (native Popover API: closes on outside click or Esc, no JS needed). */
export default function Settings() {
  return (
    <div class="settings">
      <button
        type="button"
        class="icon-button"
        popovertarget="settings-panel"
        aria-label={t("settings.title")}
        title={t("settings.title")}
      >
        ⚙︎
      </button>
      <div id="settings-panel" popover="auto" class="settings-panel">
        <fieldset class="segmented">
          <legend>{t("settings.theme")}</legend>
          <div class="segmented-row">
            <For each={THEMES}>
              {(th) => (
                <button
                  type="button"
                  aria-pressed={themePref() === th.value}
                  onClick={() => setThemePref(th.value)}
                >
                  <span aria-hidden="true">{th.icon}</span> {t(`settings.theme.${th.value}`)}
                </button>
              )}
            </For>
          </div>
        </fieldset>

        <h3>{t("settings.language")}</h3>
        <ul class="options" aria-label={t("settings.language")}>
          <li>
            <button
              type="button"
              aria-pressed={languagePref() === "auto"}
              onClick={() => setLanguagePref("auto")}
            >
              {t("settings.language.auto")}
            </button>
          </li>
          <For each={languageOptions}>
            {(l) => (
              <li>
                <button
                  type="button"
                  aria-pressed={languagePref() === l.code}
                  onClick={() => setLanguagePref(l.code)}
                >
                  {l.name}
                </button>
              </li>
            )}
          </For>
        </ul>
      </div>
    </div>
  );
}

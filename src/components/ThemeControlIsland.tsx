import { useEffect, useState } from 'react';

type Props = { lang: 'uk' | 'ru' };
type ThemeMode = 'system' | 'light' | 'dark';

const storageKey = 'kiev-test:theme';

const labels = {
  uk: { system: 'Система', light: 'Світла', dark: 'Темна' },
  ru: { system: 'Система', light: 'Светлая', dark: 'Тёмная' },
};

function applyTheme(mode: ThemeMode) {
  if (mode === 'system') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.dataset.theme = mode;
  }
}

export default function ThemeControlIsland({ lang }: Props) {
  const [mode, setMode] = useState<ThemeMode>('system');

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey) as ThemeMode | null;
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      setMode(saved);
      applyTheme(saved);
    }
  }, []);

  function changeMode(nextMode: ThemeMode) {
    setMode(nextMode);
    window.localStorage.setItem(storageKey, nextMode);
    applyTheme(nextMode);
  }

  return (
    <div className="theme-control" role="group" aria-label={lang === 'uk' ? 'Тема' : 'Тема'}>
      {(['system', 'light', 'dark'] as ThemeMode[]).map((item) => (
        <button key={item} type="button" className="theme-option" aria-pressed={mode === item} onClick={() => changeMode(item)}>
          {labels[lang][item]}
        </button>
      ))}
    </div>
  );
}

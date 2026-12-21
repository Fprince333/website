export const THEME_STORAGE_KEY = 'lws-theme';
export const ACCENT_STORAGE_KEY = 'lws-accent';
export const DENSITY_STORAGE_KEY = 'lws-density';

export type ThemeName = 'dark' | 'light';
export type AccentName = 'cyan' | 'magenta' | 'amber';
export type DensityName = 'comfortable' | 'compact';

export const themeInitScript = `(function(){try{var d=document.documentElement;var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}d.setAttribute('data-theme',t);d.style.colorScheme=t;var a=localStorage.getItem('${ACCENT_STORAGE_KEY}');if(a==='cyan'||a==='magenta'||a==='amber'){d.setAttribute('data-accent',a);}else{d.setAttribute('data-accent','cyan');}var n=localStorage.getItem('${DENSITY_STORAGE_KEY}');d.setAttribute('data-density',n==='compact'?'compact':'comfortable');}catch(e){document.documentElement.setAttribute('data-theme','dark');document.documentElement.setAttribute('data-accent','cyan');document.documentElement.setAttribute('data-density','comfortable');}})();`;

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';
import { Account } from '../apps/plotter/src/account';
import { initialLanguage, LanguageContext, rememberLanguage } from '../apps/plotter/src/i18n';

vi.mock('../apps/plotter/src/supabase', () => ({ supabase: { auth: {} } }));
afterEach(() => { vi.unstubAllGlobals(); });

it('uses the browser language until the user chooses a language', () => {
  const storage = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: storage.get.bind(storage), setItem: storage.set.bind(storage) });
  vi.stubGlobal('navigator', { language: 'fr-CA' });
  expect(initialLanguage()).toBe('fr');
  rememberLanguage('en');
  expect(initialLanguage()).toBe('en');
});

it('renders French account actions and form labels', () => {
  const html = renderToStaticMarkup(createElement(LanguageContext.Provider, { value: 'fr' },
    createElement(Account, { session: null }),
  ));
  expect(html).toContain('Se connecter');
  expect(html).toContain('Créer un compte');
  expect(html).toContain('Mot de passe');
  expect(html).not.toContain('Sign in');
});

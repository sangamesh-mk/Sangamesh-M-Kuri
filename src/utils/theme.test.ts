import test from 'node:test';
import assert from 'node:assert/strict';
import {
  THEME_META_COLORS,
  getNextTheme,
  isThemeMode,
  resolveInitialTheme,
} from './theme';

test('resolveInitialTheme prioritizes valid saved localStorage preference over system preference', () => {
  assert.equal(
    resolveInitialTheme({ savedTheme: 'light', prefersDark: true }),
    'light'
  );
  assert.equal(
    resolveInitialTheme({ savedTheme: 'dark', prefersDark: false }),
    'dark'
  );
});

test('resolveInitialTheme falls back to system preference when no valid preference is saved', () => {
  assert.equal(
    resolveInitialTheme({ savedTheme: null, prefersDark: true }),
    'dark'
  );
  assert.equal(
    resolveInitialTheme({ savedTheme: null, prefersDark: false }),
    'light'
  );
  assert.equal(
    resolveInitialTheme({ savedTheme: 'invalid-value', prefersDark: false }),
    'light'
  );
});

test('getNextTheme toggles cleanly between light and dark modes', () => {
  assert.equal(getNextTheme('light'), 'dark');
  assert.equal(getNextTheme('dark'), 'light');
  assert.equal(isThemeMode('light'), true);
  assert.equal(isThemeMode('dark'), true);
  assert.equal(isThemeMode('sepia'), false);
  assert.equal(THEME_META_COLORS.light, '#FFFFFF');
  assert.equal(THEME_META_COLORS.dark, '#0A0A0A');
});

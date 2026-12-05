import { colord } from 'colord';
import { BRAND_PRESETS, buildTheme } from './theme';

test.each(BRAND_PRESETS)('$name preset has accessible foreground contrast', ({ color }) => {
  const theme = buildTheme(color);

  expect(theme.contrastRatio).toBeGreaterThanOrEqual(4.5);
  expect(colord(theme.primaryTextLight).contrast('#ffffff')).toBeGreaterThanOrEqual(4.5);
  expect(colord(theme.primaryTextDark).contrast('#17211c')).toBeGreaterThanOrEqual(4.5);
});

test('rejects invalid brand color input rather than silently substituting another color', () => {
  expect(() => buildTheme('not-a-color')).toThrow('Invalid brand color');
});

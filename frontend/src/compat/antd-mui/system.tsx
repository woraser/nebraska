import styled from '@emotion/styled';
import React from 'react';

export type ThemeLike = Record<string, any>;

const fallbackTheme: ThemeLike = {
  palette: {
    mode: 'light',
    primary: { main: '#1677ff', contrastText: '#fff' },
    secondary: { main: '#722ed1', contrastText: '#fff' },
    error: { main: '#ff4d4f' },
    warning: { main: '#faad14' },
    info: { main: '#1677ff' },
    success: { main: '#52c41a' },
    text: { primary: 'rgba(0,0,0,.88)', secondary: 'rgba(0,0,0,.65)', disabled: 'rgba(0,0,0,.45)' },
    grey: { 100: '#f5f5f5', 300: '#dcdcdc', 400: '#d9d9d9', 500: '#8c8c8c' },
    greyShadeColor: '#595959',
    lightSilverShade: '#d9d9d9',
    sapphireColor: '#1b5c91',
    background: { paper: '#fff', default: '#f5f5f5' },
    divider: 'rgba(5,5,5,.06)',
    action: { hover: 'rgba(0,0,0,.03)' },
  },
};

export type CssObject = Record<string, any>;

const spacingScale = (theme: ThemeLike, value: any) => {
  if (value === undefined || value === null || value === false) return undefined;
  if (typeof value === 'number') return theme?.spacing ? theme.spacing(value) : `${value * 8}px`;
  return value;
};

export const resolvePaletteValue = (theme: ThemeLike, value: any) => {
  if (typeof value === 'function') return value(theme);
  if (typeof value !== 'string' || !value.includes('.')) return value;

  const aliases: Record<string, string> = {
    textPrimary: 'text.primary',
    textSecondary: 'text.secondary',
    textDisabled: 'text.disabled',
    divider: 'divider',
  };
  const path = aliases[value] || value;
  const resolved = path
    .split('.')
    .reduce<any>(
      (current, key) => (current === null || current === undefined ? current : current[key]),
      theme?.palette || {}
    );
  return resolved === undefined || resolved === null ? value : resolved;
};

const cssValue = (key: string, value: any, theme: ThemeLike) => {
  if (value === undefined || value === null || value === false) return undefined;

  if (
    [
      'm',
      'mt',
      'mr',
      'mb',
      'ml',
      'mx',
      'my',
      'p',
      'pt',
      'pr',
      'pb',
      'pl',
      'px',
      'py',
      'gap',
      'columnGap',
      'rowGap',
    ].includes(key)
  ) {
    return spacingScale(theme, value);
  }

  return resolvePaletteValue(theme, value);
};

const spacingMap: Record<string, string[]> = {
  m: ['margin'],
  mt: ['marginTop'],
  mr: ['marginRight'],
  mb: ['marginBottom'],
  ml: ['marginLeft'],
  mx: ['marginLeft', 'marginRight'],
  my: ['marginTop', 'marginBottom'],
  p: ['padding'],
  pt: ['paddingTop'],
  pr: ['paddingRight'],
  pb: ['paddingBottom'],
  pl: ['paddingLeft'],
  px: ['paddingLeft', 'paddingRight'],
  py: ['paddingTop', 'paddingBottom'],
};

const systemProps = new Set([
  ...Object.keys(spacingMap),
  'alignContent',
  'alignItems',
  'alignSelf',
  'backgroundColor',
  'bgcolor',
  'border',
  'borderBottom',
  'borderColor',
  'borderLeft',
  'borderRadius',
  'borderRight',
  'borderTop',
  'bottom',
  'boxShadow',
  'color',
  'columnGap',
  'cursor',
  'display',
  'flex',
  'flexBasis',
  'flexDirection',
  'flexGrow',
  'flexShrink',
  'flexWrap',
  'fontSize',
  'fontWeight',
  'gap',
  'height',
  'justifyContent',
  'left',
  'letterSpacing',
  'lineHeight',
  'maxHeight',
  'maxWidth',
  'minHeight',
  'minWidth',
  'opacity',
  'overflow',
  'position',
  'right',
  'rowGap',
  'textAlign',
  'textOverflow',
  'textTransform',
  'top',
  'visibility',
  'whiteSpace',
  'width',
  'zIndex',
]);

export function extractSystemStyles(props: Record<string, any> & { theme?: ThemeLike }): {
  style: CssObject;
  rest: Record<string, any>;
} {
  const theme = props.theme;
  const style: CssObject = {};
  const rest: Record<string, any> = {};

  for (const [key, value] of Object.entries(props)) {
    if (key === 'theme' || !systemProps.has(key)) {
      rest[key] = value;
      continue;
    }

    const converted = cssValue(key, value, theme || {});
    if (converted === undefined) continue;

    const destinations = spacingMap[key];
    if (destinations) {
      destinations.forEach(destination => {
        style[destination] = converted;
      });
    } else if (key === 'bgcolor' || key === 'backgroundColor') {
      style.backgroundColor = converted;
    } else {
      style[key] = converted;
    }
  }

  const explicitStyle = rest.style;
  delete rest.style;
  return {
    style: { ...style, ...(explicitStyle || {}) },
    rest,
  };
}

function flattenSx(value: any, theme: ThemeLike): CssObject {
  if (!value) return {};
  if (Array.isArray(value))
    return value.reduce<CssObject>(
      (result, item) => ({ ...result, ...flattenSx(item, theme) }),
      {}
    );
  if (typeof value === 'function') return flattenSx(value(theme), theme);
  if (typeof value !== 'object') return {};

  return Object.entries(value).reduce<CssObject>((result, [key, item]) => {
    if (item === undefined || item === null || item === false) return result;
    if (key.startsWith('&') || key.startsWith('@media') || key.startsWith('@supports')) {
      result[key] = flattenSx(item, theme);
      return result;
    }
    const converted = cssValue(key, item, theme);
    if (converted !== undefined) result[key] = converted;
    return result;
  }, {});
}

export function resolveSx(sx: any, theme?: ThemeLike): CssObject {
  const input = theme || {};
  const merged = {
    ...fallbackTheme,
    ...input,
    palette: { ...fallbackTheme.palette, ...(input.palette || {}) },
  };
  return flattenSx(sx, merged);
}

const styledWithSxCACHE = new Map<any, any>();

export function withSx(Base: React.ComponentType<any> | keyof React.JSX.IntrinsicElements) {
  const baseKey = Base;
  const cached = styledWithSxCACHE.get(baseKey);
  if (cached) return cached;

  const Styled = styled(Base as any, {
    shouldForwardProp: (prop: string) => prop !== 'sx' && prop !== 'theme',
  })((props: any) => {
    return resolveSx(props.sx, props.theme);
  });

  styledWithSxCACHE.set(baseKey, Styled);
  return Styled;
}

import 'dayjs/locale/zh-cn';

import { ThemeProvider as EmotionThemeProvider, useTheme as useEmotionTheme } from '@emotion/react';
import styledBase from '@emotion/styled';
import {
  Alert as AntAlert,
  Avatar as AntAvatar,
  Breadcrumb,
  Button as AntButton,
  Card,
  Checkbox as AntCheckbox,
  ConfigProvider,
  Divider as AntDivider,
  Drawer,
  Empty,
  Input as AntInput,
  Pagination as AntPagination,
  Select as AntSelect,
  Skeleton as AntSkeleton,
  Space,
  Spin,
  Switch as AntSwitch,
  Tabs as AntTabs,
  Tag,
  theme as antdTheme,
  Tooltip as AntTooltip,
  Typography as AntTypography,
} from 'antd';
import zhCN from 'antd/locale/zh_CN';
import React from 'react';

import { extractSystemStyles, resolvePaletteValue, withSx } from './system';

export { ConfigProvider, Empty, Space, Spin, Tag, zhCN };

export type Color = Record<string, string>;
export type ButtonProps = React.ComponentProps<typeof AntButton> & Record<string, any>;
export type TypographyProps = Record<string, any>;
export type InputLabelProps = Record<string, any>;
export type MenuProps = Record<string, any>;
export type SelectChangeEvent<T = string> = { target: { name?: string; value: T } };
export const tooltipClasses = { tooltip: 'antd-tooltip', arrow: 'antd-tooltip-arrow' };
export const MUILocales = {
  enUS: 'en-US',
  deDE: 'de-DE',
  esES: 'es-ES',
  hiIN: 'hi-IN',
  ptPT: 'pt-PT',
};
export const enUS: string = 'en-US';
export const deDE: string = 'de-DE';
export const esES: string = 'es-ES';
export const hiIN: string = 'hi-IN';
export const ptPT: string = 'pt-PT';
export type Theme = Record<string, any>;

const defaultTheme: Theme = {
  palette: {
    mode: 'light',
    primary: { main: '#1677ff', contrastText: '#fff' },
    secondary: { main: '#722ed1', contrastText: '#fff' },
    error: { main: '#ff4d4f', contrastText: '#fff' },
    warning: { main: '#faad14', contrastText: '#fff' },
    info: { main: '#1677ff', contrastText: '#fff' },
    success: { main: '#52c41a', contrastText: '#fff' },
    text: { primary: 'rgba(0,0,0,.88)', secondary: 'rgba(0,0,0,.65)' },
    grey: { 100: '#f5f5f5', 300: '#dcdcdc', 400: '#d9d9d9', 500: '#8c8c8c' },
    greyShadeColor: '#595959',
    lightSilverShade: '#d9d9d9',
    sapphireColor: '#1b5c91',
    background: { paper: '#fff', default: '#f5f5f5' },
    divider: 'rgba(5,5,5,.06)',
    action: { hover: 'rgba(0,0,0,.03)' },
  },
  shape: { borderRadius: 6 },
  spacing: (value: number | string = 1) => (typeof value === 'number' ? value * 8 : value),
  transitions: { create: () => 'all .2s' },
  breakpoints: {
    up: () => '@media (min-width: 600px)',
    down: () => '@media (max-width: 599.95px)',
    values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 },
  },
};

export function createTheme(theme: any = {}, locale?: any) {
  if (locale?.palette) {
    return { ...defaultTheme, ...theme, palette: { ...defaultTheme.palette, ...locale.palette } };
  }
  return { ...defaultTheme, ...theme };
}

export function ThemeProvider({ children, theme }: React.PropsWithChildren<{ theme?: any }>) {
  return <EmotionThemeProvider theme={theme || defaultTheme}>{children}</EmotionThemeProvider>;
}

export function StyledEngineProvider(props: React.PropsWithChildren<Record<string, any>>) {
  return <>{props.children}</>;
}

export function AntdRoot({ children }: React.PropsWithChildren) {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: { colorPrimary: defaultTheme.palette.primary.main },
        algorithm: antdTheme.defaultAlgorithm,
      }}
    >
      {children}
    </ConfigProvider>
  );
}

export function useTheme() {
  return (useEmotionTheme() as Theme) || defaultTheme;
}

export function visuallyHidden() {
  return {
    border: 0,
    clip: 'rect(0 0 0 0)',
    height: 1,
    margin: -1,
    overflow: 'hidden',
    padding: 0,
    position: 'absolute',
    whiteSpace: 'nowrap',
    width: 1,
  } as React.CSSProperties;
}

type AnyProps = Omit<React.HTMLAttributes<HTMLElement>, 'onChange'> & {
  onChange?: (event: any, value?: any) => void;
} & Record<string, any>;

function omitSx(props: AnyProps) {
  const { sx: _sx, component: _component, ...rest } = props;
  return rest as any;
}

const BoxBase = React.forwardRef<HTMLDivElement, AnyProps>(
  ({ component = 'div', ...props }, ref) => {
    const Component = component as any;
    return <Component ref={ref} {...omitSx(props)} />;
  }
);
BoxBase.displayName = 'BoxBase';
const StyledBox = withSx(BoxBase);

export const Box = React.forwardRef<HTMLDivElement, AnyProps>((props, ref) => {
  const theme = useTheme();
  const { sx, ...withoutSx } = props;
  const { style, rest } = extractSystemStyles({ theme, ...withoutSx });
  return <StyledBox ref={ref} sx={[style, sx]} {...rest} />;
});
Box.displayName = 'Box';

const ContainerBase = ({ maxWidth, component = 'main', ...props }: AnyProps) => {
  const Component = component as any;
  return (
    <Component
      style={{ maxWidth: maxWidth === false ? 'none' : 1440, margin: '0 auto', width: '100%' }}
      {...omitSx(props as any)}
    />
  );
};
const StyledContainer = withSx(ContainerBase);

export function Container(props: AnyProps) {
  const theme = useTheme();
  const { sx, ...withoutSx } = props;
  const { style, rest } = extractSystemStyles({ theme, ...withoutSx });
  return <StyledContainer sx={[style, sx]} {...rest} />;
}
export const CssBaseline = () => (
  <style>
    {
      "*{box-sizing:border-box} body{margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,'PingFang SC','Microsoft YaHei',sans-serif}"
    }
  </style>
);

const GridBase = ({
  container = false,
  item: _item,
  spacing = 0,
  direction,
  justifyContent,
  alignItems,
  sx: _sx,
  style,
  ...props
}: AnyProps) => {
  const spacingValue = Number(spacing) * 8;
  return (
    <div
      style={{
        ...(container ? { '--nebraska-grid-gap-half': `${spacingValue / 2}px` } : {}),
        display: container ? 'flex' : undefined,
        flexWrap: container ? 'wrap' : undefined,
        flexDirection: container ? direction || 'row' : undefined,
        justifyContent: container ? justifyContent : undefined,
        alignItems: container ? alignItems : undefined,
        gap: container ? spacingValue : undefined,
        width: container ? '100%' : undefined,
        minWidth: 0,
        ...(style as React.CSSProperties),
      }}
      {...props}
    />
  );
};
const StyledGrid = withSx(GridBase);

function gridSx(size: any, xs: any, sm: any, md: any, lg: any, xl: any) {
  const responsive = size || { xs, sm, md, lg, xl };
  const css: Record<string, any> = {};

  const setBreakpoint = (value: any, query: string) => {
    if (value === undefined || value === null || value === false) return;
    const width = `calc(${(Number(value) / 12) * 100}% - var(--nebraska-grid-gap-half, 0px))`;
    css.flexBasis = width;
    css.maxWidth = width;
    css[`@media (${query})`] = {
      flexBasis: width,
      maxWidth: width,
    };
  };

  if (typeof responsive === 'number' || typeof responsive === 'string') {
    setBreakpoint(responsive, 'min-width: 0px');
  } else if (responsive) {
    setBreakpoint(responsive.xs, 'min-width: 0px');
    setBreakpoint(responsive.sm, 'min-width: 600px');
    setBreakpoint(responsive.md, 'min-width: 900px');
    setBreakpoint(responsive.lg, 'min-width: 1200px');
    setBreakpoint(responsive.xl, 'min-width: 1536px');
  }

  if (xs !== undefined) setBreakpoint(xs, 'min-width: 0px');
  if (sm !== undefined) setBreakpoint(sm, 'min-width: 600px');
  if (md !== undefined) setBreakpoint(md, 'min-width: 900px');
  if (lg !== undefined) setBreakpoint(lg, 'min-width: 1200px');
  if (xl !== undefined) setBreakpoint(xl, 'min-width: 1536px');
  return css;
}

export function Grid(props: AnyProps) {
  const theme = useTheme();
  const { sx, size, xs, sm, md, lg, xl, ...withoutSx } = props;
  const { style, rest } = extractSystemStyles({ theme, ...withoutSx });
  return <StyledGrid sx={[gridSx(size, xs, sm, md, lg, xl), style, sx]} {...rest} />;
}
const TypographyBase = ({
  variant = 'body1',
  component,
  color,
  gutterBottom,
  noWrap,
  underline,
  align,
  sx: _sx,
  style,
  theme,
  ...props
}: AnyProps) => {
  const colorValue = resolvePaletteValue(theme || defaultTheme, color);
  const Component = component as any;
  const tag = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(variant)
    ? variant
    : variant === 'body2' || variant === 'caption'
      ? 'p'
      : undefined;
  const common: Record<string, any> = {
    style: {
      color: colorValue,
      margin: 0,
      fontSize:
        variant === 'caption' || variant === 'overline'
          ? 12
          : variant === 'subtitle1'
            ? 15
            : variant === 'subtitle2'
              ? 13
              : variant === 'body2'
                ? 14
                : undefined,
      fontWeight: variant === 'subtitle2' || variant === 'button' ? 500 : undefined,
      marginBottom: gutterBottom ? '.35em' : undefined,
      whiteSpace: noWrap ? 'nowrap' : undefined,
      overflow: noWrap ? 'hidden' : undefined,
      textOverflow: noWrap ? 'ellipsis' : undefined,
      textAlign: align,
      textDecoration: underline === 'always' ? 'underline' : undefined,
      display: tag || Component ? 'block' : 'inline-block',
      ...(style as React.CSSProperties),
    },
    ...props,
  };
  if (Component) return <Component {...common} />;
  if (tag) return React.createElement(tag, common);
  return <AntTypography.Text {...common} />;
};
const StyledTypography = withSx(TypographyBase);

export function Typography(props: AnyProps) {
  const theme = useTheme();
  const { sx, ...withoutSx } = props;
  const { style, rest } = extractSystemStyles({ theme, ...withoutSx });
  return <StyledTypography sx={[style, sx]} {...rest} />;
}
const StyledPaper = withSx(({ elevation: _elevation, ...props }: AnyProps) => (
  <Card
    variant="borderless"
    style={{ boxShadow: '0 1px 2px rgba(0,0,0,.06)' }}
    {...omitSx(props as any)}
  />
));

export function Paper(props: AnyProps) {
  const theme = useTheme();
  const { sx, ...withoutSx } = props;
  const { style, rest } = extractSystemStyles({ theme, ...withoutSx });
  return <StyledPaper sx={[style, sx]} {...rest} />;
}

const CardContentBase = ({ children, ...props }: AnyProps) => (
  <div {...omitSx(props as any)}>{children}</div>
);
const StyledCardContent = withSx(CardContentBase);
export function CardContent(props: AnyProps) {
  const theme = useTheme();
  const { sx, ...withoutSx } = props;
  const { style, rest } = extractSystemStyles({ theme, ...withoutSx });
  return (
    <StyledCardContent sx={[style, sx]} {...rest}>
      {rest.children}
    </StyledCardContent>
  );
}

const CardHeaderBase = ({ title, action, sx: _sx, style, ...props }: AnyProps) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 16,
      ...(style as React.CSSProperties),
    }}
    {...props}
  >
    {typeof title === 'string' ? <Typography variant="h6">{title}</Typography> : title}
    {action}
  </div>
);
const StyledCardHeader = withSx(CardHeaderBase);
export function CardHeader(props: AnyProps) {
  const theme = useTheme();
  const { sx, ...withoutSx } = props;
  const { style, rest } = extractSystemStyles({ theme, ...withoutSx });
  return <StyledCardHeader sx={[style, sx]} {...rest} />;
}
export function Link({
  component,
  href,
  underline: _underline,
  color: _color,
  sx: _sx,
  children,
  ...props
}: AnyProps) {
  const theme = useTheme();
  const { style, rest } = extractSystemStyles({ theme, ...props });
  const Component = component as any;
  if (Component) {
    return (
      <Component style={style} {...rest}>
        {children}
      </Component>
    );
  }
  if (href) {
    return (
      <a href={href} style={style} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <AntTypography.Link style={style} {...rest}>
      {children}
    </AntTypography.Link>
  );
}

export function Button({
  variant,
  color,
  startIcon,
  endIcon,
  fullWidth: _fullWidth,
  sx: _sx,
  children,
  type,
  ...props
}: AnyProps) {
  const antdType = variant === 'outlined' ? 'default' : variant === 'text' ? 'text' : 'primary';
  const danger = color === 'error' || props.className?.includes('error');
  const htmlType = type === 'submit' || type === 'reset' || type === 'button' ? type : undefined;
  return (
    <AntButton type={antdType} danger={danger} icon={startIcon} htmlType={htmlType} {...props}>
      {children}
      {endIcon}
    </AntButton>
  );
}

export function IconButton({ sx: _sx, color, edge: _edge, ...props }: AnyProps) {
  const antdColors = [
    'blue',
    'cyan',
    'gold',
    'green',
    'lime',
    'magenta',
    'orange',
    'pink',
    'purple',
    'red',
    'yellow',
    'default',
    'primary',
    'volcano',
    'geekblue',
    'danger',
  ] as const;
  return (
    <AntButton
      type="text"
      shape="circle"
      color={antdColors.find(antdColor => antdColor === color) || 'default'}
      {...props}
    />
  );
}

export function Dialog({
  open,
  onClose,
  fullWidth: _fullWidth,
  maxWidth,
  sx: _sx,
  ...props
}: AnyProps) {
  return (
    <Drawer
      open={Boolean(open)}
      onClose={onClose}
      size={maxWidth === 'sm' ? 640 : maxWidth === 'lg' ? 960 : 720}
      destroyOnHidden
      footer={null}
      {...props}
    />
  );
}
const DialogTitleBase = ({ sx: _sx, style, ...props }: AnyProps) => (
  <div
    style={{ fontWeight: 600, fontSize: 18, padding: 16, ...(style as React.CSSProperties) }}
    {...props}
  />
);
const StyledDialogTitle = withSx(DialogTitleBase);
export function DialogTitle(props: AnyProps) {
  const theme = useTheme();
  const { sx, ...withoutSx } = props;
  const { style, rest } = extractSystemStyles({ theme, ...withoutSx });
  return <StyledDialogTitle sx={[style, sx]} {...rest} />;
}

const DialogContentBase = ({ sx: _sx, style, ...props }: AnyProps) => (
  <div style={{ padding: '0 16px', ...(style as React.CSSProperties) }} {...props} />
);
const StyledDialogContent = withSx(DialogContentBase);
export function DialogContent(props: AnyProps) {
  const theme = useTheme();
  const { sx, ...withoutSx } = props;
  const { style, rest } = extractSystemStyles({ theme, ...withoutSx });
  return <StyledDialogContent sx={[style, sx]} {...rest} />;
}

const DialogActionsBase = ({ sx: _sx, style, ...props }: AnyProps) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 8,
      padding: 16,
      ...(style as React.CSSProperties),
    }}
    {...props}
  />
);
const StyledDialogActions = withSx(DialogActionsBase);
export function DialogActions(props: AnyProps) {
  const theme = useTheme();
  const { sx, ...withoutSx } = props;
  const { style, rest } = extractSystemStyles({ theme, ...withoutSx });
  return <StyledDialogActions sx={[style, sx]} {...rest} />;
}

const DialogContentTextBase = ({ sx: _sx, style, color, ...props }: AnyProps) => (
  <Typography variant="body2" color={color} style={style} {...props} />
);
const StyledDialogContentText = withSx(DialogContentTextBase);
export function DialogContentText(props: AnyProps) {
  const theme = useTheme();
  const { sx, ...withoutSx } = props;
  const { style, rest } = extractSystemStyles({ theme, ...withoutSx });
  return <StyledDialogContentText sx={[style, sx]} {...rest} />;
}
export function TextField({
  label,
  error,
  helperText,
  select,
  multiline,
  rows,
  fullWidth,
  margin: _margin,
  variant: _variant,
  InputProps,
  inputProps,
  SelectProps,
  InputLabelProps: _InputLabelProps,
  slotProps: _slotProps,
  inputRef: _inputRef,
  displayEmpty: _displayEmpty,
  renderValue: _renderValue,
  shrink: _shrink,
  sx: _sx,
  onChange,
  children,
  ...props
}: AnyProps) {
  const fallbackId = React.useId();
  const inputId = props.id || fallbackId;
  if (select) {
    return (
      <AntSelect
        id={inputId}
        style={{ width: fullWidth ? '100%' : undefined, minWidth: 160 }}
        status={error ? 'error' : undefined}
        placeholder={typeof label === 'string' ? label : undefined}
        options={optionsFromChildren(children)}
        onChange={(value: any) => (onChange as any)?.({ target: { name: props.name, value } })}
        {...SelectProps}
        {...omitSx(props as any)}
      />
    );
  }
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        width: fullWidth ? '100%' : undefined,
      }}
    >
      {label && (
        <label htmlFor={inputId} style={{ color: 'rgba(0,0,0,.65)' }}>
          {label}
        </label>
      )}
      {multiline ? (
        <AntInput.TextArea
          id={inputId}
          rows={rows || 3}
          status={error ? 'error' : undefined}
          style={InputProps?.style}
          {...InputProps}
          {...inputProps}
          onChange={(event: any) => onChange?.(event)}
          {...omitSx(props as any)}
        />
      ) : (
        <AntInput
          id={inputId}
          status={error ? 'error' : undefined}
          style={InputProps?.style}
          {...InputProps}
          {...inputProps}
          onChange={(event: any) => onChange?.(event)}
          {...omitSx(props as any)}
        />
      )}
      {helperText && (
        <small style={{ color: error ? '#ff4d4f' : 'rgba(0,0,0,.45)' }}>{helperText}</small>
      )}
    </div>
  );
}

export const Input = React.forwardRef<HTMLInputElement, AnyProps>((props, ref) => (
  <AntInput ref={ref} {...omitSx(props as any)} />
));
Input.displayName = 'Input';
export const InputLabel = ({ required: _required, error, sx: _sx, ...props }: AnyProps) => (
  <label style={{ color: error ? '#ff4d4f' : 'rgba(0,0,0,.65)' }} {...omitSx(props as any)} />
);
export const FormControl = ({ error: _error, fullWidth, sx: _sx, ...props }: AnyProps) => (
  <div style={{ width: fullWidth ? '100%' : undefined }} {...omitSx(props as any)} />
);
export const FormHelperText = ({ error, sx: _sx, ...props }: AnyProps) => (
  <small style={{ color: error ? '#ff4d4f' : 'rgba(0,0,0,.45)' }} {...omitSx(props as any)} />
);

export function Select<T = any>({ value, onChange, children, sx: _sx, ...props }: AnyProps) {
  const typedValue = value as T;
  return (
    <AntSelect
      value={typedValue}
      options={optionsFromChildren(children)}
      style={{ minWidth: 160, ...props.style }}
      onChange={(newValue: any) =>
        (onChange as any)?.({ target: { name: props.name, value: newValue } })
      }
      {...omitSx(props as any)}
    />
  );
}
function optionsFromChildren(children: React.ReactNode) {
  return React.Children.toArray(children)
    .filter(React.isValidElement)
    .map((child: any) => ({
      value: child.props.value,
      label: child.props.children,
      disabled: Boolean(child.props.disabled),
    }));
}

export const MenuItem = ({ value: _value, children, sx: _sx, ...props }: AnyProps) => (
  <button
    type="button"
    role="menuitem"
    style={{
      display: 'block',
      width: '100%',
      padding: '6px 12px',
      border: 0,
      background: 'transparent',
      textAlign: 'left',
      borderRadius: 4,
      cursor: 'pointer',
    }}
    {...props}
  >
    {children}
  </button>
);

export function Menu({
  open,
  anchorEl,
  onClose,
  anchorOrigin,
  transformOrigin,
  keepMounted: _keepMounted,
  sx: _sx,
  children,
  ...props
}: AnyProps) {
  React.useEffect(() => {
    if (!open || !onClose) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose({} as any, 'escapeKeyDown');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open || !anchorEl) {
    if (!_keepMounted) return null;
    return (
      <div role="menu" style={{ display: 'none' }} {...props}>
        {children}
      </div>
    );
  }
  const rect = anchorEl.getBoundingClientRect?.() || { top: 0, left: 0, right: 0, height: 0 };
  const alignRight =
    anchorOrigin?.horizontal === 'right' || transformOrigin?.horizontal === 'right';
  return (
    <>
      <div
        role="presentation"
        style={{
          position: 'fixed',
          zIndex: 1299,
          inset: 0,
          background: 'transparent',
        }}
        onMouseDown={() => onClose?.({} as any, 'backdropClick')}
      />
      <div
        role="menu"
        style={{
          position: 'fixed',
          zIndex: 1300,
          top: rect.top + rect.height + 4,
          left: alignRight ? 'auto' : rect.left,
          right: alignRight ? window.innerWidth - rect.right : 'auto',
          background: '#fff',
          border: '1px solid #f0f0f0',
          borderRadius: 6,
          boxShadow: '0 6px 16px rgba(0,0,0,.08)',
          padding: 4,
          minWidth: 160,
          maxHeight: '70vh',
          overflow: 'auto',
        }}
        {...props}
      >
        {children}
      </div>
    </>
  );
}
export const Popover = ({
  open,
  anchorEl,
  onClose: _onClose,
  children,
  sx: _sx,
  ...props
}: AnyProps) => {
  if (!open || !anchorEl) return null;
  const rect = anchorEl.getBoundingClientRect?.() || { top: 0, left: 0, height: 0, width: 0 };
  return (
    <div
      style={{
        position: 'fixed',
        zIndex: 1000,
        top: rect.top + rect.height + 4,
        left: rect.left,
        background: '#fff',
        border: '1px solid #f0f0f0',
        borderRadius: 6,
        padding: 12,
      }}
      {...props}
    >
      {children}
    </div>
  );
};
export function Tooltip({
  title,
  placement,
  arrow: _arrow,
  anchorOrigin: _anchorOrigin,
  transformOrigin: _transformOrigin,
  children,
  sx: _sx,
  ...props
}: AnyProps) {
  return (
    <AntTooltip title={title} placement={placement as any} {...omitSx(props as any)}>
      {children}
    </AntTooltip>
  );
}

export const Chip = ({ label, color, onDelete, size: _size, sx: _sx, ...props }: AnyProps) => {
  const colors: Record<string, string> = {
    primary: 'blue',
    success: 'green',
    error: 'red',
    warning: 'orange',
    default: 'default',
  };
  return (
    <Tag
      color={colors[color || 'default']}
      closable={Boolean(onDelete)}
      onClose={onDelete}
      {...omitSx(props as any)}
    >
      {label || props.children}
    </Tag>
  );
};

export const Divider = ({ light: _light, sx: _sx, ...props }: AnyProps) => (
  <AntDivider {...omitSx(props as any)} />
);
export const Avatar = ({ sx: _sx, ...props }: AnyProps) => <AntAvatar {...omitSx(props as any)} />;
export const Alert = ({ severity = 'info', sx: _sx, ...props }: AnyProps) => (
  <AntAlert
    type={
      severity === 'error'
        ? 'error'
        : severity === 'success'
          ? 'success'
          : severity === 'warning'
            ? 'warning'
            : 'info'
    }
    {...omitSx(props as any)}
  />
);
export const Skeleton = ({ variant: _variant, width, height, sx: _sx, ...props }: AnyProps) => (
  <AntSkeleton.Input style={{ width, height }} active {...omitSx(props as any)} />
);
export const CircularProgress = ({ size, sx: _sx, ...props }: AnyProps) => (
  <Spin size={size && Number(size) > 28 ? 'large' : 'medium'} {...omitSx(props as any)} />
);

export function Tabs({
  value,
  onChange,
  children,
  indicatorColor: _indicatorColor,
  textColor: _textColor,
  scrollButtons: _scrollButtons,
  sx: _sx,
  ...props
}: AnyProps) {
  const items = React.Children.map(children, (child, index) => {
    if (!React.isValidElement(child)) return undefined;
    const childProps = child.props as any;
    return {
      key: String(childProps.value ?? childProps.label ?? index),
      label: childProps.label ?? childProps.icon,
      children: childProps.children,
    };
  });
  return (
    <AntTabs
      activeKey={
        value === false || value === undefined || value === null ? undefined : String(value)
      }
      items={items}
      onChange={(key: any) => (onChange as any)?.({} as any, key)}
      {...omitSx(props as any)}
    />
  );
}
export const Tab = (_props: Record<string, any>) => null;

export const AppBar = ({ position: _position, color: _color, sx: _sx, ...props }: AnyProps) => (
  <header
    style={{
      background: '#fff',
      borderBottom: '1px solid rgba(5,5,5,.06)',
      padding: '0 24px',
      height: 64,
      display: 'flex',
      alignItems: 'center',
    }}
    {...omitSx(props as any)}
  />
);
export const Toolbar = ({ disableGutters: _disableGutters, sx: _sx, ...props }: AnyProps) => (
  <div
    style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}
    {...omitSx(props as any)}
  />
);

export function Breadcrumbs({ separator, sx: _sx, ...props }: AnyProps) {
  const items = React.Children.toArray(props.children)
    .filter(Boolean)
    .map((child, index) => ({ title: child, key: String(index) }));
  return <Breadcrumb items={items} separator={separator} />;
}

export const List = ({
  dense: _dense,
  disablePadding: _disablePadding,
  subheader: _subheader,
  sx: _sx,
  ...props
}: AnyProps) => <div role="list" {...omitSx(props as any)} />;
export const ListItem = ({
  button: _button,
  selected,
  dense: _dense,
  disableGutters: _disableGutters,
  disableTypography: _disableTypography,
  sx: _sx,
  ...props
}: AnyProps) => (
  <div
    role="listitem"
    style={{ padding: 12, borderRadius: 6, background: selected ? '#e6f4ff' : undefined }}
    {...omitSx(props as any)}
  />
);
export const ListItemButton = ({ selected, sx: _sx, ...props }: AnyProps) => (
  <div
    role="button"
    tabIndex={0}
    style={{ padding: 12, borderRadius: 6, background: selected ? '#e6f4ff' : undefined }}
    {...omitSx(props as any)}
  />
);
export const ListItemText = ({
  primary,
  secondary,
  disableTypography: _disableTypography,
  sx: _sx,
  ...props
}: AnyProps) => (
  <div style={{ flex: 1, minWidth: 0 }} {...omitSx(props as any)}>
    <div style={{ fontWeight: 500 }}>{primary || props.children}</div>
    {secondary && <div style={{ color: 'rgba(0,0,0,.65)', fontSize: 13 }}>{secondary}</div>}
  </div>
);
export const ListItemIcon = ({ sx: _sx, ...props }: AnyProps) => (
  <span style={{ marginRight: 8, display: 'inline-flex' }} {...omitSx(props as any)} />
);
export const ListItemSecondaryAction = ({ sx: _sx, ...props }: AnyProps) => (
  <span style={{ marginLeft: 'auto', display: 'inline-flex' }} {...omitSx(props as any)} />
);
export const ListSubheader = ({ sx: _sx, ...props }: AnyProps) => (
  <div
    style={{ fontWeight: 600, padding: 12, color: 'rgba(0,0,0,.65)' }}
    {...omitSx(props as any)}
  />
);

export function Collapse({ in: open, children, sx: _sx, ...props }: AnyProps) {
  return (
    <div style={{ display: open ? 'block' : 'none' }} {...omitSx(props as any)}>
      {children}
    </div>
  );
}

export const Table = ({ stickyHeader: _stickyHeader, sx: _sx, ...props }: AnyProps) => (
  <table
    style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}
    {...omitSx(props as any)}
  />
);
export const TableBody = ({ sx: _sx, ...props }: AnyProps) => <tbody {...omitSx(props as any)} />;
export const TableHead = ({ sx: _sx, ...props }: AnyProps) => (
  <thead style={{ background: '#fafafa' }} {...omitSx(props as any)} />
);
export const TableRow = ({ hover: _hover, selected, onClick, sx: _sx, ...props }: AnyProps) => (
  <tr
    style={{
      borderBottom: '1px solid #f0f0f0',
      background: selected ? '#e6f4ff' : undefined,
      cursor: onClick ? 'pointer' : undefined,
    }}
    onClick={onClick}
    {...omitSx(props as any)}
  />
);
export const TableCell = ({
  align = 'left',
  component,
  scope,
  sortDirection: _sortDirection,
  sx: _sx,
  ...props
}: AnyProps) => {
  const Component = component || (scope === 'col' ? 'th' : 'td');
  return <Component style={{ padding: '12px 16px', textAlign: align }} {...omitSx(props as any)} />;
};

export function TablePagination({
  count = 0,
  page = 0,
  rowsPerPage = 10,
  onPageChange,
  onRowsPerPageChange,
  labelRowsPerPage,
  sx: _sx,
  ...props
}: {
  count?: number;
  page?: number;
  rowsPerPage?: number;
  onPageChange?: (event: any, page: number) => void;
  onRowsPerPageChange?: (event: any, rows: number) => void;
  labelRowsPerPage?: React.ReactNode;
  sx?: any;
  [key: string]: any;
}) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: 16,
        padding: 16,
      }}
    >
      {labelRowsPerPage}
      <AntPagination
        total={count}
        current={page + 1}
        pageSize={rowsPerPage}
        showSizeChanger={Boolean(onRowsPerPageChange)}
        pageSizeOptions={[10, 25, 50, 100]}
        showTotal={total => `共 ${total} 条`}
        onChange={(current, size) => {
          if (size !== rowsPerPage) (onRowsPerPageChange as any)?.({} as any, size);
          if (current !== page + 1) (onPageChange as any)?.({} as any, current - 1);
        }}
        {...omitSx(props as any)}
      />
    </div>
  );
}

export const Switch = ({ checked, onChange, sx: _sx, ...props }: AnyProps) => (
  <AntSwitch checked={checked} onChange={onChange} {...omitSx(props as any)} />
);
export const Checkbox = ({ checked, onChange, sx: _sx, ...props }: AnyProps) => (
  <AntCheckbox
    checked={checked}
    onChange={(event: any) => (onChange as any)?.(event, event.target.checked)}
    {...omitSx(props as any)}
  />
);
export const InputAdornment = ({ children, ...props }: AnyProps) => (
  <span style={{ color: 'rgba(0,0,0,.45)' }} {...omitSx(props as any)}>
    {children}
  </span>
);

export const FormLabel = ({ label, sx: _sx, ...props }: AnyProps) => (
  <label style={{ color: 'rgba(0,0,0,.65)' }} {...omitSx(props as any)}>
    {label || props.children}
  </label>
);

type ColorScale = Record<string, string>;

function scale(hex: string) {
  return {
    100: hex,
    300: hex,
    500: hex,
    700: hex,
    800: hex,
    900: hex,
  } as ColorScale;
}

export const green = scale('#52c41a');
export const amber = scale('#faad14');
export const red = scale('#ff4d4f');
export const orange = scale('#fa8c16');
export const lime = scale('#a0d911');
export const deepOrange = scale('#fa541c');

export const colors = {
  amber,
  green,
  red,
  orange,
  lime,
  deepOrange,
};

export function styled(component: any) {
  return (styles: any) =>
    styledBase(component as any)((props: { theme: any }) =>
      typeof styles === 'function' ? styles(props) : styles
    );
}

export const FormControlLabel = ({
  control,
  label,
  checked: _checked,
  onChange: _onChange,
  sx: _sx,
  ...props
}: AnyProps) => (
  <label style={{ display: 'flex', alignItems: 'center', gap: 8 }} {...omitSx(props as any)}>
    {control}
    {label || props.children}
  </label>
);

export const Radio = ({ checked, onChange, sx: _sx, ...props }: AnyProps) => (
  <AntCheckbox
    checked={checked}
    onChange={(event: any) => (onChange as any)?.(event, event.target.checked)}
    {...omitSx(props as any)}
  />
);
export const RadioGroup = ({ value, onChange, sx: _sx, ...props }: AnyProps) => (
  <div role="radiogroup" value={value} onChange={onChange} {...omitSx(props as any)} />
);
export const TableContainer = ({ sx: _sx, ...props }: AnyProps) => (
  <div style={{ overflowX: 'auto', borderRadius: 6 }} {...omitSx(props as any)} />
);

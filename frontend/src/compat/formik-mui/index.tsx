import { Input as AntInput, Select as AntSelect } from 'antd';
import React from 'react';

type FormikFieldProps = Record<string, any> & {
  field?: {
    name?: string;
    value?: any;
    onChange?: (event: any) => void;
    onBlur?: (event: any) => void;
  };
  form?: Record<string, any>;
  meta?: { error?: string; touched?: boolean };
};

export function TextField({
  field,
  form: _form,
  meta,
  label,
  error,
  helperText,
  fullWidth,
  select,
  children,
  InputLabelProps: _InputLabelProps,
  slotProps: _slotProps,
  inputRef: _inputRef,
  displayEmpty: _displayEmpty,
  renderValue: _renderValue,
  shrink: _shrink,
  ...props
}: FormikFieldProps) {
  const value = field?.value ?? props.value;
  const fallbackId = React.useId();
  const inputId = props.id || fallbackId;
  const showError = Boolean(error || (meta?.touched && meta?.error));
  const message = helperText || meta?.error;

  if (select) {
    return (
      <div style={{ width: fullWidth ? '100%' : undefined }}>
        {label && (
          <label htmlFor={inputId} style={{ display: 'block', marginBottom: 4 }}>
            {label}
          </label>
        )}
        <AntSelect
          id={inputId}
          style={{ width: '100%' }}
          value={value}
          options={React.Children.toArray(children)
            .filter(React.isValidElement)
            .map((child: any) => ({
              value: child.props.value,
              label: child.props.children,
              disabled: Boolean(child.props.disabled),
            }))}
          status={showError ? 'error' : undefined}
          onChange={(newValue: any) =>
            field?.onChange?.({ target: { name: field?.name || props.name, value: newValue } })
          }
        />
        {message && (
          <small style={{ color: showError ? '#ff4d4f' : 'rgba(0,0,0,.45)' }}>{message}</small>
        )}
      </div>
    );
  }

  return (
    <div style={{ width: fullWidth ? '100%' : undefined }}>
      {label && (
        <label htmlFor={inputId} style={{ display: 'block', marginBottom: 4 }}>
          {label}
        </label>
      )}
      <AntInput
        id={inputId}
        name={field?.name || props.name}
        value={value}
        status={showError ? 'error' : undefined}
        onChange={field?.onChange || props.onChange}
        onBlur={field?.onBlur || props.onBlur}
        {...props}
      />
      {message && (
        <small style={{ color: showError ? '#ff4d4f' : 'rgba(0,0,0,.45)' }}>{message}</small>
      )}
    </div>
  );
}

export function Select<T = any>({
  field,
  form: _form,
  meta,
  label,
  children,
  multiple,
  onChange,
  ...props
}: FormikFieldProps) {
  const value = (field?.value ?? props.value) as T;
  const fallbackId = React.useId();
  const inputId = props.id || fallbackId;
  return (
    <div style={{ width: '100%' }}>
      {label && (
        <label htmlFor={inputId} style={{ display: 'block', marginBottom: 4 }}>
          {label}
        </label>
      )}
      <AntSelect
        id={inputId}
        mode={multiple ? 'multiple' : undefined}
        style={{ width: '100%' }}
        value={value}
        options={React.Children.toArray(children)
          .filter(React.isValidElement)
          .map((child: any) => ({
            value: child.props.value,
            label: child.props.children,
            disabled: Boolean(child.props.disabled),
          }))}
        status={meta?.touched && meta?.error ? 'error' : undefined}
        onChange={(newValue: any) => {
          const event = { target: { name: field?.name, value: newValue } };
          (onChange || field?.onChange)?.(event);
        }}
        {...props}
      />
    </div>
  );
}

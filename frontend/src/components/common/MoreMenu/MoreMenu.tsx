import { MoreOutlined } from '@ant-design/icons';
import { Button, Dropdown, Tooltip } from 'antd';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface MoreMenuProps {
  options: {
    label: string;
    action: () => void;
  }[];
  iconButtonProps?: React.ComponentProps<typeof Button>;
  disabledReason?: string;
}

export default function MoreMenu(props: MoreMenuProps) {
  const options = props.options || [];
  const { t } = useTranslation();
  const disabled = Boolean(props.disabledReason || props.iconButtonProps?.disabled);

  const menuButton = (
    <Button
      aria-controls="more-menu"
      aria-haspopup="true"
      aria-label={t('common|open_menu')}
      className="more-menu-trigger"
      data-testid="more-menu-open-button"
      icon={<MoreOutlined />}
      shape="circle"
      type="text"
      disabled={disabled}
      {...props.iconButtonProps}
    />
  );

  if (props.disabledReason) {
    return (
      <Tooltip title={props.disabledReason}>
        <span tabIndex={0}>{menuButton}</span>
      </Tooltip>
    );
  }

  return (
    <Dropdown
      menu={{
        items: options.map(({ label }, index) => ({
          key: String(index),
          label,
          'data-testid': 'more-menu-item',
        })),
        onClick: ({ key }) => options[Number(key)]?.action(),
      }}
      trigger={['click']}
    >
      {menuButton}
    </Dropdown>
  );
}

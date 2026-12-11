import React from 'react';
import { useTranslation } from 'react-i18next';

import { MoreVertIcon } from '../../../compat/antd-icons';
import IconButton from '../../../compat/antd-mui/IconButton';
import Menu from '../../../compat/antd-mui/Menu';
import MenuItem from '../../../compat/antd-mui/MenuItem';
import Tooltip from '../../../compat/antd-mui/Tooltip';

let menuCount = 0;

interface MoreMenuProps {
  options: {
    label: string;
    action: () => void;
  }[];
  iconButtonProps?: React.ComponentProps<typeof IconButton>;
  disabledReason?: string;
}

export default function MoreMenu(props: MoreMenuProps) {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const options = props.options || [];
  const { t } = useTranslation();
  const [menuId] = React.useState(() => {
    menuCount++;
    return `simple-menu-${menuCount}`;
  });

  function handleClick(event: any) {
    setAnchorEl(event.currentTarget);
  }

  function handleClose() {
    setAnchorEl(null);
  }

  const button = (
    <IconButton
      edge="end"
      aria-controls={menuId}
      aria-haspopup="true"
      aria-label={t('common|open_menu')}
      onClick={handleClick}
      data-testid="more-menu-open-button"
      {...props.iconButtonProps}
      disabled={Boolean(props.disabledReason || props.iconButtonProps?.disabled)}
      size="large"
    >
      <MoreVertIcon />
    </IconButton>
  );

  return (
    <div>
      {props.disabledReason ? (
        // A disabled button fires no events, so the tooltip listens on a wrapper.
        <Tooltip title={props.disabledReason}>
          <span tabIndex={0}>{button}</span>
        </Tooltip>
      ) : (
        button
      )}
      <Menu
        id={menuId}
        anchorEl={anchorEl}
        keepMounted
        open={Boolean(anchorEl)}
        onClose={handleClose}
      >
        {options.map(({ label, action }, i) => (
          <MenuItem
            key={i}
            onClick={() => {
              handleClose();
              action();
            }}
            data-testid="more-menu-item"
          >
            {label}
          </MenuItem>
        ))}
      </Menu>
    </div>
  );
}

import {
  AppstoreOutlined as AppstoreBaseIcon,
  CheckCircleOutlined as CheckCircleBaseIcon,
  ClockCircleOutlined as ClockBaseIcon,
  CloseOutlined as CloseBaseIcon,
  DeleteOutlined as DeleteBaseIcon,
  EditOutlined as EditBaseIcon,
  LockOutlined as LockBaseIcon,
  MoreOutlined as MoreBaseIcon,
  PlusOutlined as PlusBaseIcon,
  QuestionCircleOutlined as QuestionBaseIcon,
  RightOutlined as RightBaseIcon,
  UserOutlined as UserBaseIcon,
} from '@ant-design/icons';
import React from 'react';

type IconProps = React.ComponentProps<any> & { sx?: any; fontSize?: string; titleAccess?: string };

function withIcon(Icon: React.ComponentType<any>) {
  const Component = ({ sx, fontSize, titleAccess, style, ...props }: IconProps) => (
    <Icon
      style={{ fontSize: fontSize ? Number(fontSize) || fontSize : undefined, ...sx, ...style }}
      aria-label={titleAccess}
      {...props}
    />
  );
  Component.displayName = 'AntdIcon';
  return Component;
}

export const CheckIcon = withIcon(CheckCircleBaseIcon);
export const CloseIcon = withIcon(CloseBaseIcon);
export const EditIcon = withIcon(EditBaseIcon);
export const LockOutlinedIcon = withIcon(LockBaseIcon);
export const ScheduleIcon = withIcon(ClockBaseIcon);
export const HelpOutlineIcon = withIcon(QuestionBaseIcon);
export const NavigateNextIcon = withIcon(RightBaseIcon);
export const MoreVertIcon = withIcon(MoreBaseIcon);
export const AddIcon = withIcon(PlusBaseIcon);
export const LayersOutlinedIcon = withIcon(AppstoreBaseIcon);
export const AccountCircle = withIcon(UserBaseIcon);
export const CreateOutlined = withIcon(EditBaseIcon);
export const LogoutOutlined = withIcon(UserBaseIcon);
export const DeleteIcon = withIcon(DeleteBaseIcon);

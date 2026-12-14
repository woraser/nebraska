import { Button } from 'antd';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { AddIcon } from '../../../compat/antd-icons';
import { IconButton, Tooltip } from '../../../compat/antd-mui';
import ApplicationEdit from '../../Applications/ApplicationEdit';
import ChannelEdit from '../../Channels/ChannelEdit';
import GroupEditDialog from '../../Groups/GroupEditDialog/GroupEditDialog';
import PackageEditDialog, {
  EditDialogProps as PackageEditDialogProps,
} from '../../Packages/EditDialog';

interface ModalButtonProps {
  modalToOpen: string;
  data: { [key: string]: any };
  disabledReason?: string;
  /** Optional text label; defaults to the compact add icon. */
  label?: string;
}

function ModalButton(props: ModalButtonProps) {
  const [showModal, setShowModal] = React.useState(false);
  const { t } = useTranslation();

  function close() {
    setShowModal(false);
  }

  function open() {
    setShowModal(true);
  }

  const options = {
    create: true,
    show: showModal,
    data: props.data,
    onHide: close,
  };

  let modal = null;
  switch (props.modalToOpen) {
    case 'AddApplicationModal':
      modal = <ApplicationEdit {...options} />;
      break;
    case 'AddGroupModal':
      modal = <GroupEditDialog {...options} />;
      break;
    case 'AddChannelModal':
      modal = <ChannelEdit {...options} data={props.data as any} />;
      break;
    case 'AddPackageModal':
      modal = <PackageEditDialog {...(options as PackageEditDialogProps)} />;
      break;
  }

  // @todo: verify whether aria-label should be more specific (in which
  // case it should be set from the caller).
  const button = props.label ? (
    <Button
      type="primary"
      aria-label={props.label}
      onClick={open}
      data-testid="modal-button"
      disabled={Boolean(props.disabledReason)}
    >
      {props.label}
    </Button>
  ) : (
    <IconButton
      size="small"
      aria-label={t('frequent|add_lower')}
      onClick={open}
      data-testid="modal-button"
      disabled={Boolean(props.disabledReason)}
    >
      <AddIcon
        fontSize="large"
        sx={{
          color: (theme: any) =>
            props.disabledReason ? theme.palette.action.disabled : theme.palette.titleColor,
        }}
      />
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
      {modal}
    </div>
  );
}

export default ModalButton;

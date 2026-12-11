import { useTranslation } from 'react-i18next';

import { CheckIcon } from '../../compat/antd-icons';
import { CloseIcon } from '../../compat/antd-icons';
import { Box } from '../../compat/antd-mui';

export default function UpdatesStatus(props: { enabled: boolean; pausedHere?: boolean }) {
  const { t } = useTranslation();

  if (props.enabled) {
    return (
      <>
        <Box>{t('frequent|enabled')}</Box>
        <Box>
          <CheckIcon sx={{ color: (theme: any) => theme.palette.success.main }} fontSize="small" />
        </Box>
      </>
    );
  }

  return (
    <>
      <Box>{props.pausedHere ? t('groups|paused_here') : t('frequent|disabled')}</Box>
      <Box>
        <CloseIcon color="error" />
      </Box>
    </>
  );
}

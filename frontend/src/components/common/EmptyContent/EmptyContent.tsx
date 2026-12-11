import React from 'react';

import Box from '../../../compat/antd-mui/Box';
import Typography from '../../../compat/antd-mui/Typography';

export default function Empty(props: { children: React.ReactNode }) {
  return (
    <Box padding={2}>
      <Typography color="textSecondary" align="center" data-testid="empty">
        {props.children}
      </Typography>
    </Box>
  );
}

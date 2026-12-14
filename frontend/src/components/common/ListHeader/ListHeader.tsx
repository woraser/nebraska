import React from 'react';

import { Box } from '../../../compat/antd-mui';
import Grid from '../../../compat/antd-mui/Grid';
import { styled } from '../../../compat/antd-mui/styles';
import Typography from '../../../compat/antd-mui/Typography';

const PREFIX = 'ListHeader';

const classes = {
  sectionHeader: `${PREFIX}-sectionHeader`,
};

const StyledGrid = styled(Grid)({
  [`&.${classes.sectionHeader}`]: {
    padding: '1em',
  },
});

export default function ListHeader(props: { title: string; actions?: React.ReactElement[] }) {
  const actions = props.actions || [];
  return (
    <StyledGrid
      container
      alignItems="flex-start"
      justifyContent="space-between"
      className={classes.sectionHeader}
    >
      {props.title && (
        <Grid>
          <Box p={0.5}>
            <Typography variant="h1" style={{ fontSize: 20, fontWeight: 600 }}>
              {props.title}
            </Typography>
          </Box>
        </Grid>
      )}
      {actions && actions.map((action, i: number) => <Grid key={i}>{action}</Grid>)}
    </StyledGrid>
  );
}

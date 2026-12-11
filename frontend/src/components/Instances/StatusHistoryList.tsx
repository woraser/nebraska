import { useTranslation } from 'react-i18next';

import { InstanceStatusHistory } from '../../api/apiDataTypes';
import { styled } from '../../compat/antd-mui/styles';
import Table from '../../compat/antd-mui/Table';
import TableBody from '../../compat/antd-mui/TableBody';
import TableCell from '../../compat/antd-mui/TableCell';
import TableHead from '../../compat/antd-mui/TableHead';
import TableRow from '../../compat/antd-mui/TableRow';
import StatusHistoryItem from './StatusHistoryItem';

const PREFIX = 'StatusHistoryList';

const classes = {
  root: `${PREFIX}-root`,
};

const StyledTable = styled(Table)({
  [`&.${classes.root}`]: {
    '& .MuiTableCell-root': {
      borderBottom: 'none',
    },
  },
});

function StatusHistoryList(props: { entries: InstanceStatusHistory[] }) {
  const entries = props.entries || [];

  const { t } = useTranslation();

  // @todo: Virtualize the table.
  return (
    <StyledTable className={classes.root}>
      <TableHead>
        <TableRow>
          <TableCell>{t('instances|instances_plural')}</TableCell>
          <TableCell>{t('instances|status')}</TableCell>
          <TableCell>{t('instances|message')}</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {entries.map((entry, i) => (
          <StatusHistoryItem key={'statusHistory_' + i} entry={entry} />
        ))}
      </TableBody>
    </StyledTable>
  );
}

export default StatusHistoryList;

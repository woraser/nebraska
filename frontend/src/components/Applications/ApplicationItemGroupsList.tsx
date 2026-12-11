import { Fragment } from 'react';

import { Group } from '../../api/apiDataTypes';
import { Box, Divider } from '../../compat/antd-mui';
import ApplicationItemGroupItem from './ApplicationItemGroupItem';

export default function ApplicationItemGroupsList(props: {
  groups: Group[] | null;
  appID: string;
  appName: string;
}) {
  return (
    <>
      {props.groups?.map((group, i) => (
        <Fragment key={group.id}>
          {i > 0 && <Divider variant="fullWidth" />}
          <Box mt={1}>
            <ApplicationItemGroupItem group={group} appName={props.appName} key={'group_' + i} />
          </Box>
        </Fragment>
      ))}
    </>
  );
}

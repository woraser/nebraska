import React from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useParams } from 'react-router';
import _ from 'underscore';

import Grid from '../../../compat/antd-mui/Grid';
import { applicationsStore } from '../../../stores/Stores';
import ChannelList from '../../Channels/ChannelList';
import SectionHeader from '../../common/SectionHeader/SectionHeader';
import GroupList from '../../Groups/GroupList';
import PackagesList from '../../Packages/List';

function ApplicationLayout() {
  const { appID } = useParams<{ appID: string }>();
  const [applications, setApplications] = React.useState(
    applicationsStore().getCachedApplications() || []
  );
  const { t } = useTranslation();

  function onChange() {
    setApplications(applicationsStore().getCachedApplications() || []);
  }

  React.useEffect(() => {
    if (appID) {
      applicationsStore().getApplication(appID);
    }
    applicationsStore().addChangeListener(onChange);
    return () => {
      applicationsStore().removeChangeListener(onChange);
    };
  }, [appID]);

  let appName = '';
  const application = _.findWhere(applications, { id: appID });

  if (application) {
    appName = application.name;
  }

  if (!appID) {
    return <Navigate to="/404" replace />;
  }

  if (applications.length > 0 && !application) {
    return <Navigate to="/apps" replace />;
  }

  return (
    <div>
      <SectionHeader
        title={appName}
        breadcrumbs={[
          {
            path: '/apps',
            label: t('layouts|applications'),
          },
        ]}
      />
      <Grid container spacing={1} justifyContent="space-between">
        <Grid
          size={{
            xs: 12,
            sm: 8,
          }}
        >
          <GroupList appID={appID} />
        </Grid>
        <Grid
          size={{
            xs: 12,
            sm: 4,
          }}
        >
          <Grid container direction="column" alignItems="stretch" spacing={2}>
            <Grid size={12}>
              <ChannelList appID={appID} />
            </Grid>
            <Grid size={12}>
              <PackagesList appID={appID} />
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </div>
  );
}

export default ApplicationLayout;

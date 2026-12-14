import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';

import { NavigateNextIcon } from '../../../compat/antd-icons';
import { Box } from '../../../compat/antd-mui';
import Breadcrumbs from '../../../compat/antd-mui/Breadcrumbs';
import Grid from '../../../compat/antd-mui/Grid';
import Link from '../../../compat/antd-mui/Link';
import { styled } from '../../../compat/antd-mui/styles';
import Typography from '../../../compat/antd-mui/Typography';
import PageTitle from '../PageTitle/PageTitle';

const PREFIX = 'SectionHeader';

const classes = {
  breadCrumbsItem: `${PREFIX}-breadCrumbsItem`,
};

const StyledBreadcrumbs = styled(Breadcrumbs)(({ theme }: { theme: any }) => ({
  [`& .${classes.breadCrumbsItem}`]: {
    '& > a': {
      color: theme?.palette?.text?.secondary || 'rgba(0, 0, 0, 0.65)',
    },
  },
}));

interface SectionHeaderProps {
  breadcrumbs: {
    label: string;
    path: string | null;
  }[];
  title: string;
}

export default function SectionHeader(props: SectionHeaderProps) {
  const { t } = useTranslation();
  const { breadcrumbs, title } = props;

  return (
    <>
      <PageTitle title={title} />
      <Grid
        container
        alignItems="center"
        justifyContent="flex-start"
        sx={{
          padding: (theme: any) => theme.spacing(1),
          flexShrink: 1,
          marginTop: (theme: any) => theme.spacing(1),
          marginBottom: (theme: any) => theme.spacing(1),
          display: 'inline-block',
        }}
      >
        <Grid>
          <StyledBreadcrumbs
            aria-label={t('common|breadcrumbs_label').toString()}
            separator={<NavigateNextIcon fontSize="small" />}
          >
            {breadcrumbs &&
              breadcrumbs.map(({ path = null, label }, index) => {
                if (path)
                  return (
                    <Box
                      component="span"
                      className={classes.breadCrumbsItem}
                      key={'breadcrumb_' + index}
                    >
                      <Link to={path} component={RouterLink} underline="hover">
                        {label}
                      </Link>
                    </Box>
                  );
                else
                  return (
                    <Typography key={'breadcrumb_' + index} color="textPrimary">
                      {label}
                    </Typography>
                  );
              })}
          </StyledBreadcrumbs>
        </Grid>
        {title && (
          <Grid size={12}>
            <Typography variant="h1" style={{ fontSize: 20, fontWeight: 600, marginTop: 4 }}>
              {title}
            </Typography>
          </Grid>
        )}
      </Grid>
    </>
  );
}

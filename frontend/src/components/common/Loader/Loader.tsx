import Box from '../../../compat/antd-mui/Box';
import CircularProgress from '../../../compat/antd-mui/CircularProgress';
import { styled } from '../../../compat/antd-mui/styles';
const PREFIX = 'Loader';

const classes = {
  loaderContainer: `${PREFIX}-loaderContainer`,
};

const StyledBox = styled(Box)({
  [`&.${classes.loaderContainer}`]: {
    margin: '30px auto',
    textAlign: 'center',
  },
});

export default function Loader(props: { noContainer?: boolean }) {
  const { noContainer = false, ...other } = props;
  const progress = <CircularProgress aria-label="加载中" {...other} />;

  if (noContainer) return progress;

  return (
    <StyledBox className={classes.loaderContainer} data-testid="loader-container">
      {progress}
    </StyledBox>
  );
}

import { styled } from '../../../compat/antd-mui/styles';
import Tooltip, { tooltipClasses } from '../../../compat/antd-mui/Tooltip';

const LightTooltip = styled(Tooltip)(({ theme }: { theme: any }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: '#fff',
    color: 'rgba(0, 0, 0, 0.87)',
    boxShadow: theme.shadows[1],
    fontSize: '1rem',
    whiteSpace: 'pre-line',
  },
}));

export default LightTooltip;

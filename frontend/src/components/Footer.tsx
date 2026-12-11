import { Box } from '../compat/antd-mui';
import { useSelector } from '../stores/redux/hooks';

function Footer() {
  const { title = '', nebraska_version = '' } = useSelector(state => state.config);

  return (
    <Box mt={1} color="text.secondary">
      {`${title || 'Nebraska 更新管理'} ${nebraska_version}`}
    </Box>
  );
}

export default Footer;

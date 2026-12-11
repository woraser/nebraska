import { useTranslation } from 'react-i18next';

import Input from '../../../compat/antd-mui/Input';
import { styled } from '../../../compat/antd-mui/styles';

const PREFIX = 'ListSearch';

const classes = {
  container: `${PREFIX}-container`,
  input: `${PREFIX}-input`,
};

const Root = styled('div')(({ theme }: { theme: any }) => ({
  [`&.${classes.container}`]: {
    display: 'flex',
    flexWrap: 'wrap',
  },

  [`& .${classes.input}`]: {
    margin: theme.spacing(1),
  },
}));

export default function SearchInput(props: { [key: string]: any }) {
  const { t } = useTranslation();

  return (
    <Root className={classes.container}>
      <Input
        className={classes.input}
        inputProps={{
          'aria-label': t(`frequent|${props.ariaLabel}`),
        }}
        {...props}
      />
    </Root>
  );
}

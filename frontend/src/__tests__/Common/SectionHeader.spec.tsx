import '../../i18n/config.ts';

import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { StyledEngineProvider, ThemeProvider } from '../../compat/antd-mui/styles';
import SectionHeader from '../../components/common/SectionHeader';
import themes from '../../lib/themes';

describe('Section Header', () => {
  const minProps = {
    breadcrumbs: [
      {
        path: '/apps',
        label: 'Applications',
      },
    ],
    title: 'Flatcar',
  };
  it('renders section header correctly', () => {
    const { asFragment } = render(
      <StyledEngineProvider injectFirst>
        <ThemeProvider theme={themes['light']}>
          <BrowserRouter>
            <SectionHeader {...minProps} />
          </BrowserRouter>
        </ThemeProvider>
      </StyledEngineProvider>
    );
    expect(asFragment()).toMatchSnapshot();
  });
});

import { fireEvent, render, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import MoreMenu from '../../components/common/MoreMenu';

describe('More Menu', () => {
  it('should render correct list of menu item', async () => {
    const minProps = {
      options: [
        {
          label: 'item1',
          action: () => {},
        },
        {
          label: 'item2',
          action: () => {},
        },
      ],
    };
    const { getAllByTestId, getByTestId } = render(<MoreMenu options={minProps.options} />);
    fireEvent.click(getByTestId('more-menu-open-button'));
    await waitFor(() => expect(getAllByTestId('more-menu-item')).toHaveLength(2));
  });
});

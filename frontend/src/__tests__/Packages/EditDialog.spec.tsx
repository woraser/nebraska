import { describe, expect, it, vi } from 'vitest';

vi.mock('../../stores/Stores', () => ({
  applicationsStore: vi.fn(),
}));

const { uploadPackage } = vi.hoisted(() => ({
  uploadPackage: vi.fn(),
}));
vi.mock('../../api/API', () => ({
  default: {
    uploadPackage,
  },
}));

import '../../i18n/config.ts';

import { fireEvent, render, screen, within } from '@testing-library/react';

import API from '../../api/API';
import { Channel } from '../../api/apiDataTypes';
import EditDialog from '../../components/Packages/EditDialog';

const channel: Channel = {
  id: 'channel-1',
  name: 'stable',
  color: '',
  created_ts: '',
  application_id: 'app-1',
  package_id: null,
  package: null,
  arch: 1,
};

describe('Packages EditDialog', () => {
  it('fills package details after a manual package upload', async () => {
    vi.mocked(API.uploadPackage).mockResolvedValueOnce({
      filename: 'pkg-1.2.3.gz',
      size: '10',
      hash: 'hash',
      sha256: 'sha256',
      url: 'http://localhost:8000/packages/',
      version: '1.2.3',
    });

    render(
      <EditDialog
        create
        show
        onHide={() => {}}
        data={{ appID: 'app-1', channels: [channel], package: undefined as any }}
      />
    );

    const fileInput = document.getElementById('package-file-upload') as HTMLInputElement;
    expect(fileInput).toBeTruthy();
    fireEvent.change(fileInput, {
      target: { files: [new File([new Blob(['package'])], 'pkg-1.2.3.gz')] },
    });

    expect(await screen.findByDisplayValue('pkg-1.2.3.gz')).toBeTruthy();
    expect(screen.getByDisplayValue('http://localhost:8000/packages/')).toBeTruthy();
    expect(screen.getByDisplayValue('10')).toBeTruthy();
    expect(screen.getByDisplayValue('1.2.3')).toBeTruthy();
    expect(API.uploadPackage).toHaveBeenCalledWith('app-1', expect.any(File), undefined);
  });

  it('should keep the dialog when the channels blacklist is closed with Escape', () => {
    render(
      <EditDialog
        create
        show
        onHide={() => {}}
        data={{ appID: 'app-1', channels: [channel], package: undefined as any }}
      />
    );
    const select = screen
      .getAllByRole('combobox')
      .find(el => el.closest('.MuiFormControl-root')?.textContent?.includes('Channels Blacklist'))!;
    fireEvent.mouseDown(select);
    const option = within(screen.getByRole('listbox')).getByRole('option', { name: 'stable' });
    fireEvent.keyDown(option, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(screen.getByText('Channels Blacklist')).toBeTruthy();
  });
});

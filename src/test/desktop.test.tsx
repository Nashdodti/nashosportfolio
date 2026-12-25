import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Desktop from '@/pages/Desktop';

describe('Desktop', () => {
  it.each(['Resume', 'Experience', 'Projects', 'About Me', 'Contact'])('opens and closes %s from the dock', async (name) => {
    render(<Desktop />);
    fireEvent.click(screen.getByRole('button', { name }));
    const dialog = await screen.findByRole('dialog', { name });
    fireEvent.click(dialog.querySelector('[aria-label="Close"]')!);
    await waitFor(() => expect(screen.queryByRole('dialog', { name })).not.toBeInTheDocument());
  });

  it('opens a window from a desktop icon with the keyboard', async () => {
    render(<Desktop />);
    fireEvent.click(screen.getByRole('button', { name: 'Open Projects' }), { detail: 0 });
    expect(await screen.findByRole('dialog', { name: 'Projects' })).toBeInTheDocument();
  });
});

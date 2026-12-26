import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import Desktop from '@/pages/Desktop';
import { jobs, projects } from '@/data/portfolio';

let phone = false;

beforeEach(() => {
  window.history.replaceState(null, '', '/');
  localStorage.clear();
  document.documentElement.className = '';
  Element.prototype.scrollIntoView ??= () => undefined;
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query) =>
      ({ matches: phone && query.includes('max-width'), media: query, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn() }) as unknown as MediaQueryList,
  );
});

afterEach(() => {
  cleanup();
  phone = false;
});

const gone = (name: string) => waitFor(() => expect(screen.queryByRole('dialog', { name })).not.toBeInTheDocument());

describe('on a Mac', () => {
  it.each(['Resume', 'Experience', 'Projects', 'About Me', 'Contact'])('opens and closes %s from the dock', async (name) => {
    render(<Desktop />);
    fireEvent.click(screen.getByRole('button', { name }));
    await screen.findByRole('dialog', { name });
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    await gone(name);
  });

  it('shows a project picked from the sidebar', async () => {
    render(<Desktop />);
    fireEvent.click(screen.getByRole('button', { name: 'Projects' }));
    fireEvent.click(await screen.findByRole('button', { name: /Executive Dashboards/ }));
    expect(await screen.findByText(projects[2].problem)).toBeInTheDocument();
  });

  it('keeps several windows open and closes the front one with Escape', async () => {
    render(<Desktop />);
    fireEvent.click(screen.getByRole('button', { name: 'Resume' }));
    fireEvent.click(screen.getByRole('button', { name: 'Contact' }));
    await screen.findByRole('dialog', { name: 'Contact' });
    fireEvent.keyDown(window, { key: 'Escape' });
    await gone('Contact');
    expect(screen.getByRole('dialog', { name: 'Resume' })).toBeInTheDocument();
  });

  it('finds work by skill in search', async () => {
    render(<Desktop />);
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    fireEvent.change(await screen.findByRole('combobox'), { target: { value: 'playwright' } });
    expect(screen.getAllByRole('option')).toHaveLength(1);
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' });
    expect(await screen.findByText(jobs[1].achievements[0])).toBeInTheDocument();
  });

  it('answers commands in the terminal', async () => {
    render(<Desktop />);
    fireEvent.click(screen.getByRole('button', { name: 'Contact' }));
    const input = await screen.findByLabelText('Type a command');
    fireEvent.change(input, { target: { value: 'open resume' } });
    fireEvent.submit(input);
    expect(await screen.findByRole('dialog', { name: 'Resume' })).toBeInTheDocument();
  });

  it('switches to dark mode and remembers it', () => {
    render(<Desktop />);
    fireEvent.click(screen.getByRole('button', { name: 'View' }));
    fireEvent.click(screen.getByRole('button', { name: 'Dark Appearance' }));
    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem('nash-os-dark')).toBe('1');
  });
});

describe('on an iPhone', () => {
  beforeEach(() => {
    phone = true;
  });

  it('opens one app at a time, then a project, then goes back', async () => {
    render(<Desktop />);
    fireEvent.click(screen.getByRole('button', { name: 'Open Projects' }));
    fireEvent.click(await screen.findByRole('button', { name: /Marketing Analytics/ }));
    expect(await screen.findByText(projects[3].problem)).toBeInTheDocument();
    expect(window.location.hash).toBe('#projects/marketing');
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Projects' })).getByRole('button', { name: 'Projects' }));
    expect(await screen.findByRole('button', { name: 'Home' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Go to home screen' }));
    await gone('Projects');
  });

  it('opens the page named in a link', async () => {
    window.history.replaceState(null, '', '/#experience/certify');
    render(<Desktop />);
    expect(await screen.findByText(jobs[1].achievements[0])).toBeInTheDocument();
  });
});

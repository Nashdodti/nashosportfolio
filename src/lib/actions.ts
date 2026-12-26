import { toast } from 'sonner';
import { profile } from '@/data/portfolio';

async function copy(text: string, done: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(done);
  } catch {
    toast(text, { description: 'Could not copy, so here it is.' });
  }
}

export const copyEmail = () => copy(profile.email, 'Email copied to clipboard');

export async function shareSite() {
  if (navigator.share) {
    try {
      await navigator.share({ title: `${profile.name}, ${profile.role}`, url: profile.site });
      return;
    } catch (error) {
      // Closing the share sheet is not a failure.
      if ((error as Error).name === 'AbortError') return;
    }
  }
  await copy(profile.site, 'Link copied to clipboard');
}

export const visit = (href: string) => window.open(href, '_blank', 'noopener,noreferrer');

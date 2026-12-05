// @vitest-environment jsdom
// Needs dev dependencies: vitest jsdom @testing-library/react @testing-library/user-event
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RecapExperience from '../components/RecapExperience';

const record = {
  edition: 2026,
  member: { displayName: 'Ada', memberNo: 42 },
  stats: {
    messagesTotal: 412, activeDays: 87, activeMonths: 9, peakMonth: '2026-03', longestStreak: 12,
    mostActiveHour: 23, mostActiveWeekday: 'Tuesday', questionMessages: 25, linksShared: 14,
  },
  monthly: [21, 0, 96, 44, 0, 52, 38, 0, 61, 47, 33, 20],
  identity: { primary: 'explainer', secondary: 'resourceCurator', evidence: { longMessages: 31, linksShared: 14 } },
  sources: { messagesTotal: 'Main group, Jan 1 to Dec 15' },
};

beforeEach(() => {
  window.location.hash = '';
  window.matchMedia = (q) => ({ matches: /reduce/.test(q), addEventListener() {}, removeEventListener() {} });
});
afterEach(cleanup);

// Taps through the story until its last screen, then continues to the next chapter.
async function finishStory() {
  while (!screen.queryByRole('button', { name: 'Continue to the next chapter' })) {
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
  }
  await userEvent.click(screen.getByRole('button', { name: 'Continue to the next chapter' }));
}

describe('recap page', () => {
  it('opens straight on the cover and reports the first chapter view', async () => {
    const onChapterView = vi.fn();
    render(<RecapExperience record={record} onChapterView={onChapterView} />);
    expect(await screen.findByText('Year in')).toBeTruthy();
    expect(onChapterView).toHaveBeenCalledWith(1);
  });

  it('chapter 2 is the story, not the old dashboard', async () => {
    render(<RecapExperience record={record} />);
    await userEvent.click(await screen.findByRole('button', { name: /open your year/i }));
    expect(await screen.findByText('Let’s start with the big one.')).toBeTruthy();
    expect(document.querySelector('[data-py9-story]')).not.toBeNull();
    expect(screen.queryByText('Your year in numbers')).toBeNull(); // the old dashboard heading
  });

  it('walks cover, story, activity, identity and never goes blank at the end', async () => {
    render(<RecapExperience record={record} />);
    await userEvent.click(await screen.findByRole('button', { name: /open your year/i }));
    await finishStory();
    expect(await screen.findByText('Your year in')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Next chapter' }));
    expect(await screen.findByText('You show up as')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Next chapter' }));
    expect(screen.getByText('You show up as')).toBeTruthy(); // stays on the last chapter
  });

  it('still works with thin data', async () => {
    render(<RecapExperience record={{ edition: 2026 }} />);
    await userEvent.click(await screen.findByRole('button', { name: /open your year/i }));
    await finishStory();
    await userEvent.click(await screen.findByRole('button', { name: 'Next chapter' }));
    expect(await screen.findByText('You show up as')).toBeTruthy();
  });

  it('shows a friendly error screen, not a blank page, when the data is broken', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<RecapExperience record={null} />);
    expect(await screen.findByText(/couldn't open your recap/i)).toBeTruthy();
    spy.mockRestore();
  });

  it('sets background and text colour inline so it stays visible without Tailwind colour tokens', async () => {
    const { container } = render(<RecapExperience record={record} />);
    await screen.findByText('Year in');
    expect(container.firstChild.style.background).toBeTruthy();
    expect(container.firstChild.style.color).toBeTruthy();
  });
});

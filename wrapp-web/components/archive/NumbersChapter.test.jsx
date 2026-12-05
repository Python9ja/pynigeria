// @vitest-environment jsdom
// Needs dev dependencies: vitest jsdom @testing-library/react @testing-library/user-event
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NumbersChapter from '../components/chapters/NumbersChapter';

const full = {
  edition: 2026,
  stats: {
    messagesTotal: 412, activeDays: 87, activeMonths: 9, longestStreak: 12, mostActiveHour: 23, mostActiveWeekday: 'Tuesday',
    questionMessages: 25, codeMessages: 9, mediaShared: 40, linksShared: 14, longMessages: 31,
  },
  community: { totals: { texts: 20000 } },
};

beforeEach(() => {
  // Reduced motion: numbers show their final value immediately, so tests do not wait for animations.
  window.matchMedia = (q) => ({ matches: /reduce/.test(q), addEventListener() {}, removeEventListener() {} });
});
afterEach(cleanup);

const next = () => userEvent.click(screen.getByRole('button', { name: 'Next' }));

describe('Chapter 2 story', () => {
  it('opens on the big number with its words', () => {
    render(<NumbersChapter record={full} />);
    expect(screen.getByText('Let’s start with the big one.')).toBeTruthy();
    expect(screen.getByText('412')).toBeTruthy();
    expect(screen.getByText(/messages from you in 2026/)).toBeTruthy();
  });

  it('unravels the stats one beat at a time, in order', async () => {
    render(<NumbersChapter record={full} />);
    expect(screen.getByRole('progressbar').children.length).toBe(6);
    await next();
    expect(screen.getByText('You keep a schedule.')).toBeTruthy();
    expect(screen.getByText('11pm')).toBeTruthy();
    expect(screen.getByText('A proper night owl.')).toBeTruthy();
    expect(screen.getByText('And Tuesday is your day.')).toBeTruthy();
    await next();
    expect(screen.getByText('You didn’t just pop in once.')).toBeTruthy();
    expect(screen.getByText('87')).toBeTruthy();
    expect(screen.getByText(/Longest run: 12 days in a row/)).toBeTruthy();
    expect(screen.getByText('In 9 of 12 months.')).toBeTruthy();
    await next();
    const items = screen.getAllByRole('listitem').map((li) => li.textContent);
    expect(items[0]).toContain('Media shared');      // 40 is the biggest
    expect(items[1]).toContain('Messages of 40+ words'); // then 31
    expect(screen.getByText(/you shared media/)).toBeTruthy();
    await next();
    expect(screen.getByText('Now zoom out.')).toBeTruthy();
    expect(screen.getByText('2.1%')).toBeTruthy();
    await next();
    expect(screen.getByText('Now let’s see when it all happened.')).toBeTruthy();
  });

  it('only calls someone a night owl or early bird when the hour fits', async () => {
    const at = (h) => ({ edition: 2026, stats: { messagesTotal: 5, mostActiveHour: h } });
    const { unmount } = render(<NumbersChapter record={at(21)} />);
    await next();
    expect(screen.getByText('9pm')).toBeTruthy();
    expect(screen.queryByText(/night owl|early bird/)).toBeNull();
    unmount();
    render(<NumbersChapter record={at(6)} />);
    await next();
    expect(screen.getByText('An early bird, honestly.')).toBeTruthy();
  });

  it('skips beats whose data is missing, so thin data still makes a short story', async () => {
    render(<NumbersChapter record={{ edition: 2026, stats: { messagesTotal: 5 } }} />);
    expect(screen.getByRole('progressbar').children.length).toBe(2); // big number + hand-over
    await next();
    expect(screen.getByText('Now let’s see when it all happened.')).toBeTruthy();
  });

  it('does not crash with no record at all', () => {
    render(<NumbersChapter record={null} />);
    expect(screen.getByText(/how you showed up in this year/)).toBeTruthy();
  });

  it('hands over to the chapter navigation at both ends', async () => {
    const onNext = vi.fn(); const onPrev = vi.fn();
    render(<NumbersChapter record={{ edition: 2026, stats: { messagesTotal: 5 } }} onNext={onNext} onPrev={onPrev} />);
    await userEvent.click(screen.getByTestId('tap-prev'));
    expect(onPrev).toHaveBeenCalledTimes(1);
    await next();
    await userEvent.click(screen.getByRole('button', { name: 'Continue to the next chapter' }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('forwards an arrow key to the ChapterShell when no handlers are given', async () => {
    const shell = vi.fn();
    window.addEventListener('keydown', shell);
    render(<NumbersChapter record={{ edition: 2026, stats: { messagesTotal: 5 } }} />);
    await next();
    await userEvent.click(screen.getByTestId('tap-next'));
    expect(shell).toHaveBeenCalledTimes(1);
    expect(shell.mock.calls[0][0].key).toBe('ArrowRight');
    window.removeEventListener('keydown', shell);
  });

  it('arrow keys move one beat, not a whole chapter', async () => {
    const shell = vi.fn();
    window.addEventListener('keydown', shell);
    render(<NumbersChapter record={full} />);
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByText('You keep a schedule.')).toBeTruthy();
    expect(shell).not.toHaveBeenCalled(); // the shell never saw this key press
    window.removeEventListener('keydown', shell);
  });

  it('swipes between beats without the ChapterShell also reacting', () => {
    const outer = vi.fn();
    render(<div onTouchEnd={outer}><NumbersChapter record={full} /></div>);
    const stage = screen.getByRole('region');
    fireEvent.touchStart(stage, { touches: [{ clientX: 300, clientY: 400 }] });
    fireEvent.touchEnd(stage, { changedTouches: [{ clientX: 100, clientY: 410 }] });
    expect(screen.getByText('You keep a schedule.')).toBeTruthy();
    expect(outer).not.toHaveBeenCalled();
  });
});

describe('small screens', () => {
  const sizes = { clientHeight: 300, offsetHeight: 600, clientWidth: 300, scrollWidth: 300 };
  const saved = {};
  beforeEach(() => {
    for (const [k, v] of Object.entries(sizes)) {
      saved[k] = Object.getOwnPropertyDescriptor(HTMLElement.prototype, k) ?? Object.getOwnPropertyDescriptor(Element.prototype, k);
      Object.defineProperty(HTMLElement.prototype, k, { configurable: true, get: () => v });
    }
  });
  afterEach(() => {
    for (const k of Object.keys(sizes)) {
      if (saved[k]) Object.defineProperty(HTMLElement.prototype, k, saved[k]); else delete HTMLElement.prototype[k];
    }
  });

  it('shrinks a beat that is taller than the screen instead of clipping or scrolling it', () => {
    render(<NumbersChapter record={full} />);
    const inner = screen.getByText('Let’s start with the big one.').parentElement;
    expect(inner.style.transform).toBe('scale(0.5)'); // wanted 0.5 exactly (300 / 600)
  });

  it('never shrinks below 50 percent', () => {
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get: () => 2000 });
    render(<NumbersChapter record={full} />);
    const inner = screen.getByText('Let’s start with the big one.').parentElement;
    expect(inner.style.transform).toBe('scale(0.5)');
  });
});

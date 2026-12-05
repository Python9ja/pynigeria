// app/page.jsx — public landing page for the Code Archive.
import Link from 'next/link';
import ArchiveFrame from '../components/archive/ArchiveFrame';
import TerminalPrompt from '../components/archive/TerminalPrompt';

export default function HomePage() {
  return (
    <ArchiveFrame>
      <header className="pt-16 pb-8 text-center">
        <TerminalPrompt>
          <span className="text-[#F3F0E8]">python9ja-code-archive --edition 2026</span>
        </TerminalPrompt>
        <h1 className="mt-8 text-5xl md:text-7xl font-heading font-bold tracking-tight">
          Python9ja
          <br />
          <span className="text-[#F47721]">Code Archive</span>
        </h1>
        <p className="mt-4 text-[#9DBB70] font-mono text-sm md:text-base max-w-xl mx-auto">
          One recap per member. Private. Explained. Built from chat activity, never from guesses.
        </p>
      </header>

      <main className="py-12 space-y-10">
        <section className="text-center">
          <p className="text-[#9DBB70] max-w-lg mx-auto">
            If you&apos;re a member, your recap link is sent to you directly. If you&apos;re
            the admin, use the analyzer to generate this year&apos;s edition.
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <Link
              href="/admin/analyzer"
              className="px-5 py-3 bg-[#F47721] text-[#101827] rounded-md font-bold text-sm"
            >
              Open Analyzer
            </Link>
          </div>
        </section>
      </main>
    </ArchiveFrame>
  );
}

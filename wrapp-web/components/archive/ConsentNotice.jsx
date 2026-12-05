export default function ConsentNotice({ onConsent, consent }) {
  if (consent) return null;
  
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white">
      <main className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col p-7 pt-16 text-ink">
        <h1 className="display text-[44px]">Before we open your year</h1>
        <dl className="mt-10 space-y-6">
          <div>
            <dt className="text-sm font-medium">What it is built from</dt>
            <dd className="mt-1 text-[18px] font-light leading-snug">Your activity in the Python9ja community group.</dd>
          </div>
          <div>
            <dt className="text-sm font-medium">What we track</dt>
            <dd className="mt-1 text-[18px] font-light leading-snug">When you open this page and which chapters you view, so the admin can see reach.</dd>
          </div>
          <div>
            <dt className="text-sm font-medium">What we never store</dt>
            <dd className="mt-1 text-[18px] font-light leading-snug">IP addresses, device fingerprints or message content. Event data is deleted after 90 days.</dd>
          </div>
        </dl>
        <div className="flex-1" />
        <button type="button" onClick={() => onConsent?.()} className="mt-10 h-14 self-start rounded-[28px] bg-ink px-[26px] text-[17px] font-medium text-white">
          I consent
          <span className="ml-1.5 text-green">→</span>
        </button>
      </main>
    </div>
  );
}

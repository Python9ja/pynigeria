'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { phoneToHash } from '@/lib/wrapped-api';
import '../2026/wrapped.css';

const COUNTRIES = [
  { code: '+234', name: 'Nigeria', flag: '🇳🇬', placeholder: '803 123 4567' },
  { code: '+233', name: 'Ghana', flag: '🇬🇭', placeholder: '24 123 4567' },
  { code: '+254', name: 'Kenya', flag: '🇰🇪', placeholder: '712 345 678' },
  { code: '+256', name: 'Uganda', flag: '🇺🇬', placeholder: '772 123 456' },
  { code: '+44', name: 'United Kingdom', flag: '🇬🇧', placeholder: '7400 123456' },
  { code: '+1', name: 'United States / Canada', flag: '🇺🇸', placeholder: '415 555 0132' },
];

export default function PhoneEntry() {
  const [countryIdx, setCountryIdx] = useState(0);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const country = COUNTRIES[countryIdx];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const dialDigits = country.code.replace(/\D/g, '');
    let local = phone.replace(/\D/g, '');
    if (local.startsWith(dialDigits) && local.length >= dialDigits.length + 8) {
      local = local.slice(dialDigits.length);
    }
    local = local.replace(/^0+/, '');
    if (local.length < 8) {
      setError('Please enter a valid phone number (at least 8 digits after the country code).');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const hash = await phoneToHash(country.code + local);
      sessionStorage.setItem('wrapped_hash', hash);
      router.push('/wrapp/2026');
    } catch (err) {
      console.error(err);
      setError('Something went wrong hashing that number. Please try again.');
      setLoading(false);
    }
  };

  return (
    <section
      className="aura"
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 20px 40px',
        color: '#FFFFFF',
        fontFamily: 'var(--font-sans)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div className="grain" aria-hidden="true" />
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: '-16px',
          top: '8px',
          fontFamily: 'var(--font-display)',
          fontSize: '240px',
          lineHeight: 0.9,
          fontWeight: 800,
          letterSpacing: '-0.04em',
          color: 'rgba(255,255,255,0.06)',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        26
      </span>

      <div style={{ width: '100%', maxWidth: '430px', position: 'relative', zIndex: 1 }}>
        <p
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            border: '1.5px solid rgba(223,255,58,0.45)',
            background: 'rgba(6,40,31,0.55)',
            borderRadius: '999px',
            padding: '6px 14px',
            fontSize: '11px',
            letterSpacing: '0.16em',
            fontWeight: 700,
            color: 'var(--lime)',
            margin: '0 0 22px',
          }}
        >
          PYTHON 9JA · 2026 WRAPPED
        </p>

        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(44px, 11vw, 62px)',
            lineHeight: 0.96,
            letterSpacing: '-0.03em',
            fontWeight: 800,
            margin: '0 0 14px',
          }}
        >
          Your year,
          <br />
          in <span style={{ color: 'var(--lime)' }}>beats.</span>
        </h1>

        <p style={{ fontSize: '16px', lineHeight: 1.55, color: 'rgba(255,255,255,0.8)', margin: '0 0 26px', maxWidth: '370px' }}>
          Enter the WhatsApp number you used in Python 9ja to open your 2026 story — messages, streaks, chat mate and all.
        </p>

        <form
          onSubmit={handleSubmit}
          style={{
            background: 'rgba(4, 26, 20, 0.86)',
            border: '1px solid rgba(223,255,58,0.22)',
            borderRadius: '18px',
            padding: '24px 20px 20px',
            boxShadow: '0 24px 56px rgba(0,0,0,0.42)',
          }}
        >
          <label htmlFor="country" style={{ display: 'block', fontSize: '11px', letterSpacing: '0.14em', fontWeight: 700, color: 'var(--mute)', marginBottom: '8px' }}>
            COUNTRY
          </label>
          <select
            id="country"
            value={countryIdx}
            onChange={(e) => setCountryIdx(Number(e.target.value))}
            style={{
              width: '100%',
              padding: '13px 14px',
              borderRadius: '12px',
              border: '1.5px solid rgba(157,187,174,0.32)',
              background: 'rgba(6,40,31,0.75)',
              color: '#FFFFFF',
              fontSize: '15px',
              fontWeight: 600,
              marginBottom: '18px',
            }}
          >
            {COUNTRIES.map((c, i) => (
              <option key={c.code} value={i} style={{ background: '#041A14', color: '#FFFFFF' }}>
                {c.flag} {c.name} ({c.code})
              </option>
            ))}
          </select>

          <label htmlFor="phone" style={{ display: 'block', fontSize: '11px', letterSpacing: '0.14em', fontWeight: 700, color: 'var(--mute)', marginBottom: '8px' }}>
            PHONE NUMBER
          </label>
          <div
            style={{
              display: 'flex',
              alignItems: 'stretch',
              border: '1.5px solid rgba(157,187,174,0.32)',
              borderRadius: '12px',
              background: 'rgba(6,40,31,0.75)',
              overflow: 'hidden',
            }}
          >
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '0 14px',
                background: 'rgba(255,255,255,0.06)',
                borderRight: '1px solid rgba(157,187,174,0.24)',
                fontWeight: 800,
                fontSize: '15px',
                color: 'var(--lime)',
                whiteSpace: 'nowrap',
              }}
            >
              {country.flag} {country.code}
            </span>
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder={country.placeholder}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value.replace(/[^\d\s+]/g, ''));
                if (error) setError('');
              }}
              style={{
                flex: 1,
                minWidth: 0,
                padding: '14px 14px',
                background: 'transparent',
                border: 'none',
                color: '#FFFFFF',
                fontSize: '17px',
                letterSpacing: '0.03em',
                caretColor: 'var(--lime)',
              }}
            />
          </div>

          {error && (
            <p role="alert" style={{ color: '#FFB4B4', fontSize: '13.5px', lineHeight: 1.5, margin: '12px 0 0' }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              marginTop: '20px',
              padding: '15px 20px',
              border: 'none',
              borderRadius: '14px',
              background: loading ? 'rgba(223,255,58,0.55)' : 'var(--lime)',
              color: 'var(--ink)',
              fontFamily: 'var(--font-sans)',
              fontSize: '16px',
              fontWeight: 800,
              cursor: loading ? 'wait' : 'pointer',
            }}
          >
            {loading ? 'Loading your story…' : 'Open my Wrapped →'}
          </button>

          <button
            type="button"
            className="demo-try-btn"
            disabled={loading}
            onClick={() => {
              setLoading(true);
              sessionStorage.setItem('wrapped_hash', 'demo');
              router.push('/wrapp/2026');
            }}
          >
            <span>Just exploring?</span>
            <span style={{ color: 'var(--lime)' }}>Try Demo</span>
            <span className="demo-try-arrow" aria-hidden="true">→</span>
          </button>

          <p style={{ fontSize: '12.5px', lineHeight: 1.55, color: 'var(--mute)', margin: '14px 0 0', textAlign: 'center' }}>
            Hashed on your device before anything is fetched — no raw phone number is sent or stored.
            <br />
            <span style={{ opacity: 0.85 }}>Demo number: <strong style={{ color: '#fff' }}>0800 000 2026</strong></span>
          </p>
        </form>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '13.5px', color: 'rgba(255,255,255,0.68)' }}>
          <Link href="/" style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: '3px' }}>
            ← Back to home
          </Link>
        </p>
      </div>
    </section>
  );
}

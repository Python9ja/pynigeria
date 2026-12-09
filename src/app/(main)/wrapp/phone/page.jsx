'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { phoneToHash } from '@/lib/wrapped-api';

const COUNTRIES = [
  { code: '+234', name: 'Nigeria', flag: '🇳🇬', placeholder: '803 123 4567' },
  { code: '+233', name: 'Ghana', flag: '🇬🇭', placeholder: '24 123 4567' },
  { code: '+254', name: 'Kenya', flag: '🇰🇪', placeholder: '712 345 678' },
  { code: '+256', name: 'Uganda', flag: '🇺🇬', placeholder: '772 123 456' },
  { code: '+44', name: 'United Kingdom', flag: '🇬🇧', placeholder: '7400 123456' },
  { code: '+1', name: 'United States', flag: '🇺🇸', placeholder: '415 555 0132' },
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
    const local = phone.replace(/\s+/g, '').replace(/^0+/, '');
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
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 20px 40px',
        background:
          'radial-gradient(720px 420px at 50% -80px, rgba(25,201,104,0.22), transparent 60%), radial-gradient(560px 380px at 85% 110%, rgba(25,201,104,0.12), transparent 60%), #070907',
        color: '#F2F5F0',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: '-12px',
          top: '8px',
          fontSize: '220px',
          lineHeight: 1,
          fontWeight: 900,
          letterSpacing: '-0.06em',
          color: 'transparent',
          WebkitTextStroke: '1.5px rgba(242,245,240,0.07)',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        26
      </span>

      <div style={{ width: '100%', maxWidth: '440px', position: 'relative' }}>
        <p
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            border: '1px solid rgba(142,255,113,0.45)',
            background: 'rgba(25,201,104,0.08)',
            borderRadius: '999px',
            padding: '6px 14px',
            fontSize: '11px',
            letterSpacing: '0.18em',
            fontWeight: 700,
            color: '#8EFF71',
            margin: '0 0 22px',
          }}
        >
          🐍 PYTHON 9JA · 2026 WRAPPED
        </p>

        <h1
          style={{
            fontSize: 'clamp(44px, 10vw, 64px)',
            lineHeight: 0.98,
            letterSpacing: '-0.03em',
            fontWeight: 900,
            margin: '0 0 14px',
          }}
        >
          Your year,
          <br />
          in <span style={{ color: '#19C968' }}>beats.</span>
        </h1>

        <p style={{ fontSize: '16px', lineHeight: 1.6, color: 'rgba(242,245,240,0.72)', margin: '0 0 28px', maxWidth: '380px' }}>
          Enter the WhatsApp number you used in Python 9ja and we&rsquo;ll load your
          personal 2026 story — messages, streaks, chat mate and all.
        </p>

        <form
          onSubmit={handleSubmit}
          style={{
            background: '#0E120E',
            border: '1px solid #22301F',
            borderTop: '4px solid #19C968',
            borderRadius: '20px',
            padding: '26px 22px 22px',
            boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
          }}
        >
          <label htmlFor="country" style={{ display: 'block', fontSize: '11px', letterSpacing: '0.16em', fontWeight: 700, color: 'rgba(242,245,240,0.6)', marginBottom: '8px' }}>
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
              border: '1px solid #2A3A26',
              background: '#131A12',
              color: '#F2F5F0',
              fontSize: '15px',
              fontWeight: 600,
              outline: 'none',
              marginBottom: '18px',
            }}
          >
            {COUNTRIES.map((c, i) => (
              <option key={c.code} value={i}>
                {c.flag} {c.name} ({c.code})
              </option>
            ))}
          </select>

          <label htmlFor="phone" style={{ display: 'block', fontSize: '11px', letterSpacing: '0.16em', fontWeight: 700, color: 'rgba(242,245,240,0.6)', marginBottom: '8px' }}>
            PHONE NUMBER
          </label>
          <div
            style={{
              display: 'flex',
              alignItems: 'stretch',
              border: '1px solid #2A3A26',
              borderRadius: '12px',
              background: '#131A12',
              overflow: 'hidden',
            }}
          >
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '0 14px',
                background: '#182118',
                borderRight: '1px solid #2A3A26',
                fontWeight: 800,
                fontSize: '15px',
                color: '#8EFF71',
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
                setPhone(e.target.value.replace(/[^\d\s]/g, ''));
                if (error) setError('');
              }}
              style={{
                flex: 1,
                minWidth: 0,
                padding: '14px 14px',
                background: 'transparent',
                border: 'none',
                color: '#F2F5F0',
                fontSize: '17px',
                letterSpacing: '0.04em',
                outline: 'none',
              }}
            />
          </div>

          {error && (
            <p style={{ color: '#FF9B9B', fontSize: '13.5px', lineHeight: 1.5, margin: '12px 0 0' }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              marginTop: '22px',
              padding: '16px 20px',
              border: 'none',
              borderRadius: '14px',
              background: loading ? '#2E7A4C' : '#19C968',
              color: '#06210F',
              fontSize: '17px',
              fontWeight: 900,
              letterSpacing: '0.01em',
              cursor: loading ? 'wait' : 'pointer',
              boxShadow: '0 12px 28px rgba(25,201,104,0.28)',
            }}
          >
            {loading ? 'Loading your story…' : 'Enter my Wrapped →'}
          </button>

          <p style={{ fontSize: '12.5px', lineHeight: 1.6, color: 'rgba(242,245,240,0.5)', margin: '16px 0 0', textAlign: 'center' }}>
            Private by design — your number is hashed on this device (SHA-256) before
            anything is fetched. No raw numbers are stored or sent.
          </p>
        </form>

        <p style={{ textAlign: 'center', marginTop: '22px', fontSize: '13.5px', color: 'rgba(242,245,240,0.55)' }}>
          <Link href="/" style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: '3px' }}>
            ← Back to home
          </Link>
        </p>
      </div>
    </section>
  );
}

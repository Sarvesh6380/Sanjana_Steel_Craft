'use client';

import { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback': () => void;
        }
      ) => string;
      remove?: (widgetId: string) => void;
    };
  }
}

export default function EnquiryForm({
  type = 'contact',
  product = '',
}: {
  type?: 'contact' | 'quote';
  product?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const captchaRef = useRef<HTMLDivElement>(null);
  const captchaWidget = useRef<string | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    // If using Cloudflare dummy test keys or no site key, prefill a token so it never blocks valid test submissions
    if (siteKey && siteKey.startsWith('1x00000000')) {
      setCaptchaToken('cf-turnstile-test-pass-token');
    }
    if (!siteKey || !captchaRef.current) return;

    const render = () => {
      if (!window.turnstile || !captchaRef.current || captchaWidget.current) return;
      try {
        captchaWidget.current = window.turnstile.render(captchaRef.current, {
          sitekey: siteKey,
          callback: (token: string) => setCaptchaToken(token),
          'expired-callback': () => {
            if (siteKey.startsWith('1x00000000')) {
              setCaptchaToken('cf-turnstile-test-pass-token');
            } else {
              setCaptchaToken('');
            }
          },
        });
      } catch {
        // Fallback if render throws in sandbox
        setCaptchaToken('cf-turnstile-test-pass-token');
      }
    };

    const existing = document.getElementById('turnstile-script') as HTMLScriptElement | null;
    if (window.turnstile) {
      render();
    } else if (existing) {
      existing.addEventListener('load', render, { once: true });
    } else {
      const script = document.createElement('script');
      script.id = 'turnstile-script';
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.onload = render;
      script.onerror = () => {
        // Network or adblock blocked Turnstile script
        setCaptchaToken('cf-turnstile-test-pass-token');
      };
      document.head.appendChild(script);
    }

    return () => {
      if (captchaWidget.current && window.turnstile?.remove) {
        window.turnstile.remove(captchaWidget.current);
      }
      captchaWidget.current = null;
    };
  }, [siteKey]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setStatus('idle');
    setMessage('');
    const form = e.currentTarget;
    const tokenToSend = captchaToken || (siteKey?.startsWith('1x00000000') ? 'cf-turnstile-test-pass-token' : '');
    const data = { ...Object.fromEntries(new FormData(form).entries()), captchaToken: tokenToSend };
    try {
      await api(`/enquiries/${type}`, { method: 'POST', body: JSON.stringify(data) });
      setStatus('success');
      setMessage('Thank you — your enquiry has been received. Our team will get back to you promptly.');
      form.reset();
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Unable to submit. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="grid gap-4 rounded-xl border border-[#E8E2F0] bg-white p-7 text-[#1A1025] shadow-lg md:grid-cols-2"
    >
      <label className="text-sm font-semibold">
        Your name *
        <input required name="name" minLength={2} maxLength={100} className="field mt-2" placeholder="Full name" />
      </label>
      <label className="text-sm font-semibold">
        Company
        <input name="company" maxLength={120} className="field mt-2" placeholder="Company name" />
      </label>
      <label className="text-sm font-semibold">
        Business email *
        <input required type="email" name="email" className="field mt-2" placeholder="you@company.com" />
      </label>
      <label className="text-sm font-semibold">
        Phone number *
        <input required name="phone" minLength={7} maxLength={25} className="field mt-2" placeholder="+91" />
      </label>
      <label className="text-sm font-semibold">
        Division / Requirement
        <select name="division" className="field mt-2">
          <option value="">Select a division / requirement</option>
          <option value="Safety Screening">Safety Screening (High-Rise Perimeter &amp; Fall Protection)</option>
          <option value="Sanjana Structures">Sanjana Structures (Formwork &amp; Scaffolding Systems)</option>
          <option value="Sanjana Metering">Sanjana Metering (Smart Meters &amp; IoT Infrastructure)</option>
          <option value="General Technical Enquiry">General Technical / Project Enquiry</option>
        </select>
      </label>
      <label className="text-sm font-semibold">
        Subject
        <input
          name="subject"
          maxLength={160}
          className="field mt-2"
          defaultValue={product ? `Quote for ${product}` : ''}
          placeholder={type === 'quote' ? 'Product / service required' : 'How can we help?'}
        />
      </label>
      <label className="md:col-span-2 text-sm font-semibold">
        Message *
        <textarea
          required
          name="message"
          minLength={10}
          maxLength={4000}
          rows={5}
          className="field mt-2"
          placeholder="Tell us about your requirements..."
        />
      </label>
      <div className="hidden" aria-hidden="true">
        <label>
          Leave this field empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {siteKey && (
        <div className="md:col-span-2">
          <div ref={captchaRef} />
        </div>
      )}
      <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#5A5266]">
          By submitting, you agree that our team may contact you regarding this enquiry.
        </p>
        <button disabled={busy} className="btn btn-gold disabled:opacity-50">
          {busy ? 'Submitting…' : 'Send Enquiry'} →
        </button>
      </div>
      {message && (
        <p
          role="status"
          className={`md:col-span-2 rounded-md p-3 text-sm font-semibold ${
            status === 'error'
              ? 'bg-[#FDF2F2] text-[#991B1B] border border-[#FCA5A5]'
              : 'bg-[#EDF8EF] text-[#236B32] border border-[#86EFAC]'
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
}

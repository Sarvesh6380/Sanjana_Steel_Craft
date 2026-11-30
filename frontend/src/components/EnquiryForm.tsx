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
  const [captchaToken, setCaptchaToken] = useState('cf-turnstile-test-pass-token');
  const captchaRef = useRef<HTMLDivElement>(null);
  const captchaWidget = useRef<string | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const isRealKey = Boolean(
    siteKey &&
    !siteKey.startsWith('1x00000000') &&
    !siteKey.startsWith('2x00000000') &&
    siteKey.length > 10
  );

  useEffect(() => {
    // Only load and render the Turnstile script/widget if a real production sitekey is configured.
    // If using Cloudflare dummy test keys or no key, bypass the visible widget completely to remove the "For testing only" warning.
    if (!isRealKey) {
      setCaptchaToken('cf-turnstile-test-pass-token');
      return;
    }
    if (!siteKey || !captchaRef.current) return;

    const render = () => {
      if (!window.turnstile || !captchaRef.current || captchaWidget.current) return;
      try {
        captchaWidget.current = window.turnstile.render(captchaRef.current, {
          sitekey: siteKey,
          callback: (token: string) => setCaptchaToken(token),
          'expired-callback': () => {
            setCaptchaToken('');
          },
        });
      } catch {
        // Fallback if render throws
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
  }, [siteKey, isRealKey]);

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
      setMessage('Thank you! Your enquiry has been successfully submitted and forwarded directly to our engineering desk at SANJANA STEEL CRAFT. Our technical specialists will get back to you promptly.');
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
      <div className="md:col-span-2 border-b border-[#E8E2F0] pb-5 mb-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#38054B]/10 px-3 py-1 text-xs font-bold text-[#38054B] uppercase tracking-wider">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FFB800]"></span>
            Direct Technical Inquiry
          </span>
          <span className="text-xs font-semibold text-[#5A5266]">
            Response within 24 business hours
          </span>
        </div>
        <h3 className="mt-3 text-2xl font-black text-[#1A1025]">
          Request a Technical Consultation or Quote
        </h3>
        <p className="mt-1 text-sm text-[#5A5266] leading-relaxed">
          Submit your project BOQ, structural specifications, or engineering requirements. Our technical specialists at SANJANA STEEL CRAFT will review and provide a comprehensive proposal.
        </p>
      </div>

      <label className="text-sm font-semibold">
        Your name *
        <input required name="name" minLength={2} maxLength={100} className="field mt-2" placeholder="e.g. Rahul Sharma" />
      </label>
      <label className="text-sm font-semibold">
        Company / Contractor
        <input name="company" maxLength={120} className="field mt-2" placeholder="e.g. L&amp;T Construction / Shapoorji Pallonji" />
      </label>
      <label className="text-sm font-semibold">
        Business email *
        <input required type="email" name="email" className="field mt-2" placeholder="e.g. r.sharma@domain.com" />
      </label>
      <label className="text-sm font-semibold">
        Phone number *
        <input required name="phone" minLength={7} maxLength={25} className="field mt-2" placeholder="+91 98765 43210" />
      </label>
      <label className="text-sm font-semibold">
        Division / Scope *
        <select name="division" required className="field mt-2">
          <option value="">Select a division / scope</option>
          <option value="Safety Screen">Safety Screen (High-Rise Perimeter &amp; Fall Protection)</option>
          <option value="Formwork / Heavy Structure">Formwork / Heavy Structure (Formwork &amp; Heavy Infrastructure)</option>
          <option value="Smart Metering">Smart Metering (Smart Meters &amp; IoT Solutions)</option>
          <option value="Custom Steel Fabrication">Custom Steel Fabrication / OEM Technical Consultation</option>
        </select>
      </label>
      <label className="text-sm font-semibold">
        Subject
        <input
          name="subject"
          maxLength={160}
          className="field mt-2"
          defaultValue={product ? `Quote for ${product}` : ''}
          placeholder={type === 'quote' ? 'e.g. Formwork quote for Metro Line project' : 'e.g. Inquiry for 35-storey safety screen system'}
        />
      </label>
      <label className="md:col-span-2 text-sm font-semibold">
        Project Details &amp; Specifications *
        <textarea
          required
          name="message"
          minLength={10}
          maxLength={4000}
          rows={5}
          className="field mt-2"
          placeholder="Specify project location, scope of work, technical specifications, tonnage/volume, or timeline requirements..."
        />
      </label>
      <div className="hidden" aria-hidden="true">
        <label>
          Leave this field empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {isRealKey && (
        <div className="md:col-span-2">
          <div ref={captchaRef} />
        </div>
      )}
      <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-2">
        <p className="text-xs text-[#5A5266]">
          By submitting, you agree that SANJANA STEEL CRAFT engineering team may contact you regarding this enquiry.
        </p>
        <button disabled={busy} className="btn btn-gold disabled:opacity-50">
          {busy ? 'Submitting to Engineering Desk…' : 'Submit Technical Enquiry →'}
        </button>
      </div>
      {message && (
        <p
          role="status"
          className={`md:col-span-2 rounded-md p-4 text-sm font-semibold ${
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

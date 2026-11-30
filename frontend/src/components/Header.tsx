'use client';
import Link from 'next/link';
import {useState} from 'react';
const links = [
  ['Home', '/'],
  ['Services', '/services'],
  ['About Us', '/about'],
];
export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Sanjana Steel Craft home">
          <img
            src="/images/logo.png"
            alt="Sanjana Steel Craft"
            className="h-10 w-auto object-contain rounded-sm"
          />
          <span className="flex flex-col">
            <strong className="text-xl font-black tracking-wider text-[#FFB800] leading-none">
              SANJANA
            </strong>
            <small className="text-[10px] font-bold tracking-[0.24em] text-[#E8E2F0] mt-1 leading-none">
              STEEL CRAFT
            </small>
          </span>
        </Link>
        <button
          className="menu-toggle"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          ☰
        </button>
        <nav className={`site-nav ${open ? 'is-open' : ''}`}>
          {links.map(([label, url]) => (
            <Link key={url} onClick={() => setOpen(false)} href={url}>
              {label}
            </Link>
          ))}
          <Link
            className="btn btn-gold nav-contact !text-[#1A1025] font-bold"
            onClick={() => setOpen(false)}
            href="/contact"
          >
            Contact Us
          </Link>
        </nav>
      </div>
    </header>
  );
}

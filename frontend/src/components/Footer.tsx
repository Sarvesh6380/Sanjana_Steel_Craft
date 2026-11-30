import Link from 'next/link';
import { getSiteContent } from '@/lib/server-content';

type FooterCompany = Record<string, unknown> & { name: string; tagline: string };
type FooterContact = Record<string, unknown> & { email?: string; phone?: string; address?: string };

export default async function Footer() {
  const [company, contact] = await Promise.all([
    getSiteContent<FooterCompany>('company', {
      name: 'Sanjana Steel Craft',
      tagline: 'Integrated engineering solutions across safety screen, heavy structure, and smart metering.',
    }),
    getSiteContent<FooterContact>('contact', {}),
  ]);

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <div className="footer-brand">
            <img
              src="/images/logo.png"
              alt="Sanjana Steel Craft"
              className="h-10 w-auto object-contain mb-3"
            />
            SANJANA <span>STEEL CRAFT</span>
          </div>
          <p className="footer-tagline">{company.tagline}</p>
        </div>
        <div>
          <h3>Divisions</h3>
          <div className="footer-links">
            <Link href="/services#safety-screening">Safety Screen</Link>
            <Link href="/services#structures">Formwork / Heavy Structure</Link>
            <Link href="/services#metering">Smart Metering</Link>
          </div>
        </div>
        <div>
          <h3>Company</h3>
          <div className="footer-links">
            <Link href="/about">About Us</Link>
            <Link href="/services">Services</Link>
            <Link href="/contact">Contact Us</Link>
          </div>
        </div>
        <div>
          <h3>Get in Touch</h3>
          <p className="text-sm text-[#D1C7DF]">
            <b>Regd Office:</b> A101, Surbhi Paradise CHS, Sector 25, Juinagar, Navi Mumbai 400706
          </p>
          <p className="mt-2 text-sm text-[#D1C7DF]">
            <b>Works:</b> Hissa no. 2000, Vavanje, Tal. Panvel, Dist. Raigad, Maharashtra 410208
          </p>
          {contact.email && (
            <p className="mt-2">
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </p>
          )}
          {contact.phone && (
            <p>
              <a href={`tel:${contact.phone}`}>{contact.phone}</a>
            </p>
          )}
          <Link href="/contact" className="mt-4 inline-block font-bold text-[#FFB800] hover:underline">
            Contact Us →
          </Link>
        </div>
      </div>
      <div className="container footer-legal">
        © {new Date().getFullYear()} Sanjana Steel Craft. All rights reserved.
      </div>
    </footer>
  );
}

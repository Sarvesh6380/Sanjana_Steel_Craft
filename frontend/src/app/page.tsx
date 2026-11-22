import Link from 'next/link';
import { getSiteContent } from '@/lib/server-content';

const capabilities = [
  {
    number: '01',
    title: 'Safety Screening',
    copy: 'High-rise perimeter safety screens, modular climbing screens, heavy-duty debris containment, and certified edge fall-arrest protection systems.',
    image: '/images/services/scaffolding-systems.png',
    href: '/services#safety-screening',
  },
  {
    number: '02',
    title: 'Sanjana Structures',
    copy: 'U-Girder metro formwork (MMRDA approved), Form Travellers, modular scaffolding, flyover girders (DFCC), and certified Doka OEM formwork components.',
    image: '/images/services/u-girder-formwork.jpg',
    href: '/services#structures',
  },
  {
    number: '03',
    title: 'Sanjana Metering',
    copy: 'Smart meter installation, IoT-enabled flow measurement, digital calibration benches, and telemetry infrastructure for utilities.',
    image: 'photo-1581092921461-eab62e97a780',
    href: '/services#metering',
  },
];

const clientPartners = [
  { name: 'DOKA India Pvt. Ltd.', logo: '/images/clients/doka.svg', role: 'Formwork & OEM Components' },
  { name: 'Daewoo - TPL JV', logo: '/images/clients/daewoo.svg', role: 'MTHL Sea Link Project' },
  { name: 'L&T - ECC', logo: '/images/clients/lnt.svg', role: 'Airport & Civil Infrastructure' },
  { name: 'KEC International', logo: '/images/clients/kec.svg', role: 'Civil & Infrastructure Works' },
  { name: 'Afcons Infrastructure Ltd.', logo: '/images/clients/afcons.svg', role: 'Metro & Elevated Flyovers' },
  { name: 'NCC Limited', logo: '/images/clients/ncc.svg', role: 'Pune Metro Rail Works' },
  { name: 'Simplex Infrastructure Ltd.', logo: '/images/clients/simplex.svg', role: 'Metro Line 2B Formwork' },
  { name: 'J.M. Mhatre Infra Pvt. Ltd.', logo: '/images/clients/mhatre.svg', role: 'Highway & Bridge Projects' },
  { name: 'APCO Infratech Pvt. Ltd.', logo: '/images/clients/apco.svg', role: 'Segment Lifters & Formwork' },
  { name: 'Blue Star Ltd.', logo: '/images/clients/bluestar.svg', role: 'TBEA Industrial Infrastructure' },
  { name: 'Sterling and Wilson Ltd.', logo: '/images/clients/sterling-wilson.svg', role: 'Engineering & Fabrication' },
  { name: 'Tata Projects Ltd.', logo: '/images/clients/tata-projects.svg', role: 'Urban Infrastructure Systems' },
  { name: 'Tata Power Ltd.', logo: '/images/clients/tata-power.svg', role: 'Power & Heavy Infrastructure' },
  { name: 'MMRDA', logo: '/images/clients/mmrda.svg', role: 'Mumbai Metro Line 2B & 5' },
  { name: 'STEC', logo: '/images/clients/stec.svg', role: 'Kalwa-Thane Cantilever Bridge' },
  { name: 'DFCCIL', logo: '/images/clients/dfccil.svg', role: 'Kalamboli Flyover Overbridges' },
];

export default async function Home() {
  const homeContent = await getSiteContent('home', {
    eyebrow: 'ENGINEERED FOR EVERY HEIGHT',
    headline: 'Quality. Strength. Trust.',
    description: 'Integrated engineering solutions across safety screening, heavy structures, and smart metering — built around the demands of India’s infrastructure.',
  });

  return (
    <>
      <section className="steel-hero">
        <div className="steel-hero-image" aria-hidden="true" />
        <div className="container steel-hero-content">
          <p className="eyebrow">{String(homeContent.eyebrow)}</p>
          <h1>
            <span>Quality.</span> <span>Strength.</span> <span>Trust.</span>
          </h1>
          <p className="steel-hero-copy text-justify">{String(homeContent.description)}</p>
          <div className="hero-actions">
            <Link className="btn btn-gold" href="/services">
              Our Services <span aria-hidden="true">→</span>
            </Link>
            <Link className="btn btn-hero-outline" href="/contact">
              Contact Us
            </Link>
          </div>
          <div className="hero-proof">
            <span>Turnkey execution</span>
            <i />
            <span>Precision manufacturing</span>
            <i />
            <span>End-to-end reliability</span>
          </div>
        </div>
        <div className="hero-scroll-cue" aria-hidden="true">
          SCROLL TO EXPLORE <span>↓</span>
        </div>
      </section>

      <section className="steel-intro section">
        <div className="container intro-grid">
          <div>
            <p className="eyebrow">Sanjana Steel Craft</p>
            <h2 className="section-title">Three divisions. One commitment.</h2>
          </div>
          <div>
            <p className="section-intro text-justify">
              From high-rise perimeter safety screening to critical metro formwork and smart metering infrastructure — we deliver integrated engineering solutions built around your project needs.
            </p>
            <Link className="text-link" href="/services">
              Discover our divisions <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="steel-capabilities">
        <div className="container">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">OUR DIVISIONS</p>
              <h2 className="section-title">Solutions built around your needs.</h2>
            </div>
            <Link className="text-link" href="/services">
              View all services <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="capability-grid">
            {capabilities.map((item) => (
              <article className="capability-card" key={item.number}>
                <Link
                  href={item.href}
                  className="capability-image"
                  style={{
                    backgroundImage: `url(${item.image.startsWith('/') || item.image.startsWith('http') ? item.image : `https://images.unsplash.com/${item.image}?auto=format&fit=crop&w=1000&q=85`})`,
                  }}
                  aria-label={`Learn about ${item.title}`}
                >
                  <span>{item.number}</span>
                </Link>
                <div className="capability-copy">
                  <h3>{item.title}</h3>
                  <p className="text-justify">{item.copy}</p>
                  <Link href={item.href}>
                    Discover more <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Our Clientele & Partners - Spacious 4-column Symmetrical Grid */}
      <section className="section bg-white border-t border-[#E8E2F0]">
        <div className="container">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <p className="eyebrow">TRUSTED BY INDUSTRY MAJORS</p>
            <h2 className="text-4xl font-black text-[#1A1025]">Our Clientele &amp; Partners</h2>
            <p className="mt-3 text-base text-[#5A5266] text-justify md:text-center">
              Engineering and fabrication partner of choice for India’s premier infrastructure developers, metro rail corporations, and global EPC conglomerates.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {clientPartners.map((client) => (
              <div
                key={client.name}
                className="flex flex-col items-center justify-between p-7 rounded-xl border border-[#E8E2F0] bg-[#F7F4FA] hover:bg-white hover:shadow-lg transition duration-200 text-center group min-h-[160px]"
              >
                <div className="flex-1 flex items-center justify-center w-full mb-4">
                  <img
                    src={client.logo}
                    alt={client.name}
                    className="h-12 w-auto max-w-[160px] object-contain transition duration-200 group-hover:scale-105"
                  />
                </div>
                <div className="w-full">
                  <h3 className="text-sm font-bold text-[#1A1025] line-clamp-1">{client.name}</h3>
                  <p className="mt-1 text-xs text-[#5A5266] line-clamp-1">{client.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="steel-cta">
        <div className="container steel-cta-inner">
          <div>
            <p className="eyebrow">Let’s build something that lasts</p>
            <h2>Have a project in mind?</h2>
            <p className="text-justify">
              Tell us what you’re working on. Our team of engineering specialists will help you find the right technical solution for safety screening, formwork, scaffolding, or civil structures.
            </p>
          </div>
          <Link className="btn btn-dark" href="/contact">
            Contact Us <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}

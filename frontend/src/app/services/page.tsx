import type { Metadata } from 'next';
import Link from 'next/link';
import { getSiteContent } from '@/lib/server-content';

export const metadata: Metadata = {
  title: 'Our Divisions | Sanjana Steel Craft',
  description:
    'Safety Screening (High-Rise Perimeter Protection), Sanjana Structures (Formwork & Scaffolding), and Sanjana Metering (Smart Utility IoT).',
};

type Service = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  features?: string[];
};

type ServicesContent = Record<string, unknown> & {
  eyebrow: string;
  title: string;
  intro: string;
  items: Service[];
};

const defaults: ServicesContent = {
  eyebrow: 'OUR THREE DIVISIONS',
  title: 'Safety Screening · Structures · Metering',
  intro:
    'Integrated engineering solutions across high-rise safety screening, heavy formwork manufacturing, and smart utility metering infrastructure.',
  items: [
    {
      id: 'safety-screening',
      title: 'Safety Screening',
      subtitle: 'High-Rise Perimeter Screens, Scaffolding & Fall Protection',
      description:
        'Engineered perimeter safety screens and modular climbing protection systems designed for high-rise towers and demanding infrastructure projects. Built to protect site personnel and the public from falling debris while enabling uninterrupted, weather-resilient high-altitude construction.',
      image: '/images/services/scaffolding-systems.png',
      features: [
        'Crane-Lifted & Self-Climbing Perimeter Safety Screens',
        'Heavy-Duty Debris Containment & Wind Protection Mesh',
        'Modular Cuplock & Ringlock Scaffolding Systems',
        'Certified Perimeter Edge Protection & Fall-Arrest Systems',
        'Custom High-Rise Access Platforms & Shuttering Screens',
      ],
    },
    {
      id: 'structures',
      title: 'Sanjana Structures',
      subtitle: 'Formwork Systems, Scaffolding & Heavy Civil Fabrication',
      description:
        'Engineered formwork solutions and heavy structural fabrication for India’s critical infrastructure. Precision manufacturing of U-Girder formwork for Metro Line 2B & 5 (approved by MMRDA / GC AYESA), Form Travellers for balanced cantilever bridges, Station Concourse Pier Heads, Pier and Precast Pier Cap moulds, modular Cuplock & Ringlock scaffolding, I-Girder & T-Girder road flyovers (DFCC Kalamboli), and certified OEM Corner Panels & tie rods for Doka India.',
      image: '/images/services/sanjana-structures.png',
      features: [
        'U-Girder Metro Rail Formwork (MMRDA & GC AYESA Approved)',
        'Form Traveller Systems (Long-span cantilever bridges)',
        'Modular Cuplock & Ringlock Scaffolding Systems',
        'I-Girder & T-Girder Road Flyovers (DFCC Kalamboli & MTHL)',
        'Station Concourse Pier Head, Pier & Precast Pier Cap Moulds',
        'Certified OEM Corner Panels & Accessories for Doka India',
      ],
    },
    {
      id: 'metering',
      title: 'Sanjana Metering',
      subtitle: 'Smart Metering & IoT Utility Infrastructure',
      description:
        'Smart meter installation, IoT-enabled flow and energy measurement systems, digital calibration benches, and complete metering infrastructure for utilities and large industrial facilities across India.',
      image: '/images/services/sanjana-metering.jpeg',
      features: [
        'Smart Meter Installation & AMI Network Architecture',
        'IoT-Enabled Industrial Flow & Pressure Measurement',
        'Precision Flow Calibration & Meter Testing Benches',
        'Sub-metering for Commercial & Industrial Infrastructure',
        'End-to-End Field Deployment & Telemetry Integration',
      ],
    },
  ],
};

export default async function Services() {
  const content = await getSiteContent<ServicesContent>('services', defaults);

  return (
    <>
      <section className="bg-[#38054B] py-20 text-white">
        <div className="container">
          <p className="eyebrow !text-[#FFB800]">{content.eyebrow}</p>
          <h1 className="mt-3 text-5xl font-black">{content.title}</h1>
          <p className="mt-5 max-w-2xl text-[#E8E2F0]">{content.intro}</p>
        </div>
      </section>

      <section className="section bg-[#F7F4FA]">
        <div className="container space-y-12">
          {content.items.map((x, i) => (
            <article
              id={x.id}
              key={x.id}
              className={`grid overflow-hidden rounded-xl border border-[#E8E2F0] bg-white shadow-sm transition hover:shadow-md md:grid-cols-2 ${
                i % 2 ? 'md:[&>div:first-child]:order-2' : ''
              }`}
            >
              <div
                className="min-h-80 bg-cover bg-center"
                style={{
                  backgroundImage: `url(${
                    x.image.startsWith('/') || x.image.startsWith('http')
                      ? x.image
                      : `https://images.unsplash.com/${x.image}?auto=format&fit=crop&w=1100&q=85`
                  })`,
                }}
              />
              <div className="p-8 md:p-12 flex flex-col justify-between">
                <div>
                  <p className="eyebrow">Division 0{i + 1}</p>
                  <h2 className="mt-3 text-3xl font-black text-[#1A1025]">{x.title}</h2>
                  <h3 className="mt-2 font-bold text-[#4B006E]">{x.subtitle}</h3>
                  <p className="mt-5 leading-7 text-[#5A5266] text-justify">{x.description}</p>
                  {x.features && (
                    <ul className="mt-5 space-y-2 text-sm text-[#4B006E] font-medium">
                      {x.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2">
                          <span className="text-[#FFB800] font-bold">✓</span> {feat}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div>
                  <Link
                    href="/contact"
                    className="btn btn-gold mt-8 inline-block font-bold !text-[#1A1025]"
                  >
                    Contact Us for {x.title} →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Direct Contact CTA */}
      <section className="section bg-white border-t border-[#E8E2F0]">
        <div className="container text-center max-w-2xl mx-auto">
          <p className="eyebrow">CUSTOM TECHNICAL REQUIREMENTS</p>
          <h2 className="text-3xl font-black text-[#1A1025]">Looking for a tailored solution?</h2>
          <p className="mt-3 text-[#5A5266] leading-relaxed text-justify">
            Our engineering specialists review project drawings, CAD designs, and site schedules to recommend the ideal safety screening, structural formwork, or metering setup.
          </p>
          <div className="mt-8">
            <Link href="/contact" className="btn btn-gold font-bold !text-[#1A1025]">
              Contact Us →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

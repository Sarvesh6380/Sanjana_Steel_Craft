import type { Metadata } from 'next';
import { getSiteContent } from '@/lib/server-content';

export const metadata: Metadata = {
  title: 'Industries We Serve | Sanjana Steel Craft',
  description:
    'Engineering solutions across construction, infrastructure, utilities, and circular metallurgy industry sectors.',
};

type Industry = { title: string; description: string; image: string };
type IndustryContent = Record<string, unknown> & {
  eyebrow: string;
  title: string;
  intro: string;
  items: Industry[];
};

const defaults: IndustryContent = {
  eyebrow: 'Industries we serve',
  title: 'Engineering for the work that moves India forward.',
  intro:
    'Integrated solutions across high-rise construction, municipal utilities, and circular industrial manufacturing.',
  items: [
    {
      title: 'Construction & Infrastructure',
      description:
        'Engineered formwork systems, heavy scaffolding, climbing safety screens, and structural steel packages for high-rise towers, bridges, and infrastructure builds.',
      image: 'photo-1504307651254-35680f356dfd',
    },
    {
      title: 'Utilities & Smart Metering',
      description:
        'IoT-enabled smart meter deployments, high-accuracy flow measurement benches, and distribution infrastructure for natural gas, water, and electricity utilities.',
      image: '/images/services/sanjana-metering.jpeg',
    },
    {
      title: 'Industrial & Resource Recovery',
      description:
        'Industrial-scale scrap processing, MGL recovery, and circular metallurgy services turning manufacturing waste into high-specification usable materials.',
      image: 'photo-1567789884554-0b844b597180',
    },
  ],
};

export default async function Industries() {
  const content = await getSiteContent<IndustryContent>('industries', defaults);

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
        <div className="container grid gap-6 md:grid-cols-3">
          {content.items.map((x) => (
            <article className="card border border-[#E8E2F0] bg-white shadow-sm" key={x.title}>
              <div
                className="h-52 bg-cover bg-center"
                style={{
                  backgroundImage: `url(${
                    x.image.startsWith('/') || x.image.startsWith('http')
                      ? x.image
                      : `https://images.unsplash.com/${x.image}?auto=format&fit=crop&w=900&q=80`
                  })`,
                }}
              />
              <div className="p-6">
                <h2 className="text-xl font-bold text-[#1A1025]">{x.title}</h2>
                <p className="mt-3 text-sm leading-6 text-[#5A5266]">{x.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

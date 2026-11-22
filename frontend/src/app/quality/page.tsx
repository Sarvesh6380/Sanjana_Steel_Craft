import type { Metadata } from 'next';
import { getSiteContent } from '@/lib/server-content';

export const metadata: Metadata = { title: 'Quality & Standards | Sanjana Steel Craft' };

type QualityContent = Record<string, unknown> & {
  eyebrow: string;
  title: string;
  approach: string;
  certifications: string;
};

export default async function Quality() {
  const content = await getSiteContent<QualityContent>('quality', {
    eyebrow: 'Quality & standards',
    title: 'Quality is engineered into every division.',
    approach:
      'Across Safety Screening, Sanjana Structures, and Sanjana Metering, we adhere to strict quality management systems, rigorous metallurgical testing, ISO-aligned inspection protocols, and verified traceability from raw material through final project handover.',
    certifications:
      'Quality certifications and standard compliances (including ISO 9001:2015, BIS certifications, and calibration bench accreditations) are verified and maintained for all operational divisions.',
  });

  return (
    <>
      <section className="bg-[#38054B] py-20 text-white">
        <div className="container">
          <p className="eyebrow !text-[#FFB800]">{content.eyebrow}</p>
          <h1 className="mt-3 text-5xl font-black">{content.title}</h1>
        </div>
      </section>

      <section className="section bg-[#F7F4FA]">
        <div className="container grid gap-10 md:grid-cols-2">
          <div className="rounded-xl border border-[#E8E2F0] bg-white p-8 shadow-sm">
            <h2 className="text-3xl font-black text-[#1A1025]">Our Approach</h2>
            <p className="mt-4 leading-7 text-[#5A5266] text-justify">{content.approach}</p>
          </div>
          <div className="rounded-xl border border-[#E8E2F0] bg-white p-8 shadow-sm">
            <h3 className="text-xl font-bold text-[#1A1025]">Certifications & Compliance</h3>
            <p className="mt-3 text-sm leading-6 text-[#5A5266] text-justify">{content.certifications}</p>
            <div className="mt-5 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-900 text-justify">
              Official test certificates (MTCs), calibration reports, and compliance documentation are provided with every delivery.
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

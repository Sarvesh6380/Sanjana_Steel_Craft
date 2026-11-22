import type { Metadata } from 'next';
import EnquiryForm from '@/components/EnquiryForm';
import { getSiteContent } from '@/lib/server-content';

export const metadata: Metadata = {
  title: 'Contact Us | SANJANA STEEL CRAFT',
  description:
    'Get in touch with SANJANA STEEL CRAFT for formwork, high-rise safety screening, modular scaffolding, civil infrastructure flyovers, and precision structural fabrication.',
};

type ContactDetails = Record<string, unknown> & {
  email?: string;
  phone?: string;
  address?: string;
  whatsapp?: string;
  map_query?: string;
};

export default async function Contact({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; product?: string }>;
}) {
  const [params, details] = await Promise.all([searchParams, getSiteContent<ContactDetails>('contact', {})]);
  const defaultAddress =
    'A101, Surbhi Paradise CHS, Sector 25, Juinagar, Navi Mumbai - 400706, Maharashtra, India';
  const mapQuery = details.map_query || details.address || defaultAddress;
  const whatsapp = details.whatsapp?.replace(/[^\d]/g, '');

  return (
    <>
      <section className="bg-[#38054B] py-20 text-white">
        <div className="container">
          <p className="eyebrow !text-[#FFB800]">TALK TO OUR ENGINEERING SPECIALISTS</p>
          <h1 className="mt-3 text-5xl font-black">Contact Us</h1>
          <p className="mt-5 max-w-2xl text-[#E8E2F0]">
            Connect with our technical engineering team for safety screening systems, formwork systems, heavy infrastructure flyover fabrication, or scaffolding solutions.
          </p>
        </div>
      </section>

      <section className="section bg-[#F7F4FA]">
        <div className="container grid items-start gap-10 lg:grid-cols-[.85fr_1.15fr]">
          <div className="rounded-xl border border-[#E8E2F0] bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-black text-[#1A1025]">SANJANA STEEL CRAFT</h2>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4B006E]">
              Serve with Excellence · MSME UDYAM-MH-18-0017647
            </p>

            <div className="mt-6 space-y-4 text-sm text-[#5A5266]">
              <div>
                <b className="text-[#1A1025] block">Registered Office:</b>
                <p className="mt-1 leading-relaxed">
                  A101, Surbhi Paradise CHS, Sector 25, Juinagar, Navi Mumbai 400706
                </p>
              </div>

              <div>
                <b className="text-[#1A1025] block">Manufacturing Plant:</b>
                <p className="mt-1 leading-relaxed">
                  Hissa no. 2000, Vavanje, near Bharat compound, Tal. Panvel, Dist. Raigad, Maharashtra 410208
                </p>
              </div>

              <div className="pt-2 border-t border-[#E8E2F0] space-y-2">
                {details.email && (
                  <p>
                    <b className="text-[#1A1025]">Email:</b>{' '}
                    <a className="text-[#4B006E] font-semibold hover:underline" href={`mailto:${details.email}`}>
                      {details.email}
                    </a>
                  </p>
                )}
                {details.phone && (
                  <p>
                    <b className="text-[#1A1025]">Phone:</b>{' '}
                    <a className="text-[#4B006E] font-semibold hover:underline" href={`tel:${details.phone}`}>
                      {details.phone}
                    </a>
                  </p>
                )}
                {whatsapp && (
                  <p>
                    <b className="text-[#1A1025]">WhatsApp:</b>{' '}
                    <a
                      className="font-semibold text-emerald-700 hover:underline"
                      href={`https://wa.me/${whatsapp}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Chat with our team ↗
                    </a>
                  </p>
                )}
              </div>
            </div>

            {mapQuery && (
              <div className="mt-8 overflow-hidden rounded-lg border border-[#E8E2F0]">
                <iframe
                  title="SANJANA STEEL CRAFT location map"
                  src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`}
                  width="100%"
                  height="240"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>

          <div>
            <EnquiryForm type="contact" product={params.product || ''} />
          </div>
        </div>
      </section>
    </>
  );
}

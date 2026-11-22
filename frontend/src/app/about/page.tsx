import type { Metadata } from 'next';
import Link from 'next/link';
import { getSiteContent } from '@/lib/server-content';

export const metadata: Metadata = {
  title: 'About Us | Sanjana Steel Craft',
  description:
    'Sanjana Steel Craft (UDYAM-MH-18-0017647) - Leading manufacturer of industrial formwork, high-rise safety screening, modular scaffolding, and civil infrastructure structures.',
};

type AboutContent = Record<string, unknown> & {
  profile: string;
  vision: string;
  mission: string;
  infrastructure: string;
};
type CompanyContent = Record<string, unknown> & { name: string; description: string };

type Project = {
  id: string;
  title: string;
  division: string;
  location: string;
  description: string;
  image_url: string;
};

const projectsList: Project[] = [
  {
    id: 'proj-1',
    title: 'Mumbai Metro Line 2B & 5 U-Girder Formwork',
    division: 'Metro Formwork',
    location: 'Mumbai & Thane, Maharashtra',
    description:
      'High-precision fabrication and supply of U-Girder formwork moulds, approved by General Consultant AYESA / SYSTRA for Simplex and Afcons.',
    image_url: '/images/services/u-girder-formwork.jpg',
  },
  {
    id: 'proj-2',
    title: 'Pune Metro Rail - Harish Bridge Pier & Arm',
    division: 'Metro Formwork',
    location: 'Pune, Maharashtra',
    description:
      'Manufacture of specialized Pier and Pier Arm Formwork for NCC Limited for the prestigious Pune Metro Rail Harish Bridge section.',
    image_url: '/images/services/metro-pier-cap.jpg',
  },
  {
    id: 'proj-3',
    title: 'DFCC Kalamboli Project - I-Girder & T-Girder Flyovers',
    division: 'Civil Infrastructure',
    location: 'Kalamboli, Navi Mumbai',
    description:
      'Fabrication and site erection of heavy I-Girders and T-Girders for railway and road overbridges under Dedicated Freight Corridor Corporation.',
    image_url: '/images/services/i-girder-flyover.jpg',
  },
  {
    id: 'proj-4',
    title: 'Doka India Formwork Corner Panels & Accessories',
    division: 'OEM Manufacturing',
    location: 'Navi Mumbai, Maharashtra',
    description:
      'OEM production of precision corner panels, caster wheel assemblies, tie rods and formwork hardware for Doka India Pvt. Ltd. with certified timely delivery.',
    image_url: '/images/services/doka-corner-panel.jpg',
  },
  {
    id: 'proj-5',
    title: 'Mumbai International Airport Hydrant Piping (L&T ECC)',
    division: 'Special Industrial Works',
    location: 'Mumbai, Maharashtra',
    description:
      'Execution of specialized hydrant piping, Victaulic grooved connections, and testing works for Larsen & Toubro ECC at Mumbai International Airport.',
    image_url: '/images/services/station-concourse.jpg',
  },
  {
    id: 'proj-6',
    title: 'TBEA Vadodara Chilled Water Piping (Blue Star)',
    division: 'Special Industrial Works',
    location: 'Karjan, Vadodara, Gujarat',
    description:
      'Fabrication, testing and erection of chilled water piping infrastructure for Blue Star Limited at the TBEA manufacturing facility.',
    image_url: '/images/services/peb-structure.jpg',
  },
];

const managementTeam = [
  { name: 'Mr. Shekhar Panchal', role: 'Executive Director', focus: 'Operations & Strategy' },
  { name: 'Mr. Sanjay Kadam', role: 'Executive Director', focus: 'Technical Execution & Manufacturing' },
  { name: 'Mr. Kishore Salunke', role: 'Executive Director', focus: 'Electrical & Infrastructure In-charge' },
  { name: 'Mr. Shaikh Yunus', role: 'Director - Business Development', focus: 'Client Relations & Tendering' },
  { name: 'Mr. Rajendra Shah', role: 'Manager - Civil Work', focus: 'Site Operations & Civil Execution' },
  { name: 'Mrs. Shubhangi D.', role: 'Manager - Accounts', focus: 'Financial Management & Accounts' },
  { name: 'Mr. Deepak Shedge', role: 'Assist. Manager - HR & Admin', focus: 'Human Resources & Administration' },
  { name: 'Mr. Ubaid Ansari', role: 'Jr. Manager - Design', focus: 'Structural Design & CAD Engineering' },
  { name: 'Mr. Riyaz Pawaskar', role: 'Manager - Quality', focus: 'QA/QC & Standards Compliance' },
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

const certifications = [
  {
    title: 'MSME Registration Certificate',
    docNumber: 'UDYAM-MH-18-0017647',
    authority: 'Ministry of Micro, Small and Medium Enterprises, Government of India',
    description: 'Official enterprise registration certifying manufacturing operations for formwork, scaffolding, and fabricated structural metal products.',
    image: '/images/services/msme-udyam-cert.jpg',
  },
  {
    title: 'MMRDA Metro Line 2B Approval',
    docNumber: 'AYESA/GC/MMRDA/ML-2B',
    authority: 'General Consultant AYESA - Mumbai Metropolitan Region Development Authority',
    description: 'Official approval letter to M/s. Simplex Infrastructure Ltd. authorizing Sanjana Enterprises for Metro Line 2B U-Girder formwork fabrication.',
    image: '/images/services/mmrda-approval-1.jpg',
  },
  {
    title: 'MMRDA Metro Line 5 Approval',
    docNumber: 'SYSTRA/GC/MMRDA/ML-5',
    authority: 'General Consultant SYSTRA - Mumbai Metropolitan Region Development Authority',
    description: 'Official approval letter to M/s. Afcons Infrastructure Ltd. authorizing Sanjana Enterprises for Metro Line 5 formwork manufacturing.',
    image: '/images/services/mmrda-approval-2.jpg',
  },
];

export default async function About() {
  const [copy, company] = await Promise.all([
    getSiteContent<AboutContent>('about', {
      profile:
        'A team of highly experienced and dynamically motivated expertise stepped into the field of civil infrastructure, specialized formwork manufacturing, scaffolding, safety screening, and precision heavy fabrication. We operate from Navi Mumbai with dedicated fabrication facilities in Panvel.',
      vision:
        'To serve with excellence as India’s foremost engineering partner for critical metro, bridge, high-rise, and industrial infrastructure projects.',
      mission:
        'To deliver superior engineered formwork systems, high-rise safety screens, certified scaffolding, and heavy structural components with zero-compromise quality and rigorous adherence to project delivery schedules.',
      infrastructure:
        'Over 23,000 sq. ft. of combined fabrication space equipped with heavy EOT cranes, CNC cutting, automated plate rolling, submerged arc welding, radial drill machines, and dedicated QA inspection bays.',
    }),
    getSiteContent<CompanyContent>('company', {
      name: 'SANJANA STEEL CRAFT',
      description:
        'SANJANA STEEL CRAFT (Serve with Excellence) is an MSME-registered enterprise (UDYAM-MH-18-0017647) dedicated to precision formwork manufacturing, high-rise safety screening, modular scaffolding, civil infrastructure flyovers, and specialized industrial fabrication.',
    }),
  ]);

  return (
    <div>
      <section className="bg-[#38054B] py-20 text-white">
        <div className="container">
          <p className="eyebrow !text-[#FFB800]">SERVE WITH EXCELLENCE</p>
          <h1 className="mt-3 text-5xl font-black leading-tight">
            About {company.name}
            <br />
            <span className="text-[#FFB800]">Heavy Engineering &amp; Formwork Systems</span>
          </h1>
          <p className="mt-6 max-w-2xl leading-7 text-[#E8E2F0] text-justify">{company.description}</p>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container grid gap-12 md:grid-cols-2">
          <div>
            <p className="eyebrow">Company Profile</p>
            <h2 className="mt-2 text-3xl font-black text-[#1A1025]">
              Decades of experience in high-precision structural fabrication.
            </h2>
            <p className="mt-4 leading-7 text-[#5A5266] text-justify">{copy.profile}</p>

            <div className="mt-8 rounded-xl border border-[#E8E2F0] bg-[#F7F4FA] p-6">
              <span className="text-xs font-bold uppercase tracking-wider text-[#4B006E]">
                Official Enterprise Credentials
              </span>
              <ul className="mt-4 space-y-2 text-sm text-[#1A1025]">
                <li>
                  <b>MSME Registration:</b> UDYAM-MH-18-0017647
                </li>
                <li>
                  <b>Registered Office:</b> A101, Surbhi Paradise CHS, Sector 25, Juinagar, Navi Mumbai 400706
                </li>
                <li>
                  <b>Works:</b> Hissa no. 2000, Vavanje, near Bharat compound, Tal. Panvel, Dist. Raigad, Maharashtra 410208
                </li>
              </ul>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-xl border border-[#E8E2F0] bg-[#F7F4FA] p-6">
              <p className="eyebrow">Our Vision</p>
              <h3 className="mt-2 text-xl font-bold text-[#1A1025]">{copy.vision}</h3>
            </div>
            <div className="rounded-xl border border-[#E8E2F0] bg-[#F7F4FA] p-6">
              <p className="eyebrow">Our Mission</p>
              <h3 className="mt-2 text-xl font-bold text-[#1A1025]">{copy.mission}</h3>
            </div>
            <div className="rounded-xl border border-[#E8E2F0] bg-[#F7F4FA] p-6">
              <p className="eyebrow">Manufacturing Facility &amp; Work Area</p>
              <p className="mt-2 leading-7 text-[#5A5266] text-justify">{copy.infrastructure}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Landmark Projects & Case Studies */}
      <section id="projects" className="section bg-[#F7F4FA] border-t border-[#E8E2F0]">
        <div className="container">
          <div className="max-w-2xl mb-10">
            <p className="eyebrow">OUR TRACK RECORD</p>
            <h2 className="text-3xl font-black text-[#1A1025]">Landmark Projects &amp; Flyovers</h2>
            <p className="mt-2 text-[#5A5266] text-justify md:text-left">
              A showcase of metro rail formwork, cantilever bridge form travellers, and heavy infrastructure flyovers engineered by our team across India.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projectsList.map((p) => (
              <article
                className="card border border-[#E8E2F0] bg-white shadow-sm transition hover:shadow-md overflow-hidden rounded-xl"
                key={p.id}
              >
                <div
                  className="h-52 bg-cover bg-center"
                  style={{
                    backgroundImage: `url(${p.image_url})`,
                  }}
                />
                <div className="p-6">
                  <span className="inline-block rounded-full bg-[#E8E2F0] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#4B006E]">
                    {p.division}
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-[#1A1025]">{p.title}</h3>
                  <p className="mt-1 text-xs font-semibold text-[#8B6E00]">{p.location}</p>
                  <p className="mt-3 text-sm leading-6 text-[#5A5266] text-justify">{p.description}</p>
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
              We take pride in manufacturing for India’s premier construction conglomerates, infrastructure corporations, and global formwork leaders.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {clientPartners.map((c) => (
              <div
                key={c.name}
                className="flex flex-col items-center justify-between p-7 rounded-xl border border-[#E8E2F0] bg-[#F7F4FA] hover:bg-white hover:shadow-lg transition duration-200 text-center group min-h-[160px]"
              >
                <div className="flex-1 flex items-center justify-center w-full mb-4">
                  <img
                    src={c.logo}
                    alt={c.name}
                    className="h-12 w-auto max-w-[160px] object-contain transition duration-200 group-hover:scale-105"
                  />
                </div>
                <div className="w-full">
                  <h3 className="text-sm font-bold text-[#1A1025] line-clamp-1">{c.name}</h3>
                  <p className="mt-1 text-xs text-[#5A5266] line-clamp-1">{c.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Official Certifications & Approvals */}
      <section className="section bg-[#F7F4FA] border-t border-[#E8E2F0]">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="eyebrow">OFFICIAL CERTIFICATION &amp; DOCUMENTATION</p>
            <h2 className="text-3xl font-black text-[#1A1025]">Official Certifications &amp; Approvals</h2>
            <p className="mt-3 text-[#5A5266] text-justify md:text-center">
              Authentic government registration certificates and infrastructure client appreciation letters recognizing our manufacturing excellence.
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {certifications.map((cert) => (
              <div
                key={cert.title}
                className="overflow-hidden rounded-xl border border-[#E8E2F0] bg-white shadow-sm hover:shadow-md transition flex flex-col"
              >
                <div className="h-64 bg-[#EDE8F5] relative flex items-center justify-center p-2 border-b border-[#E8E2F0]">
                  <img
                    src={cert.image}
                    alt={cert.title}
                    className="max-h-full max-w-full object-contain rounded shadow-sm"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {cert.docNumber && (
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#4B006E] bg-[#E8E2F0] px-2 py-0.5 rounded">
                        {cert.docNumber}
                      </span>
                    )}
                    <h3 className="mt-3 text-base font-bold text-[#1A1025] leading-snug">{cert.title}</h3>
                    <p className="mt-1 text-xs font-semibold text-[#8B6E00]">{cert.authority}</p>
                    <p className="mt-3 text-xs leading-relaxed text-[#5A5266] text-justify">{cert.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Management Team */}
      <section className="section bg-white border-t border-[#E8E2F0]">
        <div className="container">
          <div className="max-w-2xl">
            <p className="eyebrow">LEADERSHIP</p>
            <h2 className="text-3xl font-black text-[#1A1025]">Key Management Team</h2>
            <p className="mt-2 text-[#5A5266] text-justify md:text-left">
              Guided by technocrats with decades of on-site infrastructure and manufacturing expertise.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {managementTeam.map((member) => (
              <div key={member.name} className="rounded-xl border border-[#E8E2F0] bg-[#F7F4FA] p-5 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#38054B] text-lg font-bold text-[#FFB800]">
                  {member.name.split(' ')[1]?.[0] || 'S'}
                </div>
                <h3 className="mt-4 text-base font-bold text-[#1A1025]">{member.name}</h3>
                <p className="text-xs font-semibold text-[#4B006E]">{member.role}</p>
                <p className="mt-2 text-xs text-[#5A5266]">{member.focus}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link href="/contact" className="btn btn-gold font-bold !text-[#1A1025]">
              Contact Us for Collaboration →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

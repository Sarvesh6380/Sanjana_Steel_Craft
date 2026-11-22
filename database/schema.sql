create extension if not exists pgcrypto;

create table if not exists admins (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  role text not null default 'editor' check (role in ('owner','admin','editor')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null,
  summary text not null default '',
  description text not null default '',
  specifications jsonb not null default '{}'::jsonb,
  image_url text,
  catalogue_url text,
  featured boolean not null default false,
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  division text not null default 'Steel fabrication',
  location text not null default '',
  description text not null default '',
  image_url text,
  completed_on date,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists enquiries (
  id uuid primary key default gen_random_uuid(),
  enquiry_type text not null check (enquiry_type in ('quote','contact')),
  name text not null,
  company text not null default '',
  email text not null,
  phone text not null,
  subject text not null default '',
  division text not null default '',
  message text not null,
  status text not null default 'new' check (status in ('new','in_progress','quoted','closed')),
  source text not null default 'website',
  created_at timestamptz not null default now()
);

create table if not exists site_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table admins enable row level security;
alter table products enable row level security;
alter table projects enable row level security;
alter table enquiries enable row level security;
alter table site_content enable row level security;

create index if not exists products_category_idx on products(category);
create index if not exists products_published_idx on products(published);
create index if not exists projects_published_idx on projects(published);
create index if not exists enquiries_created_at_idx on enquiries(created_at desc);
create index if not exists enquiries_status_idx on enquiries(status);

insert into site_content(key, value) values
('company', '{"name":"Steelcraft Pvt. Ltd.","tagline":"Built for strength. Made to perform.","description":"Steel manufacturing and fabrication solutions for infrastructure, construction and industrial customers."}'::jsonb),
('home', '{"eyebrow":"Steel manufacturing · Fabrication · Project supply","headline":"Built for strength. Made to perform.","description":"Steel products and fabrication solutions made for the people building India’s next generation of infrastructure."}'::jsonb),
('about', '{"profile":"We support customers with steel products and fabrication services designed around project drawings, material requirements and delivery plans.","vision":"To be a trusted steel partner known for dependable quality and long-term customer relationships.","mission":"To deliver reliable steel and fabrication solutions through skilled people, clear coordination and responsible execution.","infrastructure":"Add verified details of manufacturing capacity, equipment, workshop facilities, quality systems and logistics capability."}'::jsonb),
('services', '{"eyebrow":"What we do","title":"Manufacturing & fabrication","intro":"Steel capability, coordinated around your application and project schedule.","items":[{"id":"manufacturing","title":"Steel manufacturing","subtitle":"Project-ready steel supply","description":"Steel products for construction, infrastructure and industrial use. Grades, dimensions and availability are confirmed against each enquiry.","image":"photo-1567789884554-0b844b597180"},{"id":"fabrication","title":"Steel fabrication","subtitle":"Made to specification","description":"Fabrication support for project components, assemblies and custom requirements. Share drawings and specifications for a feasibility and scope review.","image":"photo-1504917595217-d4dc5ebe6122"},{"id":"custom-solutions","title":"Custom solutions","subtitle":"From drawing to delivery","description":"Practical coordination across material selection, fabrication planning, finishing and delivery for project-specific needs.","image":"photo-1504307651254-35680f356dfd"}]}'::jsonb),
('industries', '{"eyebrow":"Industries we serve","title":"Steel for the work that moves us forward.","intro":"Responsive supply and fabrication support across the built environment and industry.","items":[{"title":"Construction & Infrastructure","description":"Steel products and fabricated components for commercial building and infrastructure projects.","image":"photo-1504307651254-35680f356dfd"},{"title":"Industrial Manufacturing","description":"Steel supply and custom fabrication for equipment, facilities and industrial project requirements.","image":"photo-1567789884554-0b844b597180"},{"title":"Engineering & EPC","description":"Coordinated material and fabrication support for contractors, consultants and engineering-led projects.","image":"photo-1581092921461-eab62e97a780"}]}'::jsonb),
('quality', '{"eyebrow":"Quality & certifications","title":"Quality is built into the process.","approach":"We aim to maintain clear scopes, responsible checks, documented quality records and consistent communication. Add the actual inspection and quality assurance processes used by the business.","certifications":"No certifications have been supplied yet. Upload only valid, current certificates and list their issuing body, scope, certificate number and validity dates after verification."}'::jsonb),
('contact', '{"email":"","phone":"","address":"","whatsapp":"","map_query":""}'::jsonb)
on conflict (key) do nothing;

insert into products(name,slug,category,summary,description,featured) values
('Structural Steel Sections','structural-steel-sections','Structural Steel','Structural steel sections for building, infrastructure and industrial applications.','Placeholder overview. Confirm available profiles, grades, dimensions, tolerances and applicable standards with the Steelcraft team.',true),
('Fabricated Steel Components','fabricated-steel-components','Fabrication','Made-to-order fabricated steel components built around project drawings and requirements.','Placeholder overview. Share drawings and project specifications to confirm feasibility, finish, quantities and delivery.',true),
('Steel Plates & Sheets','steel-plates-sheets','Steel Plates & Sheets','Steel plate and sheet supply for general fabrication and project use.','Placeholder overview. Confirm grade, thickness, dimensions, finish and stock availability before ordering.',true)
on conflict (slug) do nothing;

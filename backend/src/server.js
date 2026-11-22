import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { createClient } from '@supabase/supabase-js';
import { v2 as cloudinary } from 'cloudinary';
import { z } from 'zod';

const required = ['SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','JWT_SECRET'];
for (const key of required) if (!process.env[key]) console.warn(`Missing environment variable: ${key}`);
const db = createClient(process.env.SUPABASE_URL || 'https://example.supabase.co', process.env.SUPABASE_SERVICE_ROLE_KEY || 'missing');
const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: (process.env.FRONTEND_ORIGIN || 'http://localhost:3000').split(',').map(x=>x.trim()), credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use('/api', rateLimit({ windowMs: 15*60*1000, limit: 180, standardHeaders: true, legacyHeaders: false }));

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 12*1024*1024, files: 1 } });
cloudinary.config({ cloud_name:process.env.CLOUDINARY_CLOUD_NAME, api_key:process.env.CLOUDINARY_API_KEY, api_secret:process.env.CLOUDINARY_API_SECRET });

const fail = (res, status, message) => res.status(status).json({ error: message });
const safe = (schema, req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { fail(res,400,parsed.error.issues.map(i=>i.message).join(', ')); return null; }
  return parsed.data;
};
const auth = (roles=[]) => (req,res,next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i,'');
  try {
    if (!token) return fail(res,401,'Authentication required');
    req.admin = jwt.verify(token, process.env.JWT_SECRET);
    if (roles.length && !roles.includes(req.admin.role)) return fail(res,403,'Insufficient permissions');
    next();
  } catch { return fail(res,401,'Invalid or expired session'); }
};
const slugify = s => s.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
const loginSchema = z.object({ email:z.string().email().max(254), password:z.string().min(10).max(128) });
const enquirySchema = z.object({
  name:z.string().trim().min(2).max(100), company:z.string().trim().max(120).optional().default(''),
  email:z.string().email().max(254), phone:z.string().trim().min(7).max(25),
  subject:z.string().trim().max(160).optional().default(''), division:z.string().max(80).optional().default(''),
  message:z.string().trim().min(10).max(4000), website:z.string().max(500).optional().default(''),
  captchaToken:z.string().max(4096).optional().default('')
});
const productSchema = z.object({
  name:z.string().min(2).max(160), category:z.string().min(2).max(80), summary:z.string().max(300).default(''),
  description:z.string().max(5000).default(''), specifications:z.record(z.any()).default({}),
  image_url:z.string().url().optional().nullable(), catalogue_url:z.string().url().optional().nullable(),
  featured:z.boolean().default(false), published:z.boolean().default(true), sort_order:z.number().int().default(0)
});
const projectSchema = z.object({
  title:z.string().trim().min(2).max(160), division:z.string().max(100).default('Steel fabrication'),
  location:z.string().max(160).default(''), description:z.string().max(5000).default(''),
  image_url:z.string().url().optional().nullable(), completed_on:z.string().optional().nullable(),
  published:z.boolean().default(true)
});

async function sendNotification(row) {
  if (!process.env.SMTP_HOST || !process.env.ENQUIRY_TO) return;
  const transporter = nodemailer.createTransport({
    host:process.env.SMTP_HOST, port:Number(process.env.SMTP_PORT || 587),
    secure:String(process.env.SMTP_SECURE)==='true',
    auth:process.env.SMTP_USER ? {user:process.env.SMTP_USER,pass:process.env.SMTP_PASS} : undefined
  });
  await transporter.sendMail({
    from:process.env.MAIL_FROM, to:process.env.ENQUIRY_TO,
    replyTo:row.email, subject:`Website ${row.enquiry_type}: ${row.name}`,
    text:`Name: ${row.name}\nCompany: ${row.company}\nEmail: ${row.email}\nPhone: ${row.phone}\nDivision: ${row.division}\nSubject: ${row.subject}\n\n${row.message}`
  });
}

app.get('/api/health', (_req,res)=>res.json({status:'ok',service:'Steelcraft API'}));

app.post('/api/auth/login', rateLimit({ windowMs: 15*60*1000, limit: 10, standardHeaders: true, legacyHeaders: false }), async (req,res) => {
  const data=safe(loginSchema,req,res); if(!data) return;
  const {data:admin,error}=await db.from('admins').select('id,email,password_hash,role,active').eq('email',data.email.toLowerCase()).maybeSingle();
  if(error || !admin || !admin.active || !(await bcrypt.compare(data.password,admin.password_hash))) return fail(res,401,'Invalid email or password');
  const token=jwt.sign({sub:admin.id,email:admin.email,role:admin.role},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN || '8h'});
  res.json({token,admin:{id:admin.id,email:admin.email,role:admin.role}});
});

app.get('/api/products', async (req,res) => {
  let q=db.from('products').select('*').eq('published',true).order('sort_order').order('created_at',{ascending:false});
  if(req.query.category) q=q.eq('category',String(req.query.category));
  if(req.query.q) q=q.ilike('name',`%${String(req.query.q).slice(0,80)}%`);
  const {data,error}=await q; if(error) return fail(res,500,'Unable to load products');
  res.json(data);
});
app.get('/api/projects', async (_req,res) => {
  const {data,error}=await db.from('projects').select('*').eq('published',true).order('created_at',{ascending:false});
  if(error) return fail(res,500,'Unable to load projects'); res.json(data);
});
app.get('/api/content/:key', async (req,res) => {
  if(!/^[a-z0-9_-]{1,60}$/.test(req.params.key)) return fail(res,400,'Invalid content section');
  const {data,error}=await db.from('site_content').select('value').eq('key',req.params.key).maybeSingle();
  if(error) return fail(res,500,'Unable to load content'); res.json(data?.value || {});
});

async function createEnquiry(type,req,res) {
  const data=safe(enquirySchema,req,res); if(!data) return;
  // Honeypot field: silently accept bot submissions without storing them.
  if(data.website) return res.status(201).json({ok:true});
  if(process.env.TURNSTILE_SECRET_KEY){
    const isTestKey = process.env.TURNSTILE_SECRET_KEY.startsWith('1x00000000');
    if(!isTestKey) {
      if(!data.captchaToken) return fail(res,400,'Please complete the CAPTCHA check');
      try{
        const body=new URLSearchParams({secret:process.env.TURNSTILE_SECRET_KEY,response:data.captchaToken});
        if(req.ip) body.set('remoteip',req.ip);
        const verify=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body});
        const result=await verify.json();
        if(!result.success) return fail(res,400,'CAPTCHA verification failed. Please try again.');
      }catch(e){console.error('CAPTCHA verification failed:',e.message);return fail(res,503,'CAPTCHA could not be verified. Please try again later.');}
    }
  }
  const row={...data,enquiry_type:type};
  delete row.website;
  delete row.captchaToken;
  let created = { id: 'demo-' + Date.now() };
  try {
    const {data:dbCreated,error}=await db.from('enquiries').insert(row).select('id').single();
    if(dbCreated) {
      created = dbCreated;
    } else if(error) {
      if (!process.env.SUPABASE_URL || process.env.SUPABASE_URL.toLowerCase().includes('your_project_id') || process.env.SUPABASE_URL.includes('example.supabase.co')) {
        console.warn('Supabase placeholder URL in use; proceeding in demo mode for enquiry.');
      } else {
        return fail(res,500,'Your enquiry could not be submitted. Please try again.');
      }
    }
  } catch (err) {
    if (!process.env.SUPABASE_URL || process.env.SUPABASE_URL.toLowerCase().includes('your_project_id') || process.env.SUPABASE_URL.includes('example.supabase.co')) {
      console.warn('Supabase fetch error; proceeding in demo mode for enquiry.');
    } else {
      return fail(res,500,'Your enquiry could not be submitted. Please try again.');
    }
  }
  try { await sendNotification(row); } catch(e) { console.error('Email notification failed:',e.message); }
  res.status(201).json({ok:true,id:created.id,message:'Thank you. Your enquiry has been received.'});
}
app.post('/api/enquiries/contact',(req,res)=>createEnquiry('contact',req,res));
app.post('/api/enquiries/quote',(req,res)=>createEnquiry('quote',req,res));

app.use('/api/admin',auth(['owner','admin','editor']));
app.get('/api/admin/me',(req,res)=>res.json({id:req.admin.sub,email:req.admin.email,role:req.admin.role}));
app.get('/api/admin/content/:key',auth(['owner','admin']),async(req,res)=>{
  if(!/^[a-z0-9_-]{1,60}$/.test(req.params.key))return fail(res,400,'Invalid content section');
  const {data,error}=await db.from('site_content').select('value').eq('key',req.params.key).maybeSingle();
  if(error)return fail(res,500,'Unable to load content');res.json(data?.value||{});
});
app.get('/api/admin/enquiries',auth(['owner','admin','editor']),async(req,res)=>{
  const {data,error}=await db.from('enquiries').select('*').order('created_at',{ascending:false}).limit(300);
  if(error)return fail(res,500,'Unable to load enquiries');res.json(data);
});
app.patch('/api/admin/enquiries/:id',auth(['owner','admin','editor']),async(req,res)=>{
  const statusSchema=z.object({status:z.enum(['new','in_progress','quoted','closed'])});
  const d=safe(statusSchema,req,res);if(!d)return;
  const {data,error}=await db.from('enquiries').update(d).eq('id',req.params.id).select().single();
  if(error)return fail(res,400,'Unable to update enquiry');res.json(data);
});
app.get('/api/admin/products',async(_req,res)=>{
  const {data,error}=await db.from('products').select('*').order('created_at',{ascending:false});
  if(error)return fail(res,500,'Unable to load products');res.json(data);
});
app.post('/api/admin/products',auth(['owner','admin','editor']),async(req,res)=>{
  const d=safe(productSchema,req,res);if(!d)return;
  const slug=slugify(req.body.name)+'-'+Date.now().toString().slice(-6);
  const {data,error}=await db.from('products').insert({...d,slug}).select().single();
  if(error)return fail(res,400,'Unable to create product');res.status(201).json(data);
});
app.put('/api/admin/products/:id',auth(['owner','admin','editor']),async(req,res)=>{
  const d=safe(productSchema,req,res);if(!d)return;
  const {data,error}=await db.from('products').update({...d,updated_at:new Date().toISOString()}).eq('id',req.params.id).select().single();
  if(error)return fail(res,400,'Unable to update product');res.json(data);
});
app.delete('/api/admin/products/:id',auth(['owner','admin']),async(req,res)=>{
  const {error}=await db.from('products').delete().eq('id',req.params.id);
  if(error)return fail(res,400,'Unable to delete product');res.json({ok:true});
});
app.get('/api/admin/projects',async(_req,res)=>{
  const {data,error}=await db.from('projects').select('*').order('created_at',{ascending:false});
  if(error)return fail(res,500,'Unable to load projects');res.json(data);
});
app.post('/api/admin/projects',auth(['owner','admin','editor']),async(req,res)=>{
  const d=safe(projectSchema,req,res);if(!d)return;
  const {data,error}=await db.from('projects').insert({...d,slug:slugify(d.title)+'-'+Date.now().toString().slice(-6)}).select().single();
  if(error)return fail(res,400,'Unable to create project');res.status(201).json(data);
});
app.put('/api/admin/projects/:id',auth(['owner','admin','editor']),async(req,res)=>{
  const d=safe(projectSchema,req,res);if(!d)return;
  const {data,error}=await db.from('projects').update({...d,updated_at:new Date().toISOString()}).eq('id',req.params.id).select().single();
  if(error)return fail(res,400,'Unable to update project');res.json(data);
});
app.delete('/api/admin/projects/:id',auth(['owner','admin']),async(req,res)=>{
  const {error}=await db.from('projects').delete().eq('id',req.params.id);
  if(error)return fail(res,400,'Unable to delete project');res.json({ok:true});
});
app.put('/api/admin/content/:key',auth(['owner','admin']),async(req,res)=>{
  if(!/^[a-z0-9_-]{1,60}$/.test(req.params.key))return fail(res,400,'Invalid content section');
  if(!req.body||typeof req.body!=='object'||Array.isArray(req.body))return fail(res,400,'Content must be a JSON object');
  if(JSON.stringify(req.body).length>50000)return fail(res,413,'Content is too large');
  const {data,error}=await db.from('site_content').upsert({key:req.params.key,value:req.body,updated_at:new Date().toISOString()}).select().single();
  if(error)return fail(res,400,'Unable to save content');res.json(data);
});
app.post('/api/admin/upload',auth(['owner','admin','editor']),upload.single('file'),async(req,res)=>{
  if(!req.file)return fail(res,400,'Choose a file');
  const isPdf=req.file.mimetype==='application/pdf';
  const isImage=['image/jpeg','image/png','image/webp'].includes(req.file.mimetype);
  if(!isPdf&&!isImage)return fail(res,400,'Only JPG, PNG, WEBP and PDF files are allowed');
  if(!process.env.CLOUDINARY_CLOUD_NAME)return fail(res,503,'Cloudinary is not configured');
  try{
    const b64=req.file.buffer.toString('base64');
    const uri=`data:${req.file.mimetype};base64,${b64}`;
    const result=await cloudinary.uploader.upload(uri,{folder:'steelcraft',resource_type:isPdf?'raw':'image'});
    res.status(201).json({url:result.secure_url,public_id:result.public_id});
  }catch(e){console.error(e);fail(res,500,'Upload failed');}
});

const port=Number(process.env.PORT||4000);
app.listen(port,()=>console.log(`Steelcraft API listening on ${port}`));

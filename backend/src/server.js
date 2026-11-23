import 'dotenv/config';
import fs from 'fs';
import path from 'path';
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
  const recipient = (process.env.ENQUIRY_TO || 'shravanipanchal1408@gmail.com').trim();
  const mailFrom = process.env.MAIL_FROM || (process.env.SMTP_USER ? `"SANJANA STEEL CRAFT" <${process.env.SMTP_USER}>` : 'SANJANA STEEL CRAFT <enquiry@sanjanasteelcraft.com>');
  const enquiryTypeLabel = (row.enquiry_type || 'contact').toUpperCase();
  const subject = `[SANJANA STEEL CRAFT] New ${enquiryTypeLabel} Enquiry from ${row.name || 'Customer'}`;
  const now = new Date();
  const formattedTime = now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'full', timeStyle: 'medium' });

  const textBody = [
    `======================================================`,
    `SANJANA STEEL CRAFT - NEW CUSTOMER ENQUIRY`,
    `======================================================`,
    `Enquiry Type : ${enquiryTypeLabel}`,
    `Customer Name: ${row.name || 'N/A'}`,
    `Company      : ${row.company || 'Not Specified'}`,
    `Email        : ${row.email || 'N/A'}`,
    `Phone        : ${row.phone || 'N/A'}`,
    `Division     : ${row.division || 'General Engineering Consultation'}`,
    `Subject      : ${row.subject || 'Website Enquiry'}`,
    `Date & Time  : ${formattedTime} IST`,
    `------------------------------------------------------`,
    `Message:`,
    `${row.message || 'No additional message provided.'}`,
    `======================================================`
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 650px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; background-color: #ffffff;">
      <div style="background-color: #0f172a; padding: 24px; color: #ffffff;">
        <p style="margin: 0 0 4px; font-size: 11px; font-weight: 700; color: #f97316; text-transform: uppercase; letter-spacing: 0.1em;">Direct Enquiry Notification</p>
        <h2 style="margin: 0; font-size: 22px; font-weight: 800; color: #ffffff; letter-spacing: -0.02em;">SANJANA STEEL CRAFT</h2>
        <p style="margin: 6px 0 0; font-size: 13px; color: #94a3b8;">New ${enquiryTypeLabel} lead received via website contact form</p>
      </div>

      <div style="padding: 24px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px; line-height: 1.5;">
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 10px 0; color: #64748b; width: 140px; font-weight: 600;">Customer Name</td>
            <td style="padding: 10px 0; color: #0f172a; font-weight: 700; font-size: 15px;">${row.name || 'N/A'}</td>
          </tr>
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 10px 0; color: #64748b; font-weight: 600;">Company / Org</td>
            <td style="padding: 10px 0; color: #0f172a; font-weight: 500;">${row.company || '<span style="color:#94a3b8">Not specified</span>'}</td>
          </tr>
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 10px 0; color: #64748b; font-weight: 600;">Email Address</td>
            <td style="padding: 10px 0; color: #0f172a;"><a href="mailto:${row.email}" style="color: #2563eb; text-decoration: none; font-weight: 600;">${row.email}</a></td>
          </tr>
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 10px 0; color: #64748b; font-weight: 600;">Phone Number</td>
            <td style="padding: 10px 0; color: #0f172a;"><a href="tel:${row.phone}" style="color: #0f172a; text-decoration: none; font-weight: 600;">${row.phone}</a></td>
          </tr>
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 10px 0; color: #64748b; font-weight: 600;">Division / Scope</td>
            <td style="padding: 10px 0; color: #0f172a; font-weight: 600;">
              <span style="display: inline-block; background-color: #fff7ed; color: #c2410c; padding: 2px 8px; border-radius: 4px; font-size: 13px; border: 1px solid #ffedd5;">${row.division || 'General Engineering Consultation'}</span>
            </td>
          </tr>
          <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 10px 0; color: #64748b; font-weight: 600;">Subject</td>
            <td style="padding: 10px 0; color: #0f172a; font-weight: 500;">${row.subject || 'Website Enquiry'}</td>
          </tr>
        </table>

        <div style="margin-top: 20px; padding: 16px 20px; background-color: #f8fafc; border-left: 4px solid #f97316; border-radius: 4px;">
          <p style="margin: 0 0 8px; font-size: 12px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.05em;">Customer Requirement / Message:</p>
          <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #1e293b; white-space: pre-wrap;">${row.message || 'No additional message provided.'}</p>
        </div>
      </div>

      <div style="padding: 14px 24px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; display: flex; justify-content: space-between;">
        <span>Submitted: ${formattedTime} IST</span>
        <span>Recipient: ${recipient}</span>
      </div>
    </div>
  `;

  // Write dispatch audit log to backend/logs/dispatched_enquiries.json so every single enquiry is tracked
  try {
    const logsDir = path.resolve('logs');
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }
    const logFile = path.join(logsDir, 'dispatched_enquiries.json');
    let logs = [];
    if (fs.existsSync(logFile)) {
      try {
        logs = JSON.parse(fs.readFileSync(logFile, 'utf8'));
      } catch (_) {
        logs = [];
      }
    }
    const logEntry = {
      timestamp: now.toISOString(),
      formattedTime,
      recipient,
      enquiry_type: row.enquiry_type,
      name: row.name,
      company: row.company,
      email: row.email,
      phone: row.phone,
      division: row.division,
      subject: row.subject,
      message: row.message
    };
    logs.unshift(logEntry);
    fs.writeFileSync(logFile, JSON.stringify(logs.slice(0, 500), null, 2), 'utf8');
    console.log(`[EMAIL DISPATCH LOGGED] Enquiry saved to ${logFile} for recipient: ${recipient}`);
  } catch (logErr) {
    console.warn('[EMAIL DISPATCH LOG WARN]', logErr.message);
  }

  // If live SMTP credentials are provided, send live email through nodemailer
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const isGmail = (process.env.SMTP_HOST || '').includes('gmail.com');
      const transportConfig = isGmail
        ? {
            service: 'gmail',
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
          }
        : {
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: Number(process.env.SMTP_PORT || 465),
            secure: String(process.env.SMTP_SECURE) === 'true',
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
          };

      const transporter = nodemailer.createTransport(transportConfig);
      await transporter.sendMail({
        from: mailFrom,
        to: recipient,
        replyTo: row.email,
        subject,
        text: textBody,
        html: htmlBody
      });
      console.log(`[EMAIL DISPATCH SUCCESS] Sent live notification to ${recipient} via SMTP`);
    } catch (smtpErr) {
      console.error(`[EMAIL DISPATCH SMTP ERROR] Could not dispatch to ${recipient}:`, smtpErr.message);
    }
  } else {
    console.log(`[EMAIL DISPATCH QUEUED] Recipient: ${recipient} (Live SMTP credentials not set in .env; entry successfully logged to dispatched_enquiries.json)`);
  }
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

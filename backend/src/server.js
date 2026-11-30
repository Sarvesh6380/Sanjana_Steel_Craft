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
const allowedOrigins = Array.from(new Set([
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'https://sanjanasteelcraft.in',
  'https://www.sanjanasteelcraft.in',
  'https://sanjanasteelcraftfrontend.vercel.app',
  ...(process.env.FRONTEND_ORIGIN || '').split(',').map(x => x.trim()).filter(Boolean)
]));
app.use(cors({ origin: allowedOrigins, credentials: true }));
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
  const smtpUser = process.env.SMTP_USER ? process.env.SMTP_USER.trim() : '';
  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const isGmail = smtpHost.includes('gmail.com') || smtpUser.includes('@gmail.com');

  // Anti-Spam: When sending via Gmail SMTP, the From address MUST match the authenticated SMTP_USER.
  // Using an unauthenticated domain causes SPF/DKIM failure and marks the email as spam/phishing.
  let mailFrom = process.env.MAIL_FROM?.trim();
  if (isGmail && smtpUser) {
    mailFrom = `"Sanjana Steel Craft" <${smtpUser}>`;
  } else if (!mailFrom) {
    mailFrom = smtpUser ? `"Sanjana Steel Craft" <${smtpUser}>` : '"Sanjana Steel Craft" <enquiry@sanjanasteelcraft.com>';
  }

  const cleanName = (row.name || 'Website Visitor').replace(/[\r\n]/g, '').trim();
  const cleanEmail = (row.email || '').replace(/[\r\n]/g, '').trim();
  const cleanPhone = (row.phone || 'Not provided').replace(/[\r\n]/g, '').trim();
  const cleanCompany = (row.company || 'Not Specified').replace(/[\r\n]/g, '').trim();
  const cleanDivision = (row.division || 'General Engineering Consultation').replace(/[\r\n]/g, '').trim();
  const cleanSubject = (row.subject || 'Website Consultation Request').replace(/[\r\n]/g, '').trim();
  const cleanMessage = (row.message || 'No additional message provided.').trim();
  const enquiryTypeLabel = (row.enquiry_type || 'contact').toLowerCase() === 'quote' ? 'Quote Request' : 'Contact Inquiry';

  // Anti-Spam: A clean, direct, unique subject breaks previous Bayesian spam clusters
  const refCode = Date.now().toString().slice(-4);
  const subject = `Inquiry from ${cleanName} - ${cleanDivision} (#${refCode})`;

  const now = new Date();
  const formattedTime = now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
  const senderDomain = smtpUser && smtpUser.includes('@') ? smtpUser.split('@')[1] : 'gmail.com';
  const messageId = `<inquiry.${Date.now()}.${Math.random().toString(36).substring(2, 9)}@${senderDomain}>`;

  const textBody = [
    `Hi Team,`,
    ``,
    `A new customer inquiry was submitted on the Sanjana Steel Craft website:`,
    ``,
    `Name: ${cleanName}`,
    `Company: ${cleanCompany}`,
    `Email: ${cleanEmail}`,
    `Phone: ${cleanPhone}`,
    `Division: ${cleanDivision}`,
    `Subject: ${cleanSubject}`,
    ``,
    `Project Details / Message:`,
    `${cleanMessage}`,
    ``,
    `Submitted on: ${formattedTime} IST`,
    `Ref ID: SSC-${refCode}`,
    ``,
    `You can reply directly to the customer at: ${cleanEmail}`
  ].join('\n');

  const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.5; color: #333333; margin: 0; padding: 16px;">
  <div style="max-width: 580px; margin: 0 auto; background: #ffffff; border: 1px solid #dddddd; border-radius: 6px; padding: 20px;">
    <h3 style="margin-top: 0; color: #1a1a1a; border-bottom: 2px solid #38054B; padding-bottom: 8px;">
      Sanjana Steel Craft &mdash; New Website Inquiry
    </h3>
    <p style="font-size: 14px; margin: 12px 0;">A new client message was received through the website contact desk:</p>
    
    <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 16px;">
      <tr>
        <td style="padding: 6px 0; width: 130px; font-weight: bold; color: #555555;">Name:</td>
        <td style="padding: 6px 0; color: #111111;">${cleanName}</td>
      </tr>
      <tr>
        <td style="padding: 6px 0; font-weight: bold; color: #555555;">Company:</td>
        <td style="padding: 6px 0; color: #111111;">${cleanCompany}</td>
      </tr>
      <tr>
        <td style="padding: 6px 0; font-weight: bold; color: #555555;">Email:</td>
        <td style="padding: 6px 0;"><a href="mailto:${cleanEmail}?subject=Re:%20Inquiry%20from%20Sanjana%20Steel%20Craft" style="color: #38054B; font-weight: bold; text-decoration: underline;">${cleanEmail}</a></td>
      </tr>
      <tr>
        <td style="padding: 6px 0; font-weight: bold; color: #555555;">Phone:</td>
        <td style="padding: 6px 0; color: #111111;">${cleanPhone}</td>
      </tr>
      <tr>
        <td style="padding: 6px 0; font-weight: bold; color: #555555;">Division:</td>
        <td style="padding: 6px 0; color: #111111; font-weight: bold;">${cleanDivision}</td>
      </tr>
      <tr>
        <td style="padding: 6px 0; font-weight: bold; color: #555555;">Subject:</td>
        <td style="padding: 6px 0; color: #111111;">${cleanSubject}</td>
      </tr>
    </table>

    <div style="background: #f7f7f7; border: 1px solid #e5e5e5; border-radius: 4px; padding: 12px; margin: 14px 0;">
      <p style="margin: 0 0 6px; font-size: 13px; font-weight: bold; color: #444444;">Customer Message:</p>
      <p style="margin: 0; font-size: 14px; color: #222222; white-space: pre-wrap;">${cleanMessage}</p>
    </div>

    <div style="margin-top: 16px; padding-top: 12px; border-top: 1px solid #eeeeee; font-size: 12px; color: #777777;">
      Received: ${formattedTime} IST &bull; Ref: SSC-${refCode}
      <br>
      To reply to the customer, click their email address above or compose an email to <a href="mailto:${cleanEmail}" style="color: #38054B;">${cleanEmail}</a>.
    </div>
  </div>
</body>
</html>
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
      name: cleanName,
      company: cleanCompany,
      email: cleanEmail,
      phone: cleanPhone,
      division: cleanDivision,
      subject: cleanSubject,
      message: cleanMessage
    };
    logs.unshift(logEntry);
    fs.writeFileSync(logFile, JSON.stringify(logs.slice(0, 500), null, 2), 'utf8');
    console.log(`[EMAIL DISPATCH LOGGED] Enquiry saved to ${logFile} for recipient: ${recipient}`);
  } catch (logErr) {
    console.warn('[EMAIL DISPATCH LOG WARN]', logErr.message);
  }

  // If RESEND_API_KEY is provided, send via Resend HTTPS API (Port 443 - never blocked by cloud firewalls)
  if (process.env.RESEND_API_KEY) {
    try {
      const resendFrom = process.env.RESEND_FROM || 'Sanjana Steel Craft <onboarding@resend.dev>';
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.RESEND_API_KEY.trim()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [recipient],
          reply_to: cleanEmail && cleanEmail.includes('@') ? cleanEmail : undefined,
          subject,
          text: textBody,
          html: htmlBody
        })
      });
      const resendData = await resendRes.json();
      if (resendRes.ok) {
        console.log(`[EMAIL DISPATCH SUCCESS] Sent via Resend HTTPS API to ${recipient} (id: ${resendData.id})`);
        return;
      } else {
        console.error(`[EMAIL DISPATCH RESEND ERROR]`, resendData);
      }
    } catch (resendErr) {
      console.error(`[EMAIL DISPATCH RESEND ERROR]`, resendErr.message);
    }
  }

  // If live SMTP credentials are provided, send live email through nodemailer
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const transportConfig = {
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT || 465),
        secure: String(process.env.SMTP_SECURE) !== 'false',
        auth: { user: process.env.SMTP_USER.trim(), pass: process.env.SMTP_PASS.trim() },
        connectionTimeout: 10000,
        greetingTimeout: 10000
      };

      const transporter = nodemailer.createTransport(transportConfig);

      const mailOptions = {
        from: mailFrom,
        to: recipient,
        subject,
        text: textBody,
        html: htmlBody,
        messageId,
        date: now,
        headers: {
          'X-Priority': '3',
          'Importance': 'Normal',
          'Auto-Submitted': 'auto-generated',
          'X-Auto-Response-Suppress': 'OOF, AutoReply',
          'X-Mailer': 'SanjanaSteelCraft-Web/1.0'
        }
      };

      // Anti-Spam: Do not set third-party replyTo on personal Gmail accounts as Gmail flags it as phishing/spoofing
      if (!isGmail && cleanEmail && cleanEmail.includes('@')) {
        mailOptions.replyTo = `"${cleanName}" <${cleanEmail}>`;
      }

      await transporter.sendMail(mailOptions);
      console.log(`[EMAIL DISPATCH SUCCESS] Sent live notification to ${recipient} from ${mailFrom} via SMTP`);
    } catch (smtpErr) {
      console.error(`[EMAIL DISPATCH SMTP ERROR] Could not dispatch to ${recipient}:`, smtpErr.message);
    }
  } else {
    console.log(`[EMAIL DISPATCH QUEUED] Recipient: ${recipient} (Live SMTP credentials not set in .env; entry successfully logged to dispatched_enquiries.json)`);
  }
}

app.get('/api/health', (_req,res)=>res.json({status:'ok',service:'Steelcraft API'}));

app.get('/api/test-email', async (req, res) => {
  const recipient = (process.env.ENQUIRY_TO || 'shravanipanchal1408@gmail.com').trim();
  const resendKey = process.env.RESEND_API_KEY ? process.env.RESEND_API_KEY.trim() : '';
  const smtpUser = process.env.SMTP_USER ? process.env.SMTP_USER.trim() : '';
  const smtpPass = process.env.SMTP_PASS ? process.env.SMTP_PASS.trim() : '';

  // 1. Test Resend HTTPS API if key is set
  if (resendKey) {
    try {
      const resendFrom = process.env.RESEND_FROM || 'Sanjana Steel Craft <onboarding@resend.dev>';
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [recipient],
          subject: `Diagnostic Test from Sanjana Steel Craft via Resend (#${Date.now().toString().slice(-4)})`,
          text: `Live test via Resend HTTPS API.\nRecipient: ${recipient}\nTimestamp: ${new Date().toISOString()}`,
          html: `<div style="font-family: Arial; padding: 20px; border: 1px solid #38054B; border-radius: 8px;">
            <h2 style="color: #38054B;">Resend HTTPS API Test Successful!</h2>
            <p>Emails from your website are delivering over HTTPS Port 443 with zero port-blocking risk.</p>
            <p><b>Recipient:</b> ${recipient}<br><b>Timestamp:</b> ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</p>
          </div>`
        })
      });
      const data = await resendRes.json();
      if (resendRes.ok) {
        return res.json({
          ok: true,
          method: 'Resend HTTPS API (Port 443)',
          message: `Email successfully delivered to ${recipient}!`,
          id: data.id,
          recipient
        });
      } else {
        return res.status(500).json({
          ok: false,
          method: 'Resend HTTPS API',
          error: data,
          recipient
        });
      }
    } catch (err) {
      return res.status(500).json({ ok: false, method: 'Resend HTTPS API', error: err.message });
    }
  }

  // 2. Test SMTP
  if (!smtpUser || !smtpPass) {
    return res.status(400).json({
      ok: false,
      error: 'Neither RESEND_API_KEY nor (SMTP_USER + SMTP_PASS) is configured on Render.',
      recipient
    });
  }

  const transportConfig = {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE) !== 'false',
    auth: { user: smtpUser, pass: smtpPass },
    connectionTimeout: 10000,
    greetingTimeout: 10000
  };

  try {
    const transporter = nodemailer.createTransport(transportConfig);
    await transporter.verify();

    const mailFrom = `"Sanjana Steel Craft" <${smtpUser}>`;
    const info = await transporter.sendMail({
      from: mailFrom,
      to: recipient,
      subject: `Diagnostic Live Test from Sanjana Steel Craft (#${Date.now().toString().slice(-4)})`,
      text: `Live test via SMTP.\nSender: ${smtpUser}\nRecipient: ${recipient}\nTimestamp: ${new Date().toISOString()}`,
      html: `<div style="font-family: Arial; padding: 20px; border: 1px solid #38054B; border-radius: 8px;">
        <h2 style="color: #38054B;">SMTP Live Test Successful!</h2>
        <p>This email confirms that direct SMTP on Render is operational.</p>
        <p><b>Sender:</b> ${smtpUser}<br><b>Recipient:</b> ${recipient}<br><b>Timestamp:</b> ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</p>
      </div>`
    });

    return res.json({
      ok: true,
      method: 'SMTP (Port 465 SSL)',
      message: `Test email successfully sent to ${recipient}!`,
      sender: smtpUser,
      recipient,
      messageId: info.messageId,
      response: info.response
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      method: 'SMTP (Port 465 SSL)',
      error: err.message,
      code: err.code,
      note: err.code === 'ETIMEDOUT' ? 'Render free tier blocks raw outbound SMTP ports (25, 465, 587). Using a free Resend API key (RESEND_API_KEY) connects over HTTPS (port 443) and delivers instantly.' : undefined,
      sender: smtpUser,
      recipient
    });
  }
});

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

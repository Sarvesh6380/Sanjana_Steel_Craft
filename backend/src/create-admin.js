import 'dotenv/config';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import bcrypt from 'bcryptjs';
import { createClient } from '@supabase/supabase-js';

const rl=readline.createInterface({input,output});
try{
  const email=(await rl.question('Admin email: ')).trim().toLowerCase();
  const password=await rl.question('Password (minimum 12 characters): ');
  const role=(await rl.question('Role (owner/admin/editor) [owner]: ')).trim()||'owner';
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Invalid email');
  if(password.length<12) throw new Error('Password must be at least 12 characters');
  if(!['owner','admin','editor'].includes(role)) throw new Error('Invalid role');
  const db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY);
  const password_hash=await bcrypt.hash(password,12);
  const {error}=await db.from('admins').upsert({email,password_hash,role,active:true},{onConflict:'email'});
  if(error) throw error;
  console.log(`Admin ${email} created/updated with role ${role}.`);
}catch(e){console.error(e.message);process.exitCode=1;}finally{rl.close();}

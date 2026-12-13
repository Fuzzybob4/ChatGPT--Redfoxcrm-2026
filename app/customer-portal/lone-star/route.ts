import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendEmail } from '@/lib/email/resend';
import { normalize,validEmail } from '@/lib/ls-client';
import { digest,secret,issueCode,strong,encodePassword,verifyPassword } from '@/lib/ls-password';
import { records,overview } from '@/lib/ls-accounts';
import { page } from '@/lib/ls-page';

export const runtime='nodejs';
export const dynamic='force-dynamic';
const headers={
  'Cache-Control':'private, no-store, max-age=0',
  'X-Robots-Tag':'noindex, nofollow',
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'no-referrer',
  'Content-Security-Policy':"default-src 'none'; style-src 'self'; script-src 'self'; connect-src 'self'; img-src 'self' https://www.lonestarlightingdisplays.com; form-action 'none'; base-uri 'none'; frame-ancestors 'none'"
};
const cookie='__Host-ls-client';
const seconds=8*60*60;
const until=(duration:number)=>new Date(Date.now()+duration*1000).toISOString();
function reply(data:object,status=200,token?:string){
  const res=NextResponse.json(data,{status,headers});
  if(token!==undefined)res.cookies.set(cookie,token,{httpOnly:true,secure:true,sameSite:'lax',path:'/',maxAge:token?seconds:0});
  return res;
}
export function GET(){
  return new Response(page,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
}
export async function POST(req:NextRequest){
  const origin=req.headers.get('origin');
  if(!origin || !['https://www.redfoxcrm.com','https://redfoxcrm.com'].includes(origin) ||
      origin!=='https://'+req.headers.get('host') || req.headers.get('content-type')?.split(';')[0]!=='application/json')return reply({},403);
  const invalid=()=>reply({message:'Check your details and try again.'},400);
  if(Number(req.headers.get('content-length'))>4096)return invalid();
  const body=await req.json().catch(()=>null);
  if(!body || typeof body.action!=='string')return invalid();
  const {action}=body;
  try{
    const db=createAdminClient();
    const session=req.cookies.get(cookie)?.value;
    const expired=()=>reply({},401,'');
    if(action==='logout'){
      if(session){
        const out=await db.from('ls_client_accounts').update({session_digest:null,session_until:null}).eq('session_digest',digest(session));
        if(out.error)throw Error();
      }
      return reply({},200,'');
    }
    if(action==='overview'){
      if(!session)return expired();
      const current=await db.from('ls_client_accounts').select('email,session_until')
        .eq('session_digest',digest(session)).gt('session_until',until(0)).maybeSingle();
      if(current.error)throw Error();
      if(!current.data)return expired();
      const accounts=await overview(db,current.data.email);
      if(!accounts)return expired();
      return reply({accounts,expires:current.data.session_until});
    }
    const email=typeof body.email==='string'?normalize(body.email):'';
    if(!validEmail(email)||!['request','reset','login'].includes(action))return invalid();
    const limit=async(key:string,max:number,window=900)=>{
      const check=await db.rpc('ls_client_attempt',{key_hash:digest(key),max_calls:max,window_seconds:window});
      if(check.error)throw Error();
      return check.data===true;
    };
    const ip=(req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-forwarded-for')||'unknown').split(',')[0].trim();
    if(!await limit('ip:'+ip,60)||!await limit(action+':'+email,action==='request'?3:10)||
        (action==='request'&&!await limit('code:'+email,1,60)))
      return reply({message:'Too many attempts. Please wait a few minutes before trying again.'},429);
    if(action==='request'){
      if((await records(db,email)).length){
        const code=issueCode();
        const saved=await db.from('ls_client_accounts').upsert({
          email,otp_digest:digest(email+':'+code),otp_until:until(900)
        },{onConflict:'email',defaultToNull:false});
        if(saved.error)throw Error();
        await sendEmail({to:email,fromName:'Lone Star Lighting Displays',subject:'Your Lone Star client verification code',
          html:'<h2>Lone Star Lighting Displays</h2><p>Enter this code on the client login page to set your password.</p><h2>'+code+'</h2><p>It expires in 15 minutes. Never share this code. If you didn’t request it, you can ignore this email.</p>'});
      }
      return reply({ok:true});
    }
    const password=body.password;
    if(typeof password!=='string'||!password||password.length>256)return invalid();
    if(action==='reset'){
      if(!strong(password))return reply({message:'Choose a password of at least 15 characters.'},400);
      const code=typeof body.code==='string'?body.code.trim().toUpperCase():'';
      const denied=()=>reply({message:'That code is invalid or expired. Check your latest email or request a new code.'},400);
      if(!/^[A-F0-9]{12}$/.test(code))return denied();
      const otp=digest(email+':'+code);
      const match=await db.from('ls_client_accounts').select('email').eq('email',email).eq('otp_digest',otp).gt('otp_until',until(0)).maybeSingle();
      if(match.error)throw Error();
      if(!match.data||!(await records(db,email)).length)return denied();
      const saved=await db.from('ls_client_accounts').update({password_digest:await encodePassword(password),
        session_digest:null,session_until:null,otp_digest:null,otp_until:null})
        .eq('email',email).eq('otp_digest',otp).gt('otp_until',until(0)).select('email').maybeSingle();
      if(saved.error)throw Error();
      return saved.data?reply({ok:true},200,''):denied();
    }
    const match=await db.from('ls_client_accounts').select('password_digest').eq('email',email).maybeSingle();
    if(match.error)throw Error();
    const hash=match.data?.password_digest;
    const denied=()=>reply({message:'Email or password incorrect, or access is inactive.'},401);
    if(!await verifyPassword(password,hash||null)||!hash||!(await records(db,email)).length)return denied();
    const token=secret();
    const saved=await db.from('ls_client_accounts').update({session_digest:digest(token),session_until:until(seconds)})
      .eq('email',email).eq('password_digest',hash).select('email').maybeSingle();
    if(saved.error)throw Error();
    return saved.data?reply({ok:true},200,token):denied();
  }catch{
    return reply({message:'We couldn’t complete that request. Try again or contact Lone Star.'},503);
  }
}

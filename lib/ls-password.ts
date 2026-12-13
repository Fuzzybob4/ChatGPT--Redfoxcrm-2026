import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

export const digest=(text:string)=>createHash('sha256').update(text).digest('hex');
export const secret=()=>randomBytes(32).toString('base64url');
export const issueCode=()=>randomBytes(12).toString('hex').slice(0,12).toUpperCase();
export const strong=(value:string)=>value.trim().length>=15 && value.length<=256;
const derive=(password:string,salt:string)=>new Promise<Buffer>((resolve,reject)=>{
  scrypt(password,salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024},(err,key)=>err?reject(err):resolve(key));
});
export async function encodePassword(value:string){
  const salt=secret();
  return ['v1',salt,(await derive(value,salt)).toString('hex')].join(':');
}
export async function verifyPassword(value:string,encoded:string|null){
  const [version,salt,hash]=(encoded||'').split(':');
  const actual=await derive(value,salt||'no-account');
  const wanted=Buffer.from(hash||'','hex');
  return version==='v1' && actual.length===wanted.length && timingSafeEqual(actual,wanted);
}

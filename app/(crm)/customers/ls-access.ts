'use server';
import { getCurrentOrg } from '@/lib/org';
import { createAdminClient } from '@/lib/supabase/admin';
import { LONE_STAR, normalize, validEmail } from '@/lib/ls-client';

export async function clientAccess(id:string, action:'read'|'allow'|'remove', expected:string) {
  const org=await getCurrentOrg();
  if(!org || org.orgId!==LONE_STAR || org.role!=='admin')return null;
  const db=createAdminClient();
  const {data:customer,error}=await db.from('customers').select('email').eq('org_id',LONE_STAR).eq('id',id).maybeSingle();
  if(error||!customer)throw Error('Customer unavailable');
  const email=normalize(customer.email||'');
  if(action==='allow'){
    if(!validEmail(email)||email!==normalize(expected))throw Error('Check customer email');
    const result=await db.from('ls_client_grants').upsert({customer_id:id,email,granted_by:org.userId,granted_at:new Date().toISOString()});
    if(result.error)throw Error('Access could not be enabled');
  }
  if(action==='remove'){
    const result=await db.from('ls_client_grants').delete().eq('customer_id',id);
    if(result.error)throw Error('Access could not be removed');
  }
  const grant=await db.from('ls_client_grants').select('email').eq('customer_id',id).maybeSingle();
  if(grant.error)throw Error('Access could not be checked');
  return {email,enabled:!!email&&grant.data?.email===email,hasGrant:!!grant.data};
}

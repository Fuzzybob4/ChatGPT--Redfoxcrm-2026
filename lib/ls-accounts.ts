import { createAdminClient } from '@/lib/supabase/admin';
import { LONE_STAR, normalize } from '@/lib/ls-client';

type DB=ReturnType<typeof createAdminClient>;

// The access grant AND the current customer email and tenant must all agree.
export async function records(db:DB,email:string){
  const grants=await db.from('ls_client_grants').select('customer_id').eq('email',email);
  if(grants.error)throw Error('Unavailable');
  const ids=grants.data.map(c=>c.customer_id);
  if(!ids.length)return [];
  const rows=await db.from('customers').select('id,email,full_name,property_manager_company,address,city,portal_access_token')
    .eq('org_id',LONE_STAR).in('id',ids);
  if(rows.error)throw Error('Unavailable');
  return rows.data.filter(r=>normalize(r.email||'')===email);
}

export async function overview(db:DB,email:string){
  const allowed=await records(db,email);
  if(!allowed.length)return null;
  const ids=allowed.map(c=>c.id);
  const [sites,jobs,bills,quotes]=await Promise.all([
    db.from('customer_properties').select('customer_id,id,property_name,address,city')
      .eq('org_id',LONE_STAR).in('customer_id',ids).eq('is_active',true).order('property_name'),
    db.from('scheduled_jobs').select('customer_id,property_id,job_type,scheduled_date,status')
      .eq('org_id',LONE_STAR).in('customer_id',ids).is('archived_at',null)
      .gte('scheduled_date',new Date().toLocaleDateString('sv-SE',{timeZone:'America/Chicago'}))
      .in('status',['scheduled','en_route','in_progress','en-route','in-progress']).order('scheduled_date'),
    db.from('invoices').select('customer_id,property_id,invoice_number,status,due_date')
      .eq('org_id',LONE_STAR).in('customer_id',ids).eq('archived',false).is('cancelled_at',null)
      .not('status','in','(draft,cancelled,void)').not('sent_at','is',null).order('created_at',{ascending:false}),
    db.from('estimates').select('customer_id,property_id,estimate_number,status,approval_token')
      .eq('org_id',LONE_STAR).in('customer_id',ids).is('archived_at',null).is('cancelled_at',null)
      .not('sent_at','is',null).in('status',['sent','viewed','approved','accepted','pending']).order('created_at',{ascending:false})
  ]);
  if(sites.error||jobs.error||bills.error||quotes.error)throw Error('Unavailable');
  return allowed.map(c=>{
    const locations=sites.data.filter(p=>p.customer_id===c.id);
    const address=(p:{address:string|null;city:string|null})=>[p.address,p.city].filter(Boolean).join(', ');
    const name=(id:string|null)=>{
      const p=locations.find(item=>item.id===id);
      return p?(p.property_name||address(p)):'';
    };
    return {
      title:c.property_manager_company||c.full_name||address(c)||'My account',
      properties:locations.length?locations.map(p=>({name:p.property_name||'Property',address:address(p)})):[{name:'Primary property',address:address(c)}],
      visits:jobs.data.filter(j=>j.customer_id===c.id).map(j=>({name:name(j.property_id),date:j.scheduled_date,type:j.job_type})),
      invoices:bills.data.filter(b=>b.customer_id===c.id).map(b=>({name:name(b.property_id),number:b.invoice_number,status:b.status})),
      proposals:quotes.data.filter(q=>q.customer_id===c.id).map(q=>({name:name(q.property_id),number:q.estimate_number,status:q.status,path:q.approval_token?'/estimate/'+encodeURIComponent(q.approval_token):null})),
      billing:c.portal_access_token?'/customer-portal/'+encodeURIComponent(c.portal_access_token):null,
    };
  });
}

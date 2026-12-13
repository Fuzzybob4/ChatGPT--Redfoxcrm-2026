'use client';
import { useEffect,useState } from 'react';
import { clientAccess } from '@/app/(crm)/customers/ls-access';
import { validEmail } from '@/lib/ls-client';
import { Button } from '@/components/ui/button';

export function ClientAccess({id,email}:{id:string,email?:string}){
  const [state,set]=useState<Awaited<ReturnType<typeof clientAccess>>>(null);
  const [busy,wait]=useState(false);
  const [error,fail]=useState(false);
  useEffect(()=>{
    let live=true;
    set(null);
    fail(false);
    clientAccess(id,'read','').then(r=>{if(live)set(r)}).catch(()=>{if(live)fail(true)});
    return ()=>{live=false};
  },[id,email]);
  async function change(allow:boolean){
    if(!state||busy)return;
    if(!confirm(allow?'Give '+state.email+' access to all properties, appointments, sent proposals and invoices on this customer record?':'Remove password access to this record? Previously shared links remain valid until separately replaced.'))return;
    wait(true);fail(false);
    try{set(await clientAccess(id,allow?'allow':'remove',state.email))}
    catch{fail(true)}finally{wait(false)}
  }
  if(!state&&!error)return null;
  return <section className="rounded-xl border bg-card p-5 space-y-3 text-sm">
    <h3 className="text-base font-semibold">Client login</h3>
    {state&&<>
      <p className="break-all">{state.enabled?'Enabled for ':'Off · '}{state.email||'Add an email address first'}</p>
      <p className="text-muted-foreground">Only enable a verified contact. This includes every property on this record. Records enabled for the same email appear together.</p>
      {!state.enabled&&<Button disabled={busy||!validEmail(state.email)} onClick={()=>change(true)}>Enable client login</Button>}
      {state.hasGrant&&<Button disabled={busy} variant="outline" onClick={()=>change(false)}>Remove client login</Button>}
      {state.enabled&&<p>Ask the client to choose “Set up or reset password” at <a className="underline" href="https://www.lonestarlightingdisplays.com/portal" target="_blank" rel="noreferrer">Lone Star’s portal</a>. No invitation is sent automatically.</p>}
    </>}
    {error&&<p role="alert">Could not confirm access. Refresh and verify the saved email.</p>}
  </section>
}

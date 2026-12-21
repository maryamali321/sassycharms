'use client';
import { useState } from 'react';

type Service={id:'database'|'images'|'email';name:string;purpose:string;configured:boolean};
type Result={status:'connected'|'configured'|'missing'|'failed';message:string;checkedAt?:string};
export default function ConnectionChecks({services}:{services:Service[]}) {
  const [results,setResults]=useState<Record<string,Result>>({});
  const [pending,setPending]=useState<Record<string,boolean>>({});
  async function check(id:string) {
    setPending(current=>({...current,[id]:true}));
    try {const response=await fetch('/api/admin/connections',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({provider:id})});const data=await response.json();if(!data.status)throw new Error(data.message || 'Check failed.');setResults(current=>({...current,[id]:data}));}
    catch(error){setResults(current=>({...current,[id]:{status:'failed',message:error instanceof Error?error.message:'Connection check failed. Please retry.'}}));}
    finally {setPending(current=>({...current,[id]:false}));}
  }
  return <div className="admin-connections-grid">{services.map(service=>{const result=results[service.id];return <section className="admin-card admin-connection-card" key={service.id}><div className="admin-connection-top"><span className="admin-connection-number">{service.id==='database'?'01':service.id==='images'?'02':'03'}</span><span className={`admin-connection-state ${result?.status || (service.configured?'configured':'missing')}`}>{pending[service.id]?'Checking…':result?.status==='connected'?'Connected':result?.status==='failed'?'Needs attention':result?.status==='missing' || !service.configured?'Not configured':'Not checked'}</span></div><h2>{service.name}</h2><p className="admin-lead">{service.purpose}</p><p className="admin-connection-result" role="status" aria-live="polite">{result?.message || (service.configured?'Settings are present. Run a check to verify connectivity.':'Add the required settings to .env.local, save and reload this page.')}</p>{result?.checkedAt&&<p className="admin-hint">Checked {new Date(result.checkedAt).toLocaleTimeString()}</p>}<button type="button" className="admin-btn-secondary" disabled={pending[service.id]} onClick={()=>check(service.id)}>{pending[service.id]?'Checking…':`Check ${service.name}`}</button></section>;})}</div>;
}

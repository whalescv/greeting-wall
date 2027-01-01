import {NextRequest} from 'next/server';
import {auth,clearSession,config,db,HttpError,isAdmin,rateLimit,readBody,requireAdmin,response,setSession,verifyOrigin} from '../../../lib/server';
import {EDITION,UUID,integer,publicGreeting,searchPattern,validateGreeting} from '../../../lib/validation.mjs';
// GW_AUTO_MODERATION_V1
import {moderationStatus} from '../../../lib/moderation.mjs';
export const runtime='nodejs';export const dynamic='force-dynamic';
type Ctx={params:Promise<{action:string[]}>};
const columns='id,recipient_name,message,is_anonymous,public_sender_name,card_template,is_featured,created_at';
const privateColumns='id,sender_name,recipient_name,message,is_anonymous,card_template,is_featured,approval_status,created_at,target,edition';
function safe(error:unknown){if(error instanceof HttpError)return response({error:error.message},error.status);console.error('Greeting route error',error instanceof Error?error.name:'unknown');return response({error:'The greeting service is temporarily unavailable. Please try again.'},503);}
export async function GET(req:NextRequest,ctx:Ctx){try{
    // GW_CHRISTMAS_SUSPENDED
    const segments = (await ctx.params).action;
    if (
      segments[0] === 'greetings' ||
      (segments[0] === 'admin' && segments[1] === 'greetings')
    ) {
      return response({
        error: 'The Christmas edition is currently closed.'
      }, 503);
    }
  const a=(await ctx.params).action;const q=req.nextUrl.searchParams;if(a[0]==='greetings'&&a.length<=2){const p=new URLSearchParams({select:columns,edition:'eq.'+EDITION,approval_status:'eq.approved'});if(a.length===2){if(!UUID.test(a[1]))throw new HttpError(404,'Greeting not found.');p.set('id','eq.'+a[1]);p.set('limit','1');const rows=await db('greetings?'+p);if(!rows?.length)throw new HttpError(404,'Greeting not found.');return response(publicGreeting(rows[0]));}const term=(q.get('q')||'').trim().normalize('NFC');if(term.length>100)throw new HttpError(400,'Search names must be 100 characters or fewer.');if(term)p.set('recipient_name','ilike.'+searchPattern(term));const filter=q.get('filter')||'all';if(!['all','latest','featured'].includes(filter))throw new HttpError(400,'Invalid filter.');if(filter==='featured')p.set('is_featured','eq.true');p.set('order',filter==='all'?'is_featured.desc,created_at.desc,id.desc':'created_at.desc,id.desc');const limit=integer(q.get('limit'),24,1,40),offset=integer(q.get('offset'),0,0,100000);p.set('offset',String(offset));p.set('limit',String(limit+1));const rows=await db('greetings?'+p);return response({items:rows.slice(0,limit).map(publicGreeting),hasMore:rows.length>limit});}if(a.join('/')==='admin/greetings'){config();await requireAdmin(req);const filter=q.get('filter')||'pending';if(!['all','pending','approved','rejected'].includes(filter))throw new HttpError(400,'Invalid filter.');const p=new URLSearchParams({select:privateColumns,edition:'eq.'+EDITION,order:'created_at.desc,id.desc',limit:'41',offset:String(integer(q.get('offset'),0,0,100000))});if(filter!=='all')p.set('approval_status','eq.'+filter);const rows=await db('greetings?'+p,{},true);return response({items:rows.slice(0,40),hasMore:rows.length>40});}throw new HttpError(404,'Not found.');}catch(e){return safe(e)}}
export async function POST(req:NextRequest,ctx:Ctx){try{
    // GW_CHRISTMAS_SUSPENDED
    const segments = (await ctx.params).action;
    if (
      segments[0] === 'greetings' ||
      (segments[0] === 'admin' && segments[1] === 'greetings')
    ) {
      return response({
        error: 'The Christmas edition is currently closed.'
      }, 503);
    }
  const path=(await ctx.params).action.join('/');verifyOrigin(req);config();const body=await readBody(req);if(path==='greetings'){let data;try{data=validateGreeting(body)}catch(e){throw new HttpError(400,(e as Error).message)}await rateLimit(req,'submit',6,60,300);const moderation=moderationStatus(data);await db('greetings',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({...data,approval_status:moderation,is_featured:false})},true);return response({ok:true,status:moderation},201);}if(path==='admin/login'){if(typeof body?.email!=='string'||typeof body?.password!=='string'||body.email.length>254||!body.password||body.password.length>200)throw new HttpError(400,'Enter your email and password.');await rateLimit(req,'login',8,15,100);const d=await auth('token?grant_type=password',{method:'POST',body:JSON.stringify({email:body.email.trim(),password:body.password})});if(!d?.user?.id||!d.access_token||!await isAdmin(d.user.id))throw new HttpError(403,'This account is not authorised to moderate greetings.');return setSession(response({ok:true}),d.access_token,Number(d.expires_in)||3600);}if(path==='admin/logout'){const token=req.cookies.get('gw_admin')?.value;if(token)try{await auth('logout?scope=local',{method:'POST'},token)}catch{}return clearSession(response({ok:true}));}throw new HttpError(404,'Not found.');}catch(e){return safe(e)}}
export async function PATCH(req:NextRequest,ctx:Ctx){try{
    // GW_CHRISTMAS_SUSPENDED
    const segments = (await ctx.params).action;
    if (
      segments[0] === 'greetings' ||
      (segments[0] === 'admin' && segments[1] === 'greetings')
    ) {
      return response({
        error: 'The Christmas edition is currently closed.'
      }, 503);
    }
  const a=(await ctx.params).action;verifyOrigin(req);if(a.length!==3||a[0]!=='admin'||a[1]!=='greetings'||!UUID.test(a[2]))throw new HttpError(404,'Not found.');await requireAdmin(req);const body=await readBody(req);const action=body?.action;if(!['approve','reject','feature','unfeature','delete'].includes(action))throw new HttpError(400,'Invalid moderation action.');const p=new URLSearchParams({id:'eq.'+a[2],edition:'eq.'+EDITION,select:'id'});let rows;if(action==='delete')rows=await db('greetings?'+p,{method:'DELETE',headers:{Prefer:'return=representation'}},true);else{const patch:Record<string,unknown>=action==='approve'?{approval_status:'approved'}:action==='reject'?{approval_status:'rejected',is_featured:false}:{is_featured:action==='feature'};if(action==='feature')p.set('approval_status','eq.approved');rows=await db('greetings?'+p,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify(patch)},true);}if(!rows?.length)throw new HttpError(404,'Greeting not found or action is no longer available.');return response({ok:true});}catch(e){return safe(e)}}

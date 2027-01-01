import {NextRequest} from 'next/server';
import {db,HttpError,requireAdmin,response,verifyOrigin,readBody} from '../../../../lib/server';
import {UUID} from '../../../../lib/validation.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
function fail(e:unknown){return e instanceof HttpError?response({error:e.message},e.status):response({error:'Could not complete this request.'},503)}
export async function GET(req:NextRequest){
 try{
  await requireAdmin(req);
  const q=req.nextUrl.searchParams,offset=Number(q.get('offset')||0);
  if(!Number.isSafeInteger(offset)||offset<0||offset>100000)throw new HttpError(400,'Invalid page.');
  const p=new URLSearchParams({select:'id,sender_name,recipient_name,message,is_anonymous,created_at,shared_at',order:'created_at.desc,id.desc',limit:'51',offset:String(offset)});
  const rows=await db('new_year_greetings?'+p,{},true);
  return response({items:rows.slice(0,50),hasMore:rows.length>50});
 }catch(e){return fail(e)}
}
export async function PATCH(req:NextRequest){
 try{
  verifyOrigin(req);await requireAdmin(req);const b=await readBody(req);
  if(typeof b?.id!=='string'||!UUID.test(b.id)||!['shared','unshared','delete'].includes(b.action))throw new HttpError(400,'Invalid action.');
  const p=new URLSearchParams({id:'eq.'+b.id,select:'id'});
  const opts:RequestInit=b.action==='delete'?{method:'DELETE'}:{method:'PATCH',body:JSON.stringify({shared_at:b.action==='shared'?new Date().toISOString():null})};
  const rows=await db('new_year_greetings?'+p,{...opts,headers:{Prefer:'return=representation'}},true);
  if(!rows?.length)throw new HttpError(404,'Message not found.');
  return response({ok:true});
 }catch(e){return fail(e)}
}

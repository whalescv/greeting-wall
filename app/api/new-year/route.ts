import {NextRequest} from 'next/server';
import {db,HttpError,rateLimit,readBody,response,verifyOrigin} from '../../../lib/server';
import {validateMessage} from '../../../public/new-year-rules.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function POST(req:NextRequest){
 try{
  verifyOrigin(req);
  const raw=await readBody(req);
  let data;
  try{data=validateMessage(raw)}catch(e){throw new HttpError(400,(e as Error).message)}
  await rateLimit(req,'new-year-submit',6,60,400);
  await db('new_year_greetings',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify(data)},true);
  return response({ok:true},201);
 }catch(e){return e instanceof HttpError?response({error:e.message},e.status):response({error:'Could not save your message. Please try again.'},503)}
}

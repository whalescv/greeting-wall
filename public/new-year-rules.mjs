export const MIN_WORDS=50, MAX_WORDS=150, MAX_CHARS=1200;
export function wordCount(text){return (String(text??'').match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:[’'-][\p{L}\p{N}][\p{L}\p{N}\p{M}]*)*/gu)||[]).length;}
export function validateMessage(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||raw.website)throw new Error('Invalid submission.');
 const clean=v=>typeof v==='string'?v.normalize('NFC').trim():'';
 const sender_name=clean(raw.sender_name),recipient_name=clean(raw.recipient_name),message=clean(raw.message);
 if(!sender_name||sender_name.length>70||/[\x00-\x1f]/.test(sender_name))throw new Error('Enter your name (up to 70 characters).');
 if(!recipient_name||recipient_name.length>100||/[\x00-\x1f]/.test(recipient_name))throw new Error('Enter who the message is for (up to 100 characters).');
 const n=wordCount(message);
 if(n<MIN_WORDS)throw new Error('Come on, you can do better. Write at least 50 words.');
 if(n>MAX_WORDS||message.length>MAX_CHARS)throw new Error('Keep your message within 150 words and 1,200 characters.');
 if(/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(message)||message.split(/\r?\n/).length>12)throw new Error('Use plain text and no more than 12 lines.');
 if(typeof raw.is_anonymous!=='boolean'||raw.consent!==true)throw new Error('Please confirm the sharing notice.');
 return {sender_name,recipient_name,message,is_anonymous:raw.is_anonymous};
}

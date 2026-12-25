export const EDITION:string,FAMILY:string,TEMPLATES:string[],UUID:RegExp;
export function validateGreeting(value:unknown):{sender_name:string,recipient_name:string,message:string,is_anonymous:boolean,card_template:string,target:string,edition:string};
export function publicGreeting(row:Record<string,unknown>):Record<string,unknown>;
export function integer(v:unknown,fallback:number,min:number,max:number):number;
export function searchPattern(q:string):string;

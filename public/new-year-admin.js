import {drawNewYearCard,cardBlob,cardDesigns} from './new-year-card.js?v=2';
import {wordCount} from './new-year-rules.mjs';
const $=s=>document.querySelector(s), notice=$('#notice'),dashboard=$('#dashboard'),login=$('#login'),dialog=$('#card-dialog'),canvas=$('#card');let offset=0,selected=null,rendered=false,version=0,cardVersion=0,design='gold';
async function api(url,method='GET',body){const r=await fetch(url,{method,cache:'no-store',headers:body?{'Content-Type':'application/json'}:{},...(body?{body:JSON.stringify(body)}:{})});const d=await r.json();if(!r.ok){const e=new Error(d.error||'Request failed.');e.status=r.status;throw e;}return d;}
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function button(text,fn,cls='secondary'){const b=el('button',text,cls);b.type='button';b.onclick=fn;return b;}
function showLogin(){version++;offset=0;dashboard.hidden=true;login.hidden=false;$('#messages').replaceChildren();selected=null;if(dialog.open)dialog.close();}
async function load(){const v=++version;notice.textContent='Loading messages…';try{const d=await api('/api/new-year/admin?offset='+offset);if(v!==version)return;login.hidden=true;dashboard.hidden=false;notice.textContent='';const root=$('#messages');root.replaceChildren();if(!d.items.length)root.append(el('p','No messages to see yet.'));for(const g of d.items){const a=el('article',undefined,'entry');a.append(el('h3',g.recipient_name),el('p',`From: ${g.sender_name}${g.is_anonymous?' (anonymous on card)':''} · ${wordCount(g.message)} words · ${new Date(g.created_at).toLocaleString()} · ${g.shared_at?'Marked shared':'Not shared'}`,'meta'),el('p',g.message,'body'));const tools=el('div',undefined,'tools');tools.append(button('Generate card',()=>preview(g),'primary'),button(g.shared_at?'Mark unshared':'Mark shared',()=>change(g,g.shared_at?'unshared':'shared')),button('Delete',()=>{if(confirm('Permanently delete this message?'))change(g,'delete');},'secondary delete'));a.append(tools);root.append(a);}$('#prev').disabled=offset===0;$('#next').disabled=!d.hasMore;$('#page-info').textContent=`Page ${offset/50+1} · ${d.items.length} messages`;}catch(e){if(v!==version)return;if(e.status===401||e.status===403){showLogin();notice.textContent='Sign in with your existing Greeting Wall administrator account.';}else notice.textContent=e.message;}}
async function change(g,action){try{await api('/api/new-year/admin','PATCH',{id:g.id,action});await load();}catch(e){notice.textContent=e.message;if(e.status===401||e.status===403)showLogin();}}
$('#login-form').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,b=f.querySelector('button');b.disabled=true;try{await api('/api/admin/login','POST',Object.fromEntries(new FormData(f)));f.reset();await load();}catch(e){notice.textContent=e.message;}finally{b.disabled=false;}};
$('#logout').onclick=async()=>{try{await api('/api/admin/logout','POST',{});showLogin();notice.textContent='Signed out.';}catch(e){notice.textContent=e.message;}};$('#refresh').onclick=load;$('#prev').onclick=()=>{offset=Math.max(0,offset-50);load();};$('#next').onclick=()=>{offset+=50;load();};
const choices=$('#design-choices');
for(const [key,t] of Object.entries(cardDesigns)){
 const b=button(t.name,()=>{design=key;refreshCard();},'design-choice');
 b.dataset.design=key;b.setAttribute('aria-pressed','false');
 const dot=el('span',undefined,'design-dot');dot.style.background=t.swatch;dot.setAttribute('aria-hidden','true');b.prepend(dot);choices.append(b);
}
async function preview(g){selected=g;canvas.width=1;canvas.height=1;if(!dialog.open)dialog.showModal();await refreshCard();}
async function refreshCard(){
 if(!selected||!dialog.open)return;
 const g=selected,key=design,v=++cardVersion;
 rendered=false;$('#download').disabled=true;$('#share').disabled=true;
 for(const b of choices.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.design===key));
 $('#card-note').textContent='Preparing '+cardDesigns[key].name+'…';
 try{const temp=document.createElement('canvas');await drawNewYearCard(temp,g,key);if(v!==cardVersion||selected!==g||!dialog.open)return;canvas.width=temp.width;canvas.height=temp.height;canvas.getContext('2d').drawImage(temp,0,0);rendered=true;$('#download').disabled=false;$('#share').disabled=false;$('#card-note').textContent=cardDesigns[key].name+' · Ready to share or download.';}catch(e){if(v===cardVersion)$('#card-note').textContent='Could not render the card. Check that the logo and fonts can load.';}
}
$('#close-card').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{++cardVersion;selected=null;rendered=false;});
function fileName(g){return 'word-sanctuary-2027-'+g.recipient_name.replace(/[^a-z0-9]+/gi,'-').slice(0,45)+'-'+design+'.png';}
async function download(){if(!rendered||!selected)return;try{const name=fileName(selected),blob=await cardBlob(canvas),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);$('#card-note').textContent='Image downloaded. You can send it through WhatsApp.';}catch(e){$('#card-note').textContent=e.message;}}
$('#download').onclick=download;$('#share').onclick=async()=>{if(!rendered||!selected)return;try{const file=new File([await cardBlob(canvas)],fileName(selected),{type:'image/png'});if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Happy New Year 2027'});$('#card-note').textContent='Share action completed. Mark the message shared once delivered.';}else await download();}catch(e){if(e.name!=='AbortError')$('#card-note').textContent='Sharing unavailable. Use Download PNG instead.';}};
load();

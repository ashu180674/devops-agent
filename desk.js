const el=id=>document.getElementById(id), value=id=>el(id).value.trim()
const fields=['person','places','boards','facts']
for(const id of fields) el(id).value=localStorage.getItem(id)??value(id)
function save(){for(const id of fields)localStorage.setItem(id,value(id))}
function historyView(){
 el('historyLog').textContent=Object.keys(localStorage).filter(k=>k.startsWith('job:')).map(k=>localStorage[k]+' '+k.slice(4)).join('\n')
}
historyView()
const encode=s=>btoa(s).replace(/.{76}/g,'$&\r\n').trim()
async function send(to,subject,body,file,key){
 if(!chrome.runtime.getManifest().oauth2)throw Error('Configure Gmail first. See README.')
 const {token}=await chrome.identity.getAuthToken({interactive:true})
 const bytes=new Uint8Array(await file.arrayBuffer())
 if(new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')throw Error('Invalid PDF')
 let data=''
 for(let i=0;i<bytes.length;i+=8192)data+=String.fromCharCode(...bytes.subarray(i,i+8192))
 const boundary=crypto.randomUUID()
 const mime=['To: '+to,'Subject: '+encodeSubject(subject),'MIME-Version: 1.0','Content-Type: multipart/mixed; boundary="'+boundary+'"','','--'+boundary,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',encode(unescape(encodeURIComponent(body))),'--'+boundary,'Content-Type: application/pdf','Content-Disposition: attachment; filename="resume.pdf"','Content-Transfer-Encoding: base64','',encode(data),'--'+boundary+'--'].join('\r\n')
 const raw=btoa(mime).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 if(localStorage[key])throw Error('Already recorded')
 localStorage[key]='Check Gmail before retrying'
 historyView()
 const res=await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({raw})})
 if(!res.ok){localStorage.removeItem(key);historyView();throw Error('Gmail rejected request '+res.status)}
 localStorage[key]='Sent '+new Date().toISOString()
 historyView()
}
function card(j,name){
 const key='job:'+(j.id||j.url.split('#')[0])
 if(localStorage[key]||!j.url.startsWith('https://'))return
 const c=document.createElement('article')
 function put(tag,text){const n=document.createElement(tag);n.textContent=text;c.append(n);return n}
 put('h2',j.title+' · '+j.company)
 put('p',j.location+' · '+(j.skills.join(', ')||'No matching evidence'))
 if(!j.demo){const a=put('a','Review posting and apply on employer site ↗');a.href=j.url;a.target='_blank';a.rel='noopener noreferrer'}
 const details=put('details','')
 details.append(Object.assign(document.createElement('summary'),{textContent:'Job description'}),document.createTextNode(j.body))
 if(j.proof&&name){
 const referral=put('p',`Hi, I saw the ${j.title} opening at ${j.company}. ${j.proof} Would you be open to taking a look at my résumé and considering a referral? ${j.url}`)
 put('button','Copy referral note').onclick=()=>navigator.clipboard.writeText(referral.textContent)
 const subject=put('textarea','Application for '+j.title+' - '+name)
 subject.rows=1
 const body=put('textarea',`Hi ${j.company} hiring team,

I'm applying for the ${j.title} role. ${j.proof}

I've attached my résumé. I'd be happy to walk you through that work and how it could help your team.

Best,
${name}`)
 body.rows=9
 if(j.demo)return
 const to=put('input','');to.placeholder='Application email'
 const b=put('button','Send via Gmail with PDF')
 const msg=put('div','')
 b.onclick=async()=>{
 const file=el('cv').files[0],address=to.value.trim(),s=subject.value.trim(),message=body.value.trim()
 if(!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(address)||!file||file.size>8000000||!message||!s||/[\r\n]/.test(s)||s.length>250){msg.textContent='Check email, single-line subject, message and PDF (max 8 MB).';return}
 if(!confirm('Send '+file.name+' to '+address+' for '+j.company+'?'))return
 b.disabled=true
 try{await navigator.locks.request(key,()=>send(address,s,message,file,key));c.remove()}
 catch(e){msg.textContent=e.message;b.disabled=false}
 }
 }
 if(!j.demo)put('button','Mark applied elsewhere').onclick=()=>{if(!localStorage[key])localStorage[key]='Manual '+new Date().toISOString();historyView();c.remove()}
 document.querySelector('main').append(c)
}
function reset(){document.querySelector('main').replaceChildren();el('status').textContent=''}
el('demo').onclick=()=>{
 reset()
 card(match({demo:true,title:'DevOps Engineer',company:'Example Labs',location:'Fictional example',url:'https://example.org/jobs',body:'Manage Terraform infrastructure on AWS.'},'Terraform,AWS | I moved our AWS network configuration into Terraform so teammates could review changes before deployment.',''),'Example Candidate')
}
el('add').onclick=()=>{
 save()
 if(!/^https:\/\//.test(value('url'))||!value('company')||!value('role')){el('status').textContent='Enter company, title and HTTPS URL.';return}
 card(match({manual:true,title:value('role'),url:value('url'),body:value('description'),company:value('company'),location:'Manual'},value('facts'),''),value('person'))
}
el('scan').onclick=async()=>{
 save();reset();el('scan').disabled=true
 const jobs=[],errors=[]
 for(const board of new Set(value('boards').split(',').map(x=>x.trim()).filter(Boolean))){
 try{
 if(!/^[\w-]+$/.test(board))throw Error('Invalid board ID')
 const res=await fetch('https://boards-api.greenhouse.io/v1/boards/'+board+'/jobs?content=true',{signal:AbortSignal.timeout(15000)})
 if(!res.ok)throw Error('HTTP '+res.status)
 for(const item of (await res.json()).jobs){
 const body=(item.content||'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ')
 const j=match({title:item.title,company:item.company_name||board,location:item.location.name,body,url:item.absolute_url,id:board+'/'+item.id},value('facts'),value('places'))
 if(j)jobs.push(j)
 }
 }catch(e){errors.push(board+' '+e.message)}
 }
 jobs.sort((a,b)=>b.skills.length-a.skills.length).forEach(j=>card(j,value('person')))
 el('status').textContent=[document.querySelectorAll('article').length+' roles shown. Drafts require your name and matching evidence.',...errors].join('\n')
 el('scan').disabled=false
}
function encodeSubject(subject){
 if(/^[ -~]+$/.test(subject))return subject
 return subject.match(/.{1,10}/gu).map(part=>'=?UTF-8?B?'+btoa(unescape(encodeURIComponent(part)))+'?=').join('\r\n ')
}

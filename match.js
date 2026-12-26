function match(job,facts,places){
 const location=places.toLowerCase().split(',').map(x=>x.trim()).filter(Boolean)
 if(!job.manual && (!/\b(devops|sre|site reliability|platform engineer\w*|cloud engineer\w*|infrastructure engineer\w*)\b/i.test(job.title) ||
 (location.length&&!location.some(x=>job.location.toLowerCase().includes(x))))) return null
 const words=(' '+(job.title+' '+job.body).toLowerCase().replace(/[^a-z0-9+#]+/g,' ')+' ')
 const evidence=facts.split('\n').flatMap(line=>{
 const [tags,...rest]=line.split('|'), sentence=rest.join('|').trim()
 const hits=tags.split(',').map(t=>t.toLowerCase().replace(/[^a-z0-9+#]+/g,' ').trim()).filter(t=>t&&words.includes(' '+t+' '))
 return sentence&&hits.length?[{hits,sentence}]:[]
 }).sort((a,b)=>b.hits.length-a.hits.length)
 return {...job,skills:[...new Set(evidence.flatMap(e=>e.hits))],proof:evidence[0]?.sentence||''}
}

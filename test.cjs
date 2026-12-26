const fs=require('fs'),assert=require('assert/strict'),vm=require('vm')
const mock={value:'',append(){},replaceChildren(){}}
let sent
const ctx={document:{getElementById:()=>mock,querySelector:()=>mock},localStorage:{getItem(){}},chrome:{runtime:{getManifest:()=>({oauth2:true})},identity:{getAuthToken:async()=>({token:'test'})}},fetch:async(url,params)=>{sent=Buffer.from(JSON.parse(params.body).raw,'base64url').toString();return {ok:true}},btoa,TextDecoder,crypto:require('crypto').webcrypto}
vm.runInNewContext(fs.readFileSync('match.js','utf8')+'\n'+fs.readFileSync('desk.js','utf8'),ctx)
const job={title:'SRE',body:'AWS Terraform ongoing',location:'India'}
const facts='Go | Wrong\nAWS,Terraform | Correct'
assert.equal(ctx.match(job,facts,'India').proof,'Correct')
assert.equal(ctx.match(job,facts,'London'),null)
assert.equal(ctx.match({...job,title:'Designer'},facts,''),null)
for(const path of process.argv.slice(2)){
const jobs=JSON.parse(fs.readFileSync(path)).jobs
console.log(jobs[0].company_name,jobs.length,jobs.filter(j=>ctx.match({...j,location:j.location.name,body:j.content},facts,'')).length)
}
async function test(){
const args=['jobs@example.org','Test','Hello',new Blob(['%PDF-test']),'job:1']
await ctx.send(...args)
assert(sent.includes('To: jobs@example.org')&&sent.includes(btoa('%PDF-test'))&&sent.includes(btoa('Hello')))
await assert.rejects(ctx.send(...args),/Already recorded/)
console.log('Passed')
}
test()

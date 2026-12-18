import {publish} from '../scripts/publish.mjs';
import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const testEnv={GITHUB_REF:'refs/heads/main',GITHUB_SHA:'a'.repeat(40),CLOUDFLARE_ACCOUNT_ID:'c'.repeat(32),CLOUDFLARE_API_TOKEN:'fake-for-test'};
const project={name:'canela-il',subdomain:'canela-il.pages.dev',production_branch:'production'};
const mock=(config=project,stale=false)=>async (address,options)=>{
  const url=new URL(address);
  if(url.hostname==='api.cloudflare.com'){
    assert.equal(url.pathname,'/client/v4/accounts/'+testEnv.CLOUDFLARE_ACCOUNT_ID+'/pages/projects/canela-il');
    assert.equal(options.headers.Authorization,'Bearer '+testEnv.CLOUDFLARE_API_TOKEN);
    return Response.json({success:true,result:config});
  }
  assert.equal(url.origin,'https://canela-il.pages.dev');
  assert.equal(options.headers,undefined);
  return new Response(stale && url.pathname==='/release.txt'?'stale':readFileSync('dist'+url.pathname+(url.pathname.endsWith('/')?'index.html':'')));
};
const calls=[];
const record=(bin,args)=>calls.push([bin,...args]);
const noWait=async()=>{};
await assert.rejects(publish({...testEnv,GITHUB_REF:'refs/heads/test'},mock(),record,noWait,()=>{}));
await assert.rejects(publish({...testEnv,CLOUDFLARE_API_TOKEN:''},mock(),record,noWait,()=>{}));
await assert.rejects(publish(testEnv,mock({...project,subdomain:'other.pages.dev'}),record,noWait,()=>{}));
await assert.rejects(publish(testEnv,async()=>new Response(null,{status:403}),record,noWait,()=>{}));
assert.equal(calls.length,0);
await publish(testEnv,mock(),record,noWait,()=>{});
assert.equal(calls.length,1);
assert.equal(calls[0][calls[0].indexOf('--branch')+1],project.production_branch);
assert.equal(calls[0][calls[0].indexOf('--project-name')+1],'canela-il');
assert.equal(calls[0].includes(testEnv.CLOUDFLARE_API_TOKEN),false);
await assert.rejects(publish(testEnv,mock(project,true),record,noWait,()=>{}),/public files/);
assert.equal(existsSync('dist/release.txt'),false);
console.log('Deployment simulation OK. No upload performed.');

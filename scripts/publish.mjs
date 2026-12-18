// Deploy only to the existing Canela Pages project, independent of its Cloudflare branch name.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import {randomUUID} from 'node:crypto';
import { setTimeout as wait } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const project='canela-il';
const domain=project+'.pages.dev';

export async function publish(env, request, run, pause=wait, log=console.log) {
  const {CLOUDFLARE_ACCOUNT_ID:id,CLOUDFLARE_API_TOKEN:token,GITHUB_SHA:sha}=env;
  assert.equal(env.GITHUB_REF,'refs/heads/main','Deployments are limited to main');
  assert.match(sha || '',/^[0-9a-f]{40}$/);
  if(!/^[0-9a-f]{32}$/.test(id || '') || !token?.trim()){
    throw new Error('Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN in repository Actions secrets.');
  }
  const response=await request('https://api.cloudflare.com/client/v4/accounts/'+id+'/pages/projects/'+project, {
    redirect:'error',headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(20000)
  });
  if(!response.ok)throw new Error('Cannot read Canela Pages project. Check account and Pages Edit permission. HTTP '+response.status);
  const {success,result}=await response.json();
  assert.ok(success && result?.name===project && result.subdomain===domain,'Unexpected Pages project');
  const branch=result.production_branch;
  assert.ok(typeof branch==='string' && branch.trim() && !branch.startsWith('-'),'Missing production branch');
  // A new marker differentiates an asset-only update from a cached production page.
  const release=randomUUID();
  writeFileSync('dist/release.txt',release+'\n',{flag:'wx'});
  try {
    log('Publishing to https://'+domain);
    run('./node_modules/.bin/wrangler',['pages','deploy','dist','--project-name',project,
      '--branch',branch,'--commit-hash',sha,'--commit-message','Canela '+sha.slice(0,12)],
      {env,stdio:'inherit',timeout:240000});

    const pages=['','he/','bon/','he/bon/','prices.js','shop.js','release.txt'];
    const expected=pages.map(path=>readFileSync('dist/'+(path.endsWith('/')||!path?path+'index.html':path)));
    for(let attempt=1;attempt<=8;attempt++){
      const passed=await Promise.all(pages.map(async(path,index)=>{
        try{
          const res=await request('https://'+domain+'/'+path+'?release='+release+'-'+attempt,{
            redirect:'error',signal:AbortSignal.timeout(10000),cache:'no-store'
          });
          return res.ok && expected[index].equals(Buffer.from(await res.arrayBuffer()));
        }catch{return false;}
      }));
      if(passed.every(Boolean)){
        log('Verified release '+release+', Arabic, Hebrew, tickets and cart at https://'+domain);
        return;
      }
      if(attempt<8)await pause(5000);
    }
    throw new Error('Deployment submitted but public files could not be confirmed. Check Pages deployment status.');
  } finally {
    unlinkSync('dist/release.txt');
  }
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  await publish(process.env,fetch,execFileSync);
}

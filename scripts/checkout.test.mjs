import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {execFileSync,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const root=fileURLToPath(new URL('../',import.meta.url)),folder='skills/chadian-video';
const options={encoding:'utf8',windowsHide:true,timeout:60000,stdio:['ignore','pipe','pipe']};
const sha=b=>createHash('sha256').update(b).digest('hex');
function fingerprint(at){
 const files=fs.readdirSync(at,{recursive:true}).filter(n=>n!=='version.sha256'&&fs.statSync(path.join(at,n)).isFile()).map(n=>n.replaceAll('\\','/')).sort();
 const value=sha(files.map(n=>sha(fs.readFileSync(path.join(at,n)))+'  '+n+'\n').join(''))+'\n';
 fs.writeFileSync(path.join(at,'version.sha256'),value);return value;
}
// Test-only transport. All fetches point at a disposable local repository.
// Both Git trees, status checks, FF merge and the re-read use real commands.
function fixture(){
 const cp=require('node:child_process'),orig=cp.execFileSync;
 cp.execFileSync=(app,args,opts)=>{
  if(app==='gh')return JSON.stringify({content:Buffer.from(process.env.EXPECTED).toString('base64')});
  if(app===process.execPath)return orig(app,args,opts);
  if(app!=='git')throw Error('Unexpected network call');
  if(args.includes('fetch')){
   args=args.map(n=>n===process.env.UPSTREAM?process.env.FIXTURE:n);
   if(!args.includes(process.env.FIXTURE))throw Error('Fixture remote required');
   opts={...opts,env:{...opts.env,GIT_ALLOW_PROTOCOL:'file'}};
  }
  if(process.env.CHANGED==='1'&&args.at(-1)==='FETCH_HEAD')return 'a'.repeat(40);
  return orig(app,args,opts);
 };
 require('node:module').syncBuiltinESMExports();
}
test('checkout update stays outside the tree, refuses edits and head races, reads the new section',()=>{
 const tmp=fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()),'checkout-test-'));
 const source=path.join(tmp,'source'),dest=path.join(source,folder),remote=path.join(tmp,'fixture');
 const git=(wd,...args)=>execFileSync('git',['-c','core.autocrlf=false','-c','core.hooksPath='+path.join(tmp,'no-hooks'),'-C',wd,...args],options).trim();
 const commit=()=>{git(remote,'add','--all');git(remote,'-c','user.name=Fixture','-c','user.email=test@example.invalid','commit','--no-gpg-sign','-qm','fixture')};
 const stub=path.join(tmp,'transport.cjs');
 try{
  fs.writeFileSync(stub,'('+fixture.toString()+')();');
  const payload=path.join(remote,folder);fs.cpSync(path.join(root,folder),payload,{recursive:true});
  git(remote,'init','-q','--template=','-b','main');commit();
  git(tmp,'clone','--no-local','--quiet',remote,source);
  const check=path.join(dest,'check.mjs'),code=fs.readFileSync(check,'utf8');
  const upstream='https://github.com/'+code.match(/const repo='([^']+)'/)[1]+'.git';
  git(source,'remote','set-url','origin',upstream);
  const old=git(source,'rev-parse','HEAD');
  const ref=fs.readdirSync(payload,{recursive:true}).find(n=>n.endsWith('/剪辑口播与成片交接.md')||n.endsWith('\\剪辑口播与成片交接.md'));assert.ok(ref);
  for(const n of [ref,'check.mjs']){
   const f=path.join(payload,n);fs.writeFileSync(f,fs.readFileSync(f,'utf8').replaceAll('PR 字幕样式与复开','新版测试章节'));
  }
  const expected=fingerprint(payload);commit();
  const run=(changed=false)=>spawnSync(process.execPath,['--require',stub,check,'style'],{...options,cwd:tmp,env:{...process.env,EXPECTED:expected,FIXTURE:pathToFileURL(remote).href,UPSTREAM:upstream,CHANGED:changed?'1':'0'}});
  const noResidue=()=>{
   assert.equal(git(source,'status','--porcelain','--untracked-files=all'),'');
   for(const dir of [source,path.dirname(dest)])assert(!fs.existsSync(path.join(dir,'.chadian-video-backups')));
  };
  noResidue();
  const user=path.join(source,'notes.txt');fs.writeFileSync(user,'handmade');
  const dirty=run();assert.equal(dirty.status,1);assert.match(dirty.stderr,/\[git\]/);
  assert.equal(fs.readFileSync(user,'utf8'),'handmade');assert.equal(git(source,'rev-parse','HEAD'),old);
  fs.renameSync(user,path.join(tmp,'saved-notes'));noResidue();
  const race=run(true);assert.equal(race.status,1);assert.match(race.stderr,/\[source\]/);
  assert.equal(git(source,'rev-parse','HEAD'),old);noResidue();
  const clean=run();assert.equal(clean.status,0,clean.stderr);assert.ok(clean.stdout.startsWith('updated '+expected.slice(0,10)));assert.match(clean.stdout,/新版测试章节/);
  assert.equal(fs.readFileSync(path.join(dest,'version.sha256'),'utf8'),expected);
  assert.equal(git(source,'rev-parse','HEAD'),git(remote,'rev-parse','HEAD'));noResidue();
 }finally{
  if(path.dirname(tmp)===fs.realpathSync(os.tmpdir())&&path.basename(tmp).startsWith('checkout-test-')&&!fs.lstatSync(tmp).isSymbolicLink())fs.rmSync(tmp,{recursive:true,force:true,maxRetries:3});
 }
});

// No GitHub client. Stub only the subprocess transport and observe the two fixed public paths.
function noClient(){
 const cp=require('node:child_process'),fs=require('node:fs');
 cp.execFileSync=(app,args)=>{
  if(app==='gh')throw Object.assign(Error('no client'),{code:'ENOENT'});
  if(app!=='curl')throw Error('no other transport');
  const url=args.at(-1);
  fs.appendFileSync(process.env.PROBE_LOG,url+'\n');
  if(url.startsWith('https://api.github.com/')){
   if(process.env.MODE==='unavailable')throw Error('network');
   return JSON.stringify({content:Buffer.from(process.env.MODE==='malformed'?'invalid':process.env.HASH).toString('base64')});
  }
  if(url.startsWith('https://raw.githubusercontent.com/'))return process.env.HASH;
  throw Error('unknown source');
 };
 require('node:module').syncBuiltinESMExports();
}
test('public API when gh is missing, raw path on transport failure, no anonymous private request',()=>{
 const tmp=fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()),'video-api-'));
 try{
  const script=path.join(tmp,'fixture.cjs'),dir=path.join(root,folder),check=path.join(dir,'check.mjs');
  const hash=fs.readFileSync(path.join(dir,'version.sha256'),'utf8').trim();
  const repo=fs.readFileSync(check,'utf8').match(/const repo='([^']+)'/)[1];
  const api='https://api.github.com/repos/'+repo+'/contents/'+folder+'/version.sha256?ref=main';
  const raw='https://raw.githubusercontent.com/'+repo+'/main/'+folder+'/version.sha256';
  fs.writeFileSync(script,'('+noClient.toString()+')()');
  for(const mode of ['available','unavailable','malformed']){
   const log=path.join(tmp,mode+'.txt');fs.writeFileSync(log,'');
   const r=spawnSync(process.execPath,['--require',script,check,'--check'],{...options,cwd:tmp,env:{...process.env,PROBE_LOG:log,HASH:hash,MODE:mode}});
   const requests=fs.readFileSync(log,'utf8').trim().split('\n').filter(Boolean);
   if(folder.startsWith('dist/')){
    assert.equal(r.status,1);assert.match(r.stderr,/ENOENT/);assert.deepEqual(requests,[]);continue;
   }
   assert.deepEqual(requests,mode==='unavailable'?[api,raw]:[api]);
   if(mode==='malformed'){assert.equal(r.status,1);assert.match(r.stderr,/发布指纹异常/)}
   else{assert.equal(r.status,0,r.stderr);assert.equal(r.stdout.trim(),'current '+hash.slice(0,10))}
  }
 }finally{
  if(path.dirname(tmp)===fs.realpathSync(os.tmpdir())&&path.basename(tmp).startsWith('video-api-'))fs.rmSync(tmp,{recursive:true,force:true});
 }
});

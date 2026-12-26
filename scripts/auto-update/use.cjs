'use strict';
// Local entry. One explicit invocation, one fresh probe. No timer, startup hook or prompt scanning.
const fs=require('node:fs'),p=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const home=os.homedir(),state=p.join(home,'.chadian-update','receipts');
const now=()=>new Date().toISOString(),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function expect(ok,why){if(!ok)throw Error(why)}
function ordinary(file,directory=false){
 const a=fs.lstatSync(file);
 expect(!a.isSymbolicLink()&&(directory?a.isDirectory():a.isFile()&&a.nlink===1),'unexpected-path');
}
function checkPath(dir){
 expect(p.isAbsolute(home)&&!home.startsWith('\\\\')&&!p.relative(fs.realpathSync(home),home),'unexpected-home');
 const rel=p.relative(home,dir);expect(!rel.startsWith('..')&&!p.isAbsolute(rel),'outside-user-profile');
 let root=home;
 for(const part of rel.split(p.sep)){root=p.join(root,part);ordinary(root,true)}
}
function prepare(){
 checkPath(home);
 for(const dir of [p.dirname(state),state]){
  if(!fs.existsSync(dir))fs.mkdirSync(dir,{mode:0o700});
  checkPath(dir);
 }
}
function save(name,obj){
 const out=p.join(state,name+'.json'),next=p.join(state,crypto.randomUUID()+'.tmp');
 if(fs.existsSync(out))ordinary(out);
 fs.writeFileSync(next,JSON.stringify(obj,null,2)+'\n',{flag:'wx',mode:0o600});
 fs.renameSync(next,out);
}
function previous(name){
 const file=p.join(state,name+'.json');
 if(!fs.existsSync(file))return null;
 ordinary(file);
 try{return JSON.parse(fs.readFileSync(file,'utf8'))}catch{return null}
}
function excerpt(buffer,title){
 const body=buffer.toString('utf8').replace(/\r\n/g,'\n');
 if(!title)return body.trim();
 const lines=body.split('\n');
 const hits=lines.map((l,i)=>l===title?i:-1).filter(i=>i>=0);
 expect(hits.length===1,'section-missing-or-ambiguous');
 const h=title.match(/^#{1,6}(?= )/)?.[0].length;
 expect(h,'invalid-section');
 const start=hits[0];let end=start+1;
 for(;end<lines.length;end++){const m=/^(#{1,6}) /.exec(lines[end]);if(m&&m[1].length<=h)break}
 return lines.slice(start,end).join('\n').trim();
}
function enter(argv){
 const [product,...rest]=argv;
 expect(['video','cli'].includes(product),'use.cjs video [style|subtitle|jump|export|...] or cli [shared|agy|codex|opencode]');
 const check=rest.at(-1)==='--check';
 if(check)rest.pop();
 const stamp={id:crypto.randomUUID(),started:now(),product,action:check?'check':'use'};
 try{
  if(!check)prepare();
  const key=product+'-last';
  const ctx={expect,home,check,checkPath,ordinary,sha,excerpt,previous:check?null:previous(key)};
  const entry=product==='video'?'./on-video.cjs':'./on-cli.cjs';
  ordinary(p.join(__dirname,entry));
  const {proof,body}=require(entry).open(rest,ctx);
  expect(check||['current','updated'].includes(proof.status),'not-current');
  const receipt={...stamp,...proof,finished:now(),bodySHA256:body?sha(body):null};
  if(!check)save(key,receipt);
  // Keep fingerprints and per-file details on the device. Only route the verified section to the caller.
  const summary={id:receipt.id.slice(0,8),status:proof.status,mode:proof.mode,version:proof.version,
    revision:proof.revision?.slice(0,9),core:proof.core?.slice(0,9),route:proof.route,
    entry:!proof.route||proof.route==='entry'?proof.entry:undefined};
  console.log(JSON.stringify(summary));
  if(body)console.log(body);
 }catch(err){
  const detail=String(err.message||'failed').split(/\r?\n/)[0].slice(0,170);
  const blocked={...stamp,finished:now(),status:'blocked',reason:detail};
  if(!check)try{prepare();save(product+'-last',blocked)}catch{}
  console.error(JSON.stringify(blocked));
  process.exitCode=1;
 }
}
if(require.main===module){
 try{enter(process.argv.slice(2))}catch(err){console.error(err.message);process.exitCode=1}
}
module.exports={excerpt,enter};

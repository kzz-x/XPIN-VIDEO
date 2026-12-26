'use strict';
// Fixed destinations only. No source archives, remote hooks, network scripts or service controls.
const fs=require('node:fs'),os=require('node:os'),p=require('node:path'),cp=require('node:child_process');
const {createHash,randomUUID}=require('node:crypto');
const {pathToFileURL}=require('node:url');
const HOME=os.homedir(),roots={shared:'.agents',agy:'.gemini/config',codex:'.codex',opencode:'.config/opencode'};
const get=f=>fs.readFileSync(f),json=f=>JSON.parse(get(f)),hash=b=>createHash('sha256').update(b).digest('hex');
const exists=f=>!!fs.lstatSync(f,{throwIfNoEntry:false});
const valid=v=>typeof v==='string'&&/^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/.test(v);
const cmp=(x,y)=>{const a=x.split('.'),b=y.split('.');return a[0]-b[0]||a[1]-b[1]||a[2]-b[2]};
function ensure(cond,code){if(!cond)throw Object.assign(Error(code),{reason:code})}
function protectedPath(file,folder=false){
  const chain=[];for(let dir=file;p.dirname(dir)!==dir;dir=p.dirname(dir))chain.push(dir);
  for(const dir of chain.reverse()){const a=fs.lstatSync(dir,{throwIfNoEntry:false});if(a)ensure(!a.isSymbolicLink()&&((dir===file&&!folder)?a.isFile():a.isDirectory()),'path-conflict')}
}
function destination(id){
  ensure(Object.hasOwn(roots,id),'bad-target');
  const target=p.resolve(HOME,roots[id],'skills','chadian-cli');
  const userDir=id==='codex'?process.env.CODEX_HOME:id==='opencode'&&process.env.XDG_CONFIG_HOME?p.join(process.env.XDG_CONFIG_HOME,'opencode'):null;
  if(userDir)ensure(p.resolve(userDir)===p.dirname(p.dirname(target)),'custom-path');
  protectedPath(target,true);return target;
}
function command(file,args,opts={}){
  const env={...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'Never',GIT_ALLOW_PROTOCOL:'https',GH_PROMPT_DISABLED:'1',GH_HOST:'github.com',GIT_CONFIG_NOSYSTEM:'0',GH_NO_UPDATE_NOTIFIER:'1'};
  for(const k of ['GIT_WORK_TREE','GIT_DIR','GIT_INDEX_FILE','GIT_ALTERNATE_OBJECT_DIRECTORIES','GIT_OBJECT_DIRECTORY','GIT_CONFIG_COUNT','GIT_CONFIG_PARAMETERS','NODE_OPTIONS','NODE_PATH'])delete env[k];
  try{return cp.execFileSync(file,args,{env,stdio:['ignore','pipe','pipe'],timeout:28000,maxBuffer:5e6,windowsHide:true,...opts})}
  catch{ensure(false,'command-failed')}
}
const git=(wd,...args)=>command('git',['-c','http.followRedirects=false','-c','credential.interactive=false','-c','protocol.file.allow=never','-c','protocol.ext.allow=never','-c','core.hooksPath='+p.join(wd,'no-hooks'),'-C',wd,...args]);
const gh=(...a)=>command('gh',a).toString().trim();
const publisher='kzz-x/chadian-cli';
function standardRelease(){const tag=gh('release','view','--repo',publisher,'--json','tagName','--jq','.tagName');ensure(tag.startsWith('v')&&valid(tag.slice(1)),'invalid-public-tag');return tag.slice(1)}
function tagObject(repo,label){
  const tag='refs/tags/'+label,remote='https://github.com/'+repo+'.git';
  ensure(git(os.tmpdir(),'ls-remote','--get-url',remote).toString().trim()===remote,'origin-changed');
  const rows=git(os.tmpdir(),'ls-remote','--tags',remote,tag,tag+'^{}').toString().trim().split(/\r?\n/).map(s=>s.split(/\s+/));
  const row=key=>rows.find(a=>a[1]===key)?.[0];
  const object=row(tag),commit=row(tag+'^{}')||object;
  ensure(/^[a-f0-9]{40}$/.test(object)&&/^[a-f0-9]{40}$/.test(commit),'tag-unavailable');
  return {remote,tag,object,commit};
}
function verifiedManifest(repo,label,raw){
  const pinned=tagObject(repo,label);
  const gitId=createHash("sha1").update("blob "+raw.length+"\0").update(raw).digest("hex");
  const remoteId=gh("api","repos/"+repo+"/git/trees/"+pinned.commit,"--jq",'.tree[]|select(.path=="manifest.json" and .mode=="100644")|.sha');
  ensure(remoteId===gitId,"release-manifest-differs");
  return pinned.commit;
}
function safeName(name){
  ensure(typeof name==='string'&&/^[\w-][\w.-]*(\/[\w-][\w.-]*)*$/.test(name)&&!name.split('/').some(part=>/[.]$/.test(part)||/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(part)),'invalid-member');
}
function checkout(repo,label){
  const ref=tagObject(repo,label),root=fs.mkdtempSync(p.join(os.tmpdir(),'chadian-read-'));
  const close=()=>{ensure(p.dirname(root)===p.resolve(os.tmpdir())&&p.basename(root).startsWith('chadian-read-')&&!fs.lstatSync(root).isSymbolicLink(),'temp-path');fs.rmSync(root,{recursive:true,force:true})};
  try{
    git(root,'init','--bare','--template=','--quiet','.');
    git(root,'fetch','--no-tags','--no-write-fetch-head','--quiet','--depth=1',ref.remote,ref.tag);
    ensure(git(root,'rev-parse',ref.object+'^{commit}').toString().trim()===ref.commit,'tag-drift');
    const paths=new Map(git(root,'ls-tree','-rz',ref.commit).toString().split('\0').filter(Boolean).map(s=>{const [meta,f]=s.split('\t');return [f,meta]}));
    function read(file){safeName(file);ensure(/^100(644|755) blob /.test(paths.get(file)),'invalid-blob');return git(root,'show',ref.commit+':'+file)}
    return {read,close,commit:ref.commit};
  }catch(e){close();throw e}
}
function knownAlias(dest){
  const scripts=p.join(dest,'scripts');if(!fs.lstatSync(scripts,{throwIfNoEntry:false})?.isSymbolicLink())return false;
  const primary=p.join(destination('shared'),'scripts');protectedPath(primary,true);
  ensure(fs.realpathSync.native(scripts).toLowerCase()===fs.realpathSync.native(primary).toLowerCase(),'unknown-alias');
  return true
}
function inspect(dest,alias){
  const pathFor=name=>p.join(alias&&name.startsWith('scripts/')?alias:dest,name);
  for(const f of ['manifest.json','scripts/package.json'])protectedPath(pathFor(f));
  const pkg=json(p.join(dest,'scripts/package.json'));
  ensure(pkg.name==='chadian-cli'&&valid(pkg.version),'bad-package');
  const raw=get(p.join(dest,'manifest.json')),list=JSON.parse(raw),seen=new Set(['manifest.json']),allowed=new Set(['manifest.json']);
  ensure(Array.isArray(list)&&list.length>0&&list.length<=250,'bad-manifest');
  for(const {name,sha256} of list){
    safeName(name);ensure(!seen.has(name.toLowerCase())&&/^[0-9a-f]{64}$/.test(sha256),'bad-manifest');seen.add(name.toLowerCase());
    let part='';for(const segment of name.split('/')){part+=part?'/'+segment:segment;allowed.add(part)}
    const f=pathFor(name);protectedPath(f);ensure(hash(get(f))===sha256,'local-edits');
  }
  ensure(['scripts/chadian.mjs','install.mjs','skill.md','scripts/package.json'].every(f=>seen.has(f)),'incomplete');
  function visit(dir,prefix=''){for(const e of fs.readdirSync(dir,{withFileTypes:true})){
    const loc=prefix+e.name;if(alias&&loc==='scripts'&&knownAlias(dest))continue;ensure(!e.isSymbolicLink(),'linked-content');
    if(loc==='scripts/node_modules'&&e.isDirectory()&&pkg.channel)continue;
    ensure(allowed.has(loc),'custom-content');if(e.isDirectory())visit(p.join(dir,e.name),loc+'/');
  }}
  visit(dest);return {pkg,raw,list,seen}
}
function selected(argv){
  const [mode,...extra]=argv;
  ensure(['status','check','update'].includes(mode)&&(!extra.length||extra.length===2&&extra[0]==='--target'),'bad-arguments');
  const name=extra[1]||'all';ensure(name==='all'||Object.hasOwn(roots,name),'bad-target');
  return {mode,targets:name==='all'?Object.keys(roots):[name]};
}
async function main(){
  const {mode,targets}=selected(process.argv.slice(2));const results=[];
  for(const id of targets){
    let dest,lock,owned=false;
    try{
      dest=destination(id);
      if(!exists(dest)){results.push({target:id,status:'not-installed'});continue}
      const pkgFile=p.join(dest,'scripts/package.json');
      if(id==='agy'&&knownAlias(dest)){
        const primary=destination('shared'),same=matches(json(p.join(primary,'scripts/package.json')),primary);
        if(same)inspect(dest,primary);
        results.push({target:id,status:same?'shared-alias':'different-channel'});continue;
      }
      protectedPath(pkgFile);
      if(!matches(json(pkgFile),dest)){results.push({target:id,status:'different-channel'});continue}
      if(mode==='update'){
        lock=p.join(p.dirname(p.dirname(dest)),'.chadian-cli-maintenance.lock');
        fs.writeFileSync(lock,String(process.pid),{flag:'wx',mode:0o600});owned=true;
      }
      const local=inspect(dest);ensure(matches(local.pkg,dest),'channel-changed');
      const info=mode==='status'?{status:'installed'}:await handle(dest,local,mode);
      results.push({target:id,current:local.pkg.version,...info})
    }catch(e){results.push({target:id,status:'deferred',reason:e.reason||(e.code==='EEXIST'?'locked':'check-failed')});process.exitCode=2}
    finally{if(owned&&get(lock).toString()===String(process.pid))fs.unlinkSync(lock)}
  }
  console.log(JSON.stringify({mode,edition,results}));
}
async function invoke(){if(require.main===module){try{await main()}catch(e){process.exitCode=1;console.log(JSON.stringify({edition,status:'stopped',reason:e.reason||'check-failed'}))}}
}
const edition='standard';
function matches(pkg,dest){return !pkg.channel&&!exists(p.join(dest,'scripts/review-limits.ps1'))&&!exists(p.join(dest,'scripts/lib/work-guard.mjs'))}
async function official(){
  for(const [file,sha] of [['tools/update.mjs','874368bcb36016c72a80d03f5e6f68a3f455f388428f93decb468b57139bfabb'],['scripts/platform.mjs','90affa528f8481faba5e58a97a5c793f29acbce721242e576cbe6f6dec76d178']]){
    const f=p.join(__dirname,file);protectedPath(f);ensure(hash(get(f).toString('utf8').replace(/\r\n/g,'\n'))===sha,'unverified-updater');
  }
  return (await import(pathToFileURL(p.join(__dirname,'tools/update.mjs')).href)).update;
}
async function handle(dest,local,mode){
  if(dest===destination('shared')&&knownAlias(destination('agy')))ensure(false,'linked-standard');
  const current=local.pkg.version,latest=standardRelease();
  ensure(cmp(current,latest)<=0,'newer-local');
  if(current===latest)return {status:'current',latest,revision:verifiedManifest(publisher,'v'+current,local.raw)};
  const updater=await official(),releases=new Map();
  try{
    function read(v,name){
      ensure(v===current||v===latest,'unexpected-version');
      if(!releases.has(v))releases.set(v,checkout(publisher,'v'+v));
      return releases.get(v).read(name);
    }
    const result=updater({dest,latest,apply:mode==='update',read});
    if(result.status==='updated')return {status:'updated',latest,revision:releases.get(latest).commit};
    return result;
  }finally{for(const r of releases.values())r.close()}
}
module.exports={inspect,official,handle,matches,selected};

invoke();

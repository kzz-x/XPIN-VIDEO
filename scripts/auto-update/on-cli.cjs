'use strict';
// Select only the invoked local installation. Never install a missing CLI or run a business action.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const roots={shared:'.agents',agy:'.gemini/config',codex:'.codex',opencode:'.config/opencode'};
function open(args,ctx,spawn=cp.spawnSync){
 const {home,expect,ordinary,checkPath,check,excerpt,sha}=ctx;
 expect(args.length<2&&(!args.length||Object.hasOwn(roots,args[0])),'unknown-cli-target');
 const dir=id=>path.join(home,roots[id],'skills','chadian-cli');
 const isAlias=()=>{
   const ag=path.join(dir('agy'),'scripts'),main=path.join(dir('shared'),'scripts');
   if(!fs.lstatSync(ag,{throwIfNoEntry:false})?.isSymbolicLink())return false;
   checkPath(dir('agy'));checkPath(main);
   expect(!path.relative(fs.realpathSync.native(ag),fs.realpathSync.native(main)),'unverified-alias');
   return true;
 };
 let target=args[0];
 if(!target){
   const active=Object.keys(roots).filter(k=>fs.existsSync(dir(k))&&!(k==='agy'&&isAlias()));
   expect(active.length===1,active.length?'multiple-installations-select-target':'no-cli-installation');
   target=active[0];
 }
 const alias=target==='agy'&&isAlias();
 if(alias)target='shared';
 const loc=dir(target);
 function packageInfo(){
   checkPath(path.join(loc,'scripts'));
   const f=path.join(loc,'scripts/package.json');ordinary(f);
   const pkg=JSON.parse(fs.readFileSync(f));
   expect(pkg.name==='chadian-cli','wrong-package');
   return pkg;
 }
 const prior=packageInfo();
 expect(!prior.channel,'protected-channel');
 const channel='standard';
 const tool=path.join(__dirname,'cli',channel,'update.cjs');
 ordinary(tool);
 const task=spawn(process.execPath,[tool,check?'check':'update','--target',target],
   {cwd:__dirname,encoding:'utf8',windowsHide:true,stdio:['ignore','pipe','pipe'],
    env:{...process.env,GH_PROMPT_DISABLED:'1',GH_NO_UPDATE_NOTIFIER:'1',GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'never'}});
 const out=JSON.parse(task.stdout||'{}'),item=out.results?.[0];
 expect(task.status===0&&item?.target===target&&item.current===prior.version,item?.reason||'cli-unverified');
 const proof={mode:out.edition,target,status:item.status,latest:item.latest,version:prior.version,revision:item.revision};
 if(item.status==='available'&&check)return {proof,body:''};
 expect(['current','current-or-newer','updated'].includes(item.status),'unexpected-cli-status');
 const current=packageInfo();
 expect(current.version===item.latest&&current.channel===prior.channel,'cli-version-or-channel-mismatch');
 const entry=path.join(loc,'SKILL.md'),manifest=path.join(loc,'manifest.json');
 ordinary(entry);ordinary(manifest);
 const bytes=fs.readFileSync(entry),list=JSON.parse(fs.readFileSync(manifest));
 expect(list.find(o=>o.name==='SKILL.md')?.sha256===sha(bytes),'cli-entry-changed');
 if(target==='shared'&&isAlias()){
   const a=dir('agy');ordinary(path.join(a,'SKILL.md'));ordinary(path.join(a,'manifest.json'));
   expect(fs.readFileSync(path.join(a,'manifest.json')).equals(fs.readFileSync(manifest))&&fs.readFileSync(path.join(a,'SKILL.md')).equals(bytes),'alias-not-aligned');
 }
 const body=bytes.toString('utf8').split(/\n## /)[0].trim();
 return {proof:{...proof,version:current.version,entry,status:item.status==='updated'?'updated':'current',alias},body};
}
module.exports={open};

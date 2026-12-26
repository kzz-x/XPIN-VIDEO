'use strict';
// Run only reviewed, locally installed entry points. Never run a script from a Git worktree.
const cp=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),p=require('node:path');
const home=os.homedir(),dir=p.join(home,'.chadian-video-updates/company','runs');
const jobs=[
  ["video-company","updater.cjs",["--mode","company"]],
  ["cli-standard","cli/standard/update.cjs",[]]
];
const scope=process.argv[2]||'both',action=process.argv[3]||'update';
if(!['both','video','cli'].includes(scope)||!['status','check','update'].includes(action)||process.argv.length>4)throw Error('invalid scope or action');
const win=process.platform==='win32';
if(!win||!p.isAbsolute(home)||home.startsWith('\\\\')||p.relative(home,fs.realpathSync(home)))throw Error('local Windows user profile required');
let top=home;
for(const part of p.relative(home,dir).split(p.sep)){
  top=p.join(top,part);
  if(!fs.existsSync(top))fs.mkdirSync(top,{mode:0o700});
  const st=fs.lstatSync(top);
  if(!st.isDirectory()||st.isSymbolicLink())throw Error('invalid log directory');
}
const env={...process.env,GH_PROMPT_DISABLED:'1',GH_NO_UPDATE_NOTIFIER:'1',GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'never'};
for(const k of Object.keys(env))if(/^(NODE_OPTIONS|NODE_PATH|GIT_ASKPASS|GIT_DIR|GIT_WORK_TREE|GIT_INDEX_FILE|GIT_TRACE.*)$/i.test(k))delete env[k];
const report={started:new Date().toISOString(),action,scope,checks:[]};
for(const [name,file,args] of jobs){
  if(scope!=='both'&&name.split('-')[0]!==scope)continue;
  let result={name,status:'blocked'};
  try{
    const child=cp.spawnSync(process.execPath,[p.join(__dirname,file),action,...args],{env,windowsHide:true,cwd:__dirname,encoding:'utf8',stdio:['ignore','pipe','pipe']});
    const v=JSON.parse((child.stdout||child.stderr).trim());
    const status=v.status||(child.status===0?'ok':'deferred');
    result={name,status,exit:child.status};
    for(const key of ['hash','nextHash','revision','core','files','targets','results'])if(v[key]!==undefined)result[key]=v[key];
    if(child.status!==0)process.exitCode=child.status||1;
  }catch{result.status='invalid-output';process.exitCode=1}
  report.checks.push(result);
}
report.finished=new Date().toISOString();
const bytes=JSON.stringify(report,null,2)+'\n';
const out=p.join(dir,report.started.replace(/[^0-9]/g,'')+'-'+process.pid+'.json');
fs.writeFileSync(out,bytes,{flag:'wx',mode:0o600});
const last=p.join(dir,'last.json'),tmp=out+'.tmp';
fs.writeFileSync(tmp,bytes,{flag:'wx',mode:0o600});
fs.renameSync(tmp,last);
console.log(JSON.stringify(report));

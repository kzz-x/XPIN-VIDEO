'use strict';
// Node 24+. This file is installed once by hand and never updates or executes itself from Git.
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const {execFileSync} = require('node:child_process');
const {randomUUID,createHash} = require('node:crypto');
const {TextDecoder} = require('node:util');
const decoder = new TextDecoder('utf8',{fatal:true});
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const targets = Object.freeze({agents:'.agents/skills',gemini:'.gemini/config/skills',claude:'.claude/skills'});
const products = Object.freeze({
  company:{origin:'https://github.com/kzz-x/XPIN-VIDEO.git', dir:'skills/chadian-video', state:'.chadian-video-updates/company'},
});
const modules = ['creator-assets-and-ai-gen','creator-director','creator-production-tools','creator-specialized-craft','creator-visual-style'];
const requireOK=(ok,msg)=>{if(!ok)throw Error(msg)};
const text=b=>decoder.decode(b).replace(/\r\n/g,'\n');
const maxSize=1024*1024, maxTotal=10*maxSize, maxFiles=256;
const status=(file)=>fs.lstatSync(file,{throwIfNoEntry:false});
function guard(home,file,kind='dir',allowMissing=false) {
  const rel=path.relative(home,file);
  requireOK(!rel.startsWith('..')&&!path.isAbsolute(rel)&&!file.startsWith('\\\\'),'不是已登记的本机路径');
  let part=home;
  for(const bit of ['',...rel.split(path.sep).filter(Boolean)]) {
    part=path.join(part,bit);
    const st=status(part);
    if(!st && allowMissing)return false;
    requireOK(st&&!st.isSymbolicLink(),'路径不存在或含重定向');
    if(part===home&&part===file)requireOK(!path.relative(part,fs.realpathSync(part)),'主目录含重定向');
    if(part===file&&kind==='file')requireOK(st.isFile()&&st.nlink===1,'只接受普通单链接文件');
    else requireOK(st.isDirectory(),'路径不是目录');
  }
  return true;
}
function mkdir(home,dir) {
  if(!guard(home,dir,'dir',true))fs.mkdirSync(dir,{recursive:true,mode:0o700});
  guard(home,dir);
}
function checkedName(n) {
  requireOK(n===n.normalize('NFC')&&n.length<224&&!/[\\:\x00-\x1f<>?"*|#%]/.test(n)
    &&n.split('/').every(v=>v&&!v.startsWith('.')&&!/[ .]$/.test(v)&&!/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(v)),'不接受该文件路径');
  const bits=n.split('/');
  const moduleCard=bits[0]==='模块'&&modules.includes(bits[1])&&
    ((bits.length===3&&bits[2]==='模块入口.md')||(bits.length===4&&bits[2]==='references'&&/^[^.].+\.md$/.test(bits[3])&&bits[3].toLowerCase()!=='skill.md'));
  requireOK(['SKILL.md','共通规则.md','agents/openai.yaml'].includes(n)||moduleCard||
    /^个人\/(范围|分镜|创作|取材|接剪|字幕|工程|输出|送审|归档)\.md$/.test(n),'文件不在文档包清单内');
}
function verify(map,mode,manifest=null) {
  requireOK(Object.hasOwn(products,mode)&&map.size>=46&&map.size<=maxFiles,'模式或文件数异常');
  let total=0;const names=new Set(),docs=new Map();
  for(const [n,b] of map){
    checkedName(n);
    requireOK(Buffer.isBuffer(b)&&b.length&&b.length<=maxSize&&(total+=b.length)<=maxTotal,'文件大小异常');
    requireOK(!names.has(n.toLowerCase()),'重复文件');names.add(n.toLowerCase());
    const body=text(b);requireOK(body.trim()&&!body.includes('\0')&&!body.includes('\r'),'文件格式异常');docs.set(n,body);
  }
  const entry=docs.get('SKILL.md')||'',yaml=docs.get('agents/openai.yaml')||'';
  requireOK(/^---\nname: chadian-video\ndescription: "[^"\n]+"\n---\n/.test(entry)&&entry.includes('非视频')
    &&entry.includes('<!-- task-routes:start -->')&&entry.includes('<!-- task-routes:end -->')&&entry.includes('共通规则.md')
    &&docs.get('共通规则.md')?.startsWith('# 差点视频共通规则'),'入口缺失或格式异常');
  requireOK(/^interface:\n  display_name: "[^"\n]+"\n  short_description: "[^"\n]+"\n  default_prompt: "[^"\n]+"\n?$/.test(yaml),'界面配置含未允许的字段');
  for(const m of modules)requireOK(docs.has('模块/'+m+'/模块入口.md'),'缺少模块入口');
  const all=[...docs.values()].join('\n');
  if(mode==='company'){
    requireOK(![...map.keys()].some(n=>n.startsWith('个人/'))&&yaml.includes('公司通用')
      &&!/(?:个人版|仅本人使用|私人补充|个人授权底线|本人专用|[a-z]:\\|chatgpt\.com\/space|codex:\/\/threads|\\\\\d+\.)/i.test(all),'公司包混有私人内容或身份异常');
  }
  const todo=['SKILL.md'],seen=new Set();
  while(todo.length) {
    const n=todo.pop();if(seen.has(n))continue;seen.add(n);
    for(const m of docs.get(n).matchAll(/\]\((\.\.?\/[^()\n]+)\)/g)) {
      const dest=path.posix.join(path.posix.dirname(n),decodeURIComponent(m[1].split('#')[0]));
      requireOK(docs.has(dest),'内部文档链接无效');todo.push(dest);
    }
  }
  requireOK(seen.size===map.size-1,'存在不可达的文档');
  return sha([...map.keys()].sort().map(n=>sha(map.get(n))+'  '+n+'\n').join(''));
}
function load(home,dir,mode){
  guard(home,dir);const map=new Map();let size=0;
  function visit(base,rel){
    const entries=fs.readdirSync(base,{withFileTypes:true});
    requireOK(entries.length>0&&entries.length<=maxFiles&&rel.split('/').length<=4,'存在未登记的目录');
    for(const ent of entries) {
      requireOK(!ent.isSymbolicLink(),'拒绝符号链接');
      const full=path.join(base,ent.name),file=rel+ent.name;
      const st=fs.lstatSync(full);requireOK(!st.isSymbolicLink(),'拒绝符号链接');
      if(ent.isDirectory()){requireOK(st.isDirectory(),'目录已变');visit(full,file+'/');continue}
      checkedName(file);requireOK(st.isFile()&&st.nlink===1,'只接受普通单链接文件');
      const n=st.size;
      requireOK(n<=maxSize&&(size+=n)<=maxTotal&&map.size<maxFiles,'目录大小异常');
      map.set(file,fs.readFileSync(full));
    }
  }
  visit(dir,'');return {map,hash:verify(map,mode)};
}
function gitSnapshot(mode,headOnly=false){
  const {origin,dir,manifest}=products[mode];
  const tempRoot=fs.realpathSync(os.tmpdir()),cwd=fs.mkdtempSync(path.join(tempRoot,'cdv-'));
  const env={...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'never',GIT_ALLOW_PROTOCOL:'https',
    GIT_CONFIG_NOSYSTEM:process.env.GIT_CONFIG_NOSYSTEM||'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_LFS_SKIP_SMUDGE:'1'};
  for(const k of Object.keys(env))if(/^GIT_(?:DIR|WORK_TREE|INDEX_FILE|EXEC_PATH|COMMON_DIR|OBJECT_DIRECTORY|ALTERNATE_OBJECT_DIRECTORIES|CONFIG_COUNT|CONFIG_KEY_.*|CONFIG_VALUE_.*|TRACE.*|ASKPASS|CURL_VERBOSE|PROXY_COMMAND)$/i.test(k))delete env[k];
  const flags=['-c','core.hooksPath='+path.join(cwd,'no-hooks'),'-c','http.followRedirects=false',
    '-c','fetch.fsckObjects=true','-c','submodule.recurse=false','-c','credential.interactive=false',
    '-c','gc.auto=0','-c','maintenance.auto=false','-c','fetch.writeCommitGraph=false'];
  function git(args,input) {
    try{return execFileSync('git',[...flags,...args],{cwd,env,input,timeout:90000,maxBuffer:maxTotal+maxSize,windowsHide:true,stdio:['pipe','pipe','pipe']})}
    catch{throw Error('Git 读取失败，检查网络和本人已有仓库权限')}}
  try{
    git(['init','--quiet','--bare','--initial-branch=local','--template=','.']);
    requireOK(text(git(['ls-remote','--get-url',origin])).trim()===origin,'禁止远端地址改写');
    if(headOnly){
      const ref=text(git(['ls-remote','--exit-code','--refs',origin,'refs/heads/main'])).trim();
      const found=/^([0-9a-f]{40})\trefs\/heads\/main$/.exec(ref);
      requireOK(found,'未能确定发布提交');return found[1];
    }
    git(['fetch','--quiet','--no-tags','--depth=1','--no-recurse-submodules','--no-write-fetch-head',origin,'refs/heads/main:refs/heads/release']);
    const revision=text(git(['rev-parse','refs/heads/release^{commit}'])).trim();
    requireOK(/^[0-9a-f]{40}$/.test(revision),'未取得发布提交');
    const records=text(git(['ls-tree','-rzl',revision,'--',dir,...(manifest?[manifest]:[])])).split('\0').filter(Boolean);
    requireOK(records.length&&records.length<=maxFiles+1,'发布文件数异常');
    let sum=0;
    const tree=records.map(r=>{
      const m=/^100644 blob ([0-9a-f]{40}) +(\d+)\t(.+)$/.exec(r);
      requireOK(m&&Number(m[2])<=maxSize&&(sum+=Number(m[2]))<=maxTotal,'发布文件类型或大小异常');
      const [_,id,len,file]=m;
      if(file!==manifest){requireOK(file.startsWith(dir+'/'),'目录不匹配');checkedName(file.slice(dir.length+1))}
      return {id,len:Number(len),file};
    });
    const raw=git(['cat-file','--batch'],tree.map(t=>t.id+'\n').join(''));
    const map=new Map();let pos=0,sums=null;
    for(const {id,len,file} of tree) {
      const eol=raw.indexOf(10,pos);
      requireOK(eol>=0&&raw.toString('ascii',pos,eol)===id+' blob '+len&&raw[eol+1+len]===10,'Git 文件读取不完整');
      const b=raw.subarray(eol+1,eol+1+len);pos=eol+2+len;
      if(file===manifest)sums=b;
      else{const n=file.slice(dir.length+1);requireOK(!map.has(n),'重复路径');map.set(n,b)}
    }
    requireOK(pos===raw.length,'快照含意外数据');
    return {map,revision,sums};
  }finally{
    if(path.dirname(cwd)===tempRoot&&path.basename(cwd).startsWith('cdv-')&&fs.realpathSync(cwd)===cwd&&!fs.lstatSync(cwd).isSymbolicLink())fs.rmSync(cwd,{recursive:true,force:false});
  }
}
function writeNew(home,file,b){
  mkdir(home,path.dirname(file));fs.writeFileSync(file,b,{flag:'wx',mode:0o600});
  guard(home,file,'file');requireOK(sha(fs.readFileSync(file))===sha(b),'落盘校验失败');
}
function putTree(home,dir,map,mode,hash) {
  requireOK(!status(dir),'候选目录已存在');mkdir(home,dir);
  for(const [n,b]of map){
    const file=path.join(dir,n);mkdir(home,path.dirname(file));
    fs.writeFileSync(file,b,{flag:'wx',mode:0o600});
  }
  requireOK(load(home,dir,mode).hash===hash,'副本指纹不匹配');
}
const json=x=>JSON.stringify(x,null,2)+'\n';
function parseTargets(t) {
  requireOK(Array.isArray(t)&&t.length&&new Set(t).size===t.length&&t.every(n=>Object.hasOwn(targets,n)),'请指定已安装的目标目录');return [...t].sort();
}
function run(opt,deps={}){
  const {mode,action}=opt;requireOK(Object.hasOwn(products,mode)&&['register','update','check','status'].includes(action),'模式或操作错误');
  const home=path.resolve(deps.home||os.homedir());guard(home,home);
  const store=path.join(home,products[mode].state),file=path.join(store,'installed.json'),lock=path.join(store,'active.lock');
  const destination=t=>path.join(home,targets[t],'chadian-video');
  const registered=guard(home,file,'file',true);
  const prior=registered?JSON.parse(fs.readFileSync(file,'utf8')):null;
  if(prior)requireOK(prior.schema===1&&prior.mode===mode&&/^[0-9a-f]{64}$/.test(prior.hash),'登记信息无效');
  const list=parseTargets(action==='register'?opt.targets:prior?.targets);
  if(prior)requireOK(JSON.stringify(list)===JSON.stringify(prior.targets),'已登记的目标不同，先人工核对');
  const installations=list.map(t=>load(home,destination(t),mode)),first=installations[0];
  const before=first.hash;
  requireOK(installations.every(v=>v.hash===before)&&(!prior||prior.hash===before),'存在本地修改或多个端版本不一致，已停写');
  const info={mode,targets:list,hash:before,files:first.map.size};
  if(action==='status'||(action==='register'&&prior))return {...info,status:'registered',revision:prior.revision};
  if(action==='register'){
    const data={schema:1,mode,targets:list,hash:before,revision:null,recorded:new Date().toISOString()};
    writeNew(home,file,json(data));return {...info,status:'registered'};
  }
  const {map,revision,sums}=(deps.remote||gitSnapshot)(mode);
  requireOK(/^[0-9a-f]{40}$/.test(revision)&&(!products[mode].manifest||Buffer.isBuffer(sums)),'发布凭证或清单缺失');
  const after=verify(map,mode,sums);
  if(after===before)return {...info,status:'current',revision};
  if(action==='check')return {...info,status:'available',revision,nextHash:after};
  fs.mkdirSync(lock,{mode:0o700});
  const batch=path.join(store,'history',new Date().toISOString().replace(/[-:.]/g,'')+'-'+randomUUID().slice(0,8));
  const changes=[];
  try{
    requireOK(fs.readFileSync(file,'utf8')===json(prior),'登记刚被其他进程改变');
    mkdir(home,batch);
    writeNew(home,path.join(batch,'previous.json'),json(prior));
    putTree(home,path.join(batch,'backup'),first.map,mode,before);
    for(const t of list){
      const staged=path.join(batch,'staged',t),old=path.join(batch,'previous',t);
      putTree(home,staged,map,mode,after);mkdir(home,path.dirname(old));
      changes.push({t,live:destination(t),old,staged});
    }
    for(const step of changes) {
      const {t,live,old,staged}=step;
      requireOK(load(home,live,mode).hash===before&&load(home,staged,mode).hash===after,'切换前文件已变');
      fs.renameSync(live,old);step.moved=true;
      requireOK(load(home,old,mode).hash===before,'切换时出现手改');
      deps.beforeSwitch?.(t);
      fs.renameSync(staged,live);step.installed=true;
    }
    for(const {live} of changes)requireOK(load(home,live,mode).hash===after,'安装后回读失败');
    const data={schema:1,mode,targets:list,hash:after,revision,recorded:new Date().toISOString()};
    const stagedState=path.join(batch,'new.json');
    writeNew(home,stagedState,json(data));
    writeNew(home,path.join(batch,'verified.json'),json({before,after,revision,targets:list,recorded:data.recorded}));
    guard(home,file,'file');requireOK(fs.readFileSync(file,'utf8')===json(prior),'登记被其他进程改变');
    fs.renameSync(stagedState,file);
    return {mode,targets:list,status:'updated',revision,hash:after,files:map.size,backup:batch};
  }catch(err){
    const incomplete=[];
    for(const {t,live,old,staged,moved,installed}of changes.reverse()){
      if(!moved)continue;
      try{
        if(installed){guard(home,live);fs.renameSync(live,staged)}
        requireOK(!status(live),'发现新文件');guard(home,old);fs.renameSync(old,live);
        requireOK(load(home,live,mode).hash===before,'恢复副本与原基线有差异');
      }catch{incomplete.push(t)}
    }
    const message=incomplete.length?'回滚需人工核对 '+incomplete.join(','):'未生效，已保留原安装';
    try{writeNew(home,path.join(batch,'error.json'),json({message,revision,reason:err.message}))}catch{}
    throw Error(message+'。'+err.message+'。'+batch);
  }finally{guard(home,lock);fs.rmdirSync(lock)}
}
function parse(argv){
  const [action,key,mode,select,t]=argv;
  requireOK(key==='--mode'&&(action==='register'?argv.length===5&&select==='--targets':argv.length===3),'register --mode <mode> --targets agents,gemini,claude | status/check/update --mode <mode>');
  return {action,mode,targets:t?.split(',')};
}
if(require.main===module){
  try{console.log(JSON.stringify({time:new Date().toISOString(),...run(parse(process.argv.slice(2)))}))}
  catch(e){console.error(JSON.stringify({time:new Date().toISOString(),status:'blocked',error:e.message}));process.exitCode=1}
}
module.exports={run,parse,verify,load,gitSnapshot};

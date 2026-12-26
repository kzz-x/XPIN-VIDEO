// Run from this installed Skill. No schedule, registration or shared configuration.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const repo='kzz-x/XPIN-VIDEO',folder='skills/chadian-video';
const root=path.dirname(fileURLToPath(import.meta.url)),url='https://github.com/'+repo+'.git';
const ensure=(ok,s)=>{if(!ok)throw Error(s)};
const sha=b=>createHash('sha256').update(b).digest('hex');
const file=(dir,n)=>fs.readFileSync(path.join(dir,n));
const doc=(dir,n)=>file(dir,n).toString('utf8').replace(/\r\n/g,'\n');
const opts={encoding:'utf8',stdio:['ignore','pipe','pipe'],windowsHide:true,timeout:25000,maxBuffer:12e6,
 env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'never',GH_PROMPT_DISABLED:'1',GH_HOST:'github.com',GIT_ALLOW_PROTOCOL:'https'}};
for(const k of Object.keys(opts.env))if(['NODE_OPTIONS','NODE_PATH','GIT_COMMON_DIR','GIT_CONFIG','GIT_CONFIG_SYSTEM','GIT_CONFIG_GLOBAL'].includes(k)||/^GIT_(DIR|WORK_TREE|INDEX_FILE|CONFIG_COUNT|ALTERNATE_OBJECT_DIRECTORIES|OBJECT_DIRECTORY|EXEC_PATH|CONFIG_PARAMETERS|ASKPASS|TRACE.*)$/.test(k))delete opts.env[k];
let phase='local';
const own=folder.startsWith('dist/');
function regular(n){
 return !/[\\:\x00-\x1f<>?"*|]/.test(n)&&n.split('/').every(x=>x&&!x.startsWith('.')&&!/[ .]$/.test(x)&&!/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(x))&&
  (['SKILL.md','共通规则.md','agents/openai.yaml','check.mjs','version.sha256'].includes(n)||/^(模块|个人)\/.+\.(?:md|json|txt|yaml)$/.test(n));
}
function location(){
 const actual=fs.realpathSync(root),called=path.dirname(path.resolve(process.argv[1]));
 ensure(path.basename(root)==='chadian-video'&&!root.startsWith('\\\\')&&!path.relative(root,actual)&&!path.relative(called,actual),'请从本地真实安装路径调用，先核对父目录、链接或重复安装');
 const rel=path.relative(root,process.cwd());
 if(!rel||(!path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep)))process.chdir(path.dirname(root));
}
function verify(dir){
 const files=[],seen=new Set();
 function walk(at,rel=''){
  ensure(!fs.lstatSync(at).isSymbolicLink(),'链接目录');
  for(const item of fs.readdirSync(at,{withFileTypes:true})){
   const n=rel+item.name,f=path.join(at,item.name),st=fs.lstatSync(f);
   ensure(!st.isSymbolicLink()&&!seen.has(n.toLowerCase()),'链接或重名');seen.add(n.toLowerCase());
   if(st.isDirectory()){ensure(fs.readdirSync(f).length,'额外空目录');walk(f,n+'/');continue}
   ensure(st.isFile()&&st.nlink===1&&st.size<2e6,'文件类型异常');
   if(['.DS_Store','Thumbs.db'].includes(item.name))continue;
   ensure(regular(n),'非预期文件');
   if(n!=='version.sha256')files.push(n);
  }
 }
 walk(dir);
 const digest=sha(files.sort().map(n=>sha(file(dir,n))+'  '+n+'\n').join(''));
 ensure(digest===doc(dir,'version.sha256').trim(),'存在手改或文件不完整，保留原件');
 ensure(doc(dir,'SKILL.md').includes('name: chadian-video\n')&&doc(dir,'check.mjs').includes("repo='"+repo+"'"),'来源不符');
 ensure(own===doc(dir,'agents/openai.yaml').includes('个人版')&&(own?files.some(n=>n.startsWith('个人/')):!files.some(n=>n.startsWith('个人/'))),'版本混用');
 return digest;
}
async function online(){
 const endpoint='repos/'+repo+'/contents/'+folder+'/version.sha256?ref=main';
 let response;phase='gh';
 try{response=JSON.parse(execFileSync('gh',['api','--hostname','github.com',endpoint],opts))}
 catch(e){
  if(own)throw e;
  phase='curl';
  // Prefer the same GitHub endpoint as gh. Never send a private request anonymously.
  let content;
  try{content=execFileSync('curl',['-q','--proto','=https','--max-time','8','-fsS','https://api.github.com/'+endpoint],opts)}
  catch{
   const result=execFileSync('curl',['-q','--proto','=https','--max-time','14','-fsS','https://raw.githubusercontent.com/'+repo+'/main/'+folder+'/version.sha256'],opts).trim();
   ensure(/^[a-f0-9]{64}$/.test(result),'远端版本信息异常');return result;
  }
  response=JSON.parse(content);
 }
 const hash=Buffer.from(response.content,'base64').toString().trim();
 ensure(/^[a-f0-9]{64}$/.test(hash),'发布指纹异常');return hash;
}
function change(expected,old,route){
 phase='git';
 const parent=path.dirname(root);
 ensure(path.basename(root)==='chadian-video'&&!root.startsWith('\\\\')&&!path.relative(root,fs.realpathSync(root)),'安装目录不明');
 const tmp=fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()),'cd-video-'));
 const git=(...args)=>execFileSync('git',[...(own?['-c','credential.helper=','-c','credential.https://github.com.helper=!gh auth git-credential']:[]),'-c','core.hooksPath='+path.join(tmp,'no-hooks'),'-c','http.followRedirects=false','-c','credential.interactive=false',...args],{...opts,cwd:tmp});
 try{
  const source=path.resolve(root,'../..');
  const checkout=path.resolve(source,folder)===root&&fs.existsSync(path.join(source,'.git'));
  const at=(...args)=>git('-C',source,...args).trim();
  const pristine=()=>[url,url.slice(0,-4),'git@github.com:'+repo+'.git','ssh://git@github.com/'+repo+'.git'].includes(at('remote','get-url','origin'))&&at('branch','--show-current')==='main'&&!at('status','--porcelain','--untracked-files=normal');
  if(checkout)ensure(pristine(),'源码有手改、非主分支或来源不同');
  git('init','--quiet','--bare','--template=','.');
  ensure(git('ls-remote','--get-url',url).trim()===url,'来源重定向');
  git('fetch','--quiet','--depth=1','--no-tags','--no-recurse-submodules',url,'refs/heads/main:refs/heads/release');
  const rows=git('ls-tree','-rz','release:'+folder).split('\0').filter(Boolean);
  ensure(rows.length>0&&rows.length<256,'文件数量异常');
  // Never put verification files in a checkout. Independent installs still need a same-volume backup.
  let next,prior;
  if(checkout){
   next=path.join(tmp,'next');
  }else{
   const base=path.join(path.basename(parent)==='skills'?path.dirname(parent):parent,'.chadian-video-backups');
   fs.mkdirSync(base,{recursive:true,mode:0o700});
   ensure(!path.relative(base,fs.realpathSync(base)),'备份路径重定向');
   const batch=fs.mkdtempSync(path.join(base,'change-'));
   next=path.join(batch,'next');prior=path.join(batch,'previous');
  }
  for(const row of rows){
   const m=/^100(?:644|755) blob ([0-9a-f]{40})\t(.+)$/.exec(row),n=m?.[2];
   ensure(m&&regular(n),'非预期文件');
   const dest=path.join(next,n);fs.mkdirSync(path.dirname(dest),{recursive:true});
   const b=execFileSync('git',['cat-file','blob',m[1]],{...opts,cwd:tmp,encoding:'buffer',maxBuffer:2e6});
   fs.writeFileSync(dest,b,{flag:'wx'});
  }
  phase='verify';
  ensure(verify(next)===expected&&verify(root)===old,'版本发生变化');
  if(checkout){
   const id=git('rev-parse','release').trim();
   ensure(/^[a-f0-9]{40}$/.test(id),'提交异常');phase='source';
   at('fetch','--no-tags','--no-recurse-submodules',url,'refs/heads/main');
   ensure(at('rev-parse','FETCH_HEAD')===id&&pristine()&&verify(root)===old,'仓库在更新中');
   at('-c','core.autocrlf=false','merge','--ff-only',id);
   ensure(verify(root)===expected,'请核对仓库换行或并发变更');return reread(expected,route);
  }
  phase='switch';fs.renameSync(root,prior);
  let placed=false;
  try{
   ensure(verify(prior)===old,'检测到并行手改');
   fs.renameSync(next,root);placed=true;ensure(verify(root)===expected,'安装核验失败');
   return reread(expected,route);
  }catch(e){if(placed)fs.renameSync(root,next);if(!fs.existsSync(root))fs.renameSync(prior,root);throw e}
 }finally{
  if(path.dirname(tmp)===fs.realpathSync(os.tmpdir())&&path.basename(tmp).startsWith('cd-video-')&&!fs.lstatSync(tmp).isSymbolicLink())fs.rmSync(tmp,{recursive:true});
 }
}
const edit='creator-production-tools/references/剪辑口播与成片交接',out='creator-production-tools/references/录制与正式导出';
const direct={
 style:[edit,'### 先定交付范围','### PR 字幕样式与复开'],subtitle:[edit,'## 口播字幕校对、拆条与 PR 交付'],
 sequence:[edit,'## PR 工程与序列定位'],overlay:[edit,'## 透明动效与字幕避让（所有画幅）'],audio:[edit,'## 静音、响度与声道排查'],
 export:[out,'## 三、交付文件验收'],frames:[out,'## HTML 逐帧输出与版本核验'],
 formats:[out,'## 二、正式导出四档规格'],jump:['creator-director/references/分镜与镜头衔接','### 3. 跳切虚焦转场']
};
function section(text,title){
 const lines=text.split('\n'),start=lines.indexOf(title);
 ensure(start>=0&&lines.lastIndexOf(title)===start,'章节已变，请按本次安装重新定位');
 const level=title.indexOf(' ');let end=start+1;
 while(end<lines.length&&!new RegExp('^#{1,'+level+'} ').test(lines[end]))end++;
 return lines.slice(start,end).join('\n').trim();
}
function reread(expected,route){
 phase='reread';
 const reply=execFileSync(process.execPath,[path.join(root,'check.mjs'),'--local',...(route?[route]:[])],{...opts,cwd:path.dirname(root)}).trimEnd();
 const start='local '+expected.slice(0,10);
 ensure((reply===start||reply.startsWith(start+'\n'))&&verify(root)===expected,'新入口未能确认本次内容');
 return 'updated'+reply.slice(5);
}
function supplement(){return []}
async function run(){
 location();
 const args=process.argv.slice(2),local=args[0]==='--local',probe=args[0]==='--check';
 if(local||probe)args.shift();
 const [route]=args;
 ensure(args.length<=(probe?0:1)&&(!route||/^[a-z][a-z0-9-]{0,40}$/.test(route)),'未知参数');
 const old=verify(root),latest=local?old:await online();
 if(latest!==old&&!probe)return change(latest,old,route);
 const result=(local?'local':latest===old?'current':'available')+' '+latest.slice(0,10);
 if(!route)return result;
 phase='section';ensure(Object.hasOwn(direct,route),'查无该专项');
 const [name,...heads]=direct[route],body=doc(root,'模块/'+name+'.md');
 const parts=[...heads.map(title=>section(body,title)),...supplement(route)];
 return [result,...parts.map(t=>t.replace(/^> (?:直读先运行|单独调用先运行) node [^\n]+\n\n?/gm,''))].join('\n\n');
}
try{console.log(await run())}
catch(e){
 const detail=e.code||e.status||e.signal||e.message.split('\n')[0].slice(0,70);
 console.error('核版受阻 ['+phase+'] '+detail+(own&&['gh','git'].includes(phase)?' 请核对本人登录、私库访问与网络。':''));
 process.exitCode=1;
}

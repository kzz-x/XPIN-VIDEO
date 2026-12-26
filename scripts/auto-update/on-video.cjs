'use strict';
const path=require('node:path');
const mode='company';
const agentDirs={agents:'.agents',claude:'.claude',gemini:'.gemini/config'};
const edit='模块/creator-production-tools/references/剪辑口播与成片交接.md';
const outputs='模块/creator-production-tools/references/录制与正式导出.md';
const shots='模块/creator-director/references/分镜与镜头衔接.md';
const routes={
 entry:[['SKILL.md','intro']],
 style:[[edit,'### 先定交付范围'],[edit,'### PR 字幕样式与复开']],
 subtitle:[[edit,'## 口播字幕校对、拆条与 PR 交付']],
 sequence:[[edit,'## PR 工程与序列定位']],
 jump:[[shots,'### 3. 跳切虚焦转场']],
 export:[[outputs,'## 三、交付文件验收']],
 frames:[[outputs,'## HTML 逐帧输出与版本核验']],
 formats:[[outputs,'## 二、正式导出四档规格']]
};

function resolveRoute(args){
 const route=args[0]||'entry';
 if(route==='section'&&args.length===3&&/^#{1,6} [^\r\n]+$/.test(args[2])&&/\.md$/.test(args[1]))return [[args[1],args[2]]];
 if(args.length>1||!Object.hasOwn(routes,route))throw Error('unknown-video-section');
 return routes[route];
}
function open(args,ctx,tools=require('./updater.cjs')){
 const parts=resolveRoute(args);
 const {expect,home,check,previous,excerpt}=ctx;
 const local=()=>tools.run({mode,action:'status'});
 const before=local();
 const heads={revision:tools.gitSnapshot(mode,true)};

 const matches=previous&&['current','updated'].includes(previous.status)&&previous.mode===mode&&previous.hash===before.hash&&
   previous.revision===heads.revision&&previous.core===heads.core;
 let state;
 if(matches){
  state={...before,...heads,status:'current'};
 }else{
  state=tools.run({mode,action:check?'check':'update'},{
   remote(){
    const release=tools.gitSnapshot(mode);
    expect(release.revision===heads.revision,'source-changed-during-fetch');

    return release;
   }
  });
 }
 const proof={mode,status:state.status,...heads,hash:state.hash,files:state.files,targets:state.targets,
  route:args[0]||'entry',inspection:matches?'heads':'snapshot'};
 if(state.status==='available')return {proof:{...proof,nextHash:state.nextHash},body:''};
 expect(local().hash===state.hash,'local-changed-during-check');
 const dir=path.join(home,agentDirs[state.targets[0]],'skills','chadian-video');
 const fresh=tools.load(home,dir,mode);
 expect(fresh.hash===state.hash,'post-check-mismatch');
 const found=parts.map(([file,title])=>{
  const b=fresh.map.get(file);expect(b&&file.endsWith('.md'),'not-a-published-card');
  if(title==='intro')return b.toString('utf8').split(/\n## /)[0].trim();
  return excerpt(b,title);
 });
 return {proof:{...proof,entry:path.join(dir,'SKILL.md'),read:parts.map(([file,title])=>[file,title])},body:found.join('\n\n')};
}
module.exports={open,resolveRoute};

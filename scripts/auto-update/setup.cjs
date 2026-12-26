'use strict';
// Local reviewed copy only. This installer does not start an updater, register a task or change instructions.
const fs=require('node:fs'),p=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const home=os.homedir(),root=p.join(home,'.chadian-update');
const files={
  "use.cjs": "65d125e2ba22f44ac2edb12f57e3b4f11fa24aef297af1fe9ec390084a642739",
  "on-cli.cjs": "b7cba0f866a69ddf4fa8c74f82e55bde2047d12589188c3a7c1c6739d3afc3d8",
  "updater.cjs": "29a88838df4c1ad91dde12cec391fb8758100be28cced583c81253402affc69e",
  "on-video.cjs": "cbdc7a1fcfcfd5d25dea1c96257e502637a8086965e5c7c1cd9615533772e835",
  "cli/standard/update.cjs": "3237b5e130b68581888a7bd0dc4be8b5697e68176b7a0c9952cc55b02824f49b",
  "cli/standard/tools/update.mjs": "874368bcb36016c72a80d03f5e6f68a3f455f388428f93decb468b57139bfabb",
  "cli/standard/scripts/platform.mjs": "90affa528f8481faba5e58a97a5c793f29acbce721242e576cbe6f6dec76d178"
};
const must=(ok,msg)=>{if(!ok)throw Error(msg)};
const stat=f=>fs.lstatSync(f,{throwIfNoEntry:false});
const guard=(dir)=>{
 const rel=p.relative(home,dir);
 must(!rel.startsWith('..')&&!p.isAbsolute(rel),'unexpected directory');
 let curr=home;
 for(const part of rel.split(p.sep)){
  curr=p.join(curr,part);
  const s=stat(curr);
  if(!s)break;
  must(s.isDirectory()&&!s.isSymbolicLink(),'folder conflict');
 }
};
function setup(){
 must(process.argv.length===2,'no arguments expected');
 must(!home.startsWith('\\\\')&&!p.relative(home,fs.realpathSync(home)),'expected a local home directory');
 const planned=[];
 for(const [n,h]of Object.entries(files)){
  const src=p.join(__dirname,n),dst=p.join(root,n);
  guard(p.dirname(dst));must(stat(src)?.isFile()&&!stat(src).isSymbolicLink(),'source conflict');
  const b=fs.readFileSync(src);must(crypto.createHash('sha256').update(b).digest('hex')===h,'source verification failed '+n);
  if(stat(dst)){
   must(stat(dst).isFile()&&stat(dst).nlink===1&&fs.readFileSync(dst).equals(b),'existing tool differs, preserve and review '+n);
  }else planned.push({dst,b});
 }
 for(const {dst,b}of planned){
  fs.mkdirSync(p.dirname(dst),{recursive:true,mode:0o700});guard(p.dirname(dst));
  fs.writeFileSync(dst,b,{flag:'wx',mode:0o600});
  must(b.equals(fs.readFileSync(dst)),'copy verification failed');
 }
 console.log(JSON.stringify({root,checked:Object.keys(files).length,added:planned.length}));
}
try{setup()}catch(e){console.error(e.message);process.exitCode=1}

import {accessSync,constants,statSync} from 'node:fs';
import {homedir} from 'node:os';
import {delimiter,dirname,isAbsolute,join,posix,win32} from 'node:path';
import {execFileSync} from 'node:child_process';

export function supported(platform=process.platform,arch=process.arch){
  return ['darwin','win32'].includes(platform)&&['arm64','x64'].includes(arch);
}
export function targetPath(target,home=homedir(),env=process.env,platform=process.platform){
  const p=platform==='win32'?win32:posix;
  const dirs={
    agy:p.join(home,'.gemini','config','skills'),
    shared:p.join(home,'.agents','skills'),
    codex:p.join(env.CODEX_HOME||p.join(home,'.codex'),'skills'),
    opencode:p.join(env.XDG_CONFIG_HOME||p.join(home,'.config'),'opencode','skills')
  };
  if(!Object.hasOwn(dirs,target)||!p.isAbsolute(dirs[target]))throw Error('目标无效，请指定 agy、shared、codex 或 opencode。');
  return p.join(dirs[target],'chadian-cli');
}
export function programPath(name,env=process.env){
  const mac=process.platform==='darwin';
  if(name==='chrome')return env.CHADIAN_CHROME||(mac?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':'C:/Program Files/Google/Chrome/Application/chrome.exe');
  if(name==='blender')return env.CHADIAN_BLENDER||(mac?'/Applications/Blender.app/Contents/MacOS/Blender':'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe');
  throw Error('Unknown media tool');
}
// Only use absolute entries. Finder-launched apps may not inherit the shell PATH.
export function userPath(env=process.env){
  const dirs=(env.PATH||'').split(delimiter).map(s=>s.replace(/^"|"$/g,'')).filter(isAbsolute);
  dirs.push(dirname(process.execPath));
  if(process.platform==='darwin'){
    const brew=['/opt/homebrew/bin','/usr/local/bin'];
    dirs.push(...(process.arch==='arm64'?brew:brew.reverse()),join(homedir(),'.local','bin'),'/usr/bin','/bin');
  }else if(process.platform==='win32'&&env.APPDATA)dirs.push(join(env.APPDATA,'npm'));
  return [...new Set(dirs)].join(delimiter);
}
function executable(file){
  try{
    accessSync(file,constants.X_OK);
    return statSync(file).isFile();
  }catch{return false}
}
export function findTool(name,env=process.env){
  const override=name==='lark-cli'&&env.CHADIAN_LARK_CLI;
  const names=process.platform==='win32'?[name+'.exe',name+'.cmd']:[name];
  if(override){
    if(isAbsolute(override)&&names.includes(override.split(/[\\/]/).pop())&&executable(override))return override;
    throw Object.assign(Error('CHADIAN_LARK_CLI 应为本人安装的飞书 CLI 的可执行文件绝对路径。'),{code:'LARK_PATH'});
  }
  for(const dir of userPath(env).split(delimiter)){
    for(const leaf of names){
      const file=join(dir,leaf);
      if(executable(file))return file;
    }
  }
  throw Object.assign(Error('未找到 '+name+'。请检查当前用户的 PATH。'),{code:name==='lark-cli'?'LARK_PATH':'MISSING_TOOL'});
}
// Windows npm wrappers require cmd. All switches and values passed to it are fixed or allowlisted.
export function runTool(file,args,opts){
  if(process.platform!=='win32'||!file.toLowerCase().endsWith('.cmd'))return execFileSync(file,args,opts);
  if(!isAbsolute(file)||/["%\r\n]/.test(file)||!args.every(a=>a==='差点后期'||a==='@larksuite/cli@1.0.96'||/^[\w.+:/=-]+$/.test(a)))
    throw Error('不支持该命令路径或参数。');
  return execFileSync(join(process.env.SystemRoot,'System32','cmd.exe'),
    ['/d','/v:off','/s','/c','""'+file+'" '+args.join(' ')+'"'],{...opts,windowsVerbatimArguments:true});
}

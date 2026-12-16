import { readFile,writeFile,mkdir,rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname,resolve } from 'node:path';
import { brotliDecompressSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import chromium from '@sparticuz/chromium';
import type { LaunchOptions } from 'puppeteer-core';
import { ROOT,exists,run } from './util.js';
const require=createRequire(import.meta.url);
/** All browser and shared-library bytes come from locked npm packages, never a browser CDN. */
export async function browserOptions():Promise<LaunchOptions>{
 const base=resolve(dirname(require.resolve('@sparticuz/chromium')),'..');
 const pkg=JSON.parse(await readFile(resolve(base,'package.json'),'utf8'));
 const support=resolve(ROOT,'.cache/chromium-support',pkg.version);await mkdir(support,{recursive:true});
 if(!await exists(resolve(support,'lib/libnspr4.so'))){const tar=resolve(support,'support.tar');await writeFile(tar,brotliDecompressSync(await readFile(resolve(base,'bin/al2023.tar.br'))));await run('tar',['-xf',tar,'-C',support,'--no-same-owner','--no-same-permissions']);await rm(tar);}
 const env={...process.env,LD_LIBRARY_PATH:resolve(support,'lib')+(process.env.LD_LIBRARY_PATH?':'+process.env.LD_LIBRARY_PATH:'')};
 chromium.setGraphicsMode=false;
 let executable=await chromium.executablePath();
 let version='';try{version=execFileSync(executable,['--version'],{env,encoding:'utf8'});}catch{}
 if(!version.includes(pkg.version.split('.')[0]+'.')){await rm(executable,{force:true});executable=await chromium.executablePath();}
 await writeFile(resolve(ROOT,'.cache/browser.json'),JSON.stringify({executable,env:{LD_LIBRARY_PATH:env.LD_LIBRARY_PATH},version:pkg.version},null,2));
 return {args:[...chromium.args.filter(x=>x!=='--disable-web-security'&&x!=='--allow-running-insecure-content'),'--allow-file-access-from-files'],executablePath:executable,env,headless:true,defaultViewport:{width:1920,height:1080,deviceScaleFactor:1},protocolTimeout:180000};
}

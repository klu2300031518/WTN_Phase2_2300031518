import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {cpSync,copyFileSync} from 'node:fs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
function run(cwd,cmd){
 const p=spawnSync(cmd,{cwd,shell:true,stdio:'inherit'})
 if(p.status!==0)throw Error('Build failed: '+cmd)
}
run('backend','mvn -ntp package')
for(const app of ['react','angular']){
 run('frontend/'+app,'npm ci --no-audit --no-fund')
 run('frontend/'+app,'npm run build')
}
cpSync('frontend/react/dist','preview/site',{recursive:true})
copyFileSync('backend/monolith/target/monolith-1.0.jar','preview/iris.jar')
console.log('Preview updated. Restart Iris to use this build.')

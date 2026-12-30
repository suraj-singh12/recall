const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const ref='9ab91938aaff83c9b3c4cefaa4c8ee43c43469d9'
function source(file){
 return cp.execFileSync('git',['show',ref+':feasibility/rcl0/'+file],{encoding:'utf8'})
}
module.exports=source
if(require.main===module){
 const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'ref-'))
 try{
  const routes=source('routes.cjs')
   .replace('process.kill(process.pid',"fs.writeFileSync(process.argv[3]+'.ready','inserted');process.kill(process.pid")
   .replace("assert.equal(child.signal,'SIGKILL');","assert.ifError(child.error);assert.equal(child.status,1);assert.equal(fs.readFileSync(file+'.ready','utf8'),'inserted');")
  const browser=source('browser.cjs')
   .replace('[375,1440]','[320,375,414,1440]')
   .replace("width===375?'Android':'Mac'","width<500?'Android':'Windows'")
   .replace('headless:true','headless:true,chromiumSandbox:true')
  for(const [name,code] of Object.entries({routes,browser})){
   const file=path.join(tmp,name+'.cjs')
   fs.writeFileSync(file,code)
   cp.execFileSync(process.execPath,[file,'chromium',process.env.EDGE],{stdio:'inherit'})
  }
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
}

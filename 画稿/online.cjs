// 桌面和手机共享精简的在线版。网络缓慢时，所有功能都可以使用内嵌缩略图。
const fs=require('node:fs')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
process.chdir(__dirname)
async function paintSite(){
 const data={}
 const art=['1','2','3','4','6']
 const names=['cover',...art,'tooth']
 fs.mkdirSync('../art',{recursive:true})
 for(const key of names){
  const pic=await loadImage('网站插画/'+key+(key==='tooth'?'.png':'.webp'))
  const copy=(w,q)=>{
   const c=createCanvas(w,Math.round(w*pic.height/pic.width)),g=c.getContext('2d')
   g.imageSmoothingQuality='high';g.drawImage(pic,0,0,c.width,c.height)
   return c.toBuffer('image/webp',q)
  }
  if(key==='tooth'){
   const c=createCanvas(48,48);c.getContext('2d').drawImage(pic,0,0)
   data[key]='data:image/png;base64,'+c.toBuffer('image/png').toString('base64')
  }else{
   data[key]='data:image/webp;base64,'+(key==='cover'?copy(720,79):copy(265,52)).toString('base64')
   if(art.includes(key))fs.writeFileSync('../art/'+key+'.webp',copy(1050,78))
  }
 }
 const doc=fs.readFileSync('album.html.in','utf8')
 .replace(/@([a-z0-9]+)\.(svg|webp|png)@/g,(_,key,kind)=>data[key]||'data:image/svg+xml;base64,'+fs.readFileSync('网站插画/'+key+'.'+kind).toString('base64'))
 .replace('<script>','<script>\nwindow.albums=[null,"art/1.webp","art/2.webp","art/3.webp","art/4.webp","art/6.webp"]')
 new Function(doc.split('<script>')[1].split('</script>')[0])
 fs.writeFileSync('../index.html',doc)
 console.log('initial bytes',Buffer.byteLength(doc),'compressed',require('node:zlib').gzipSync(doc).length)
}
paintSite().catch(e=>{console.error(e);process.exitCode=1})

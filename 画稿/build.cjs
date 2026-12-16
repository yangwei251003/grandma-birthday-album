const fs=require('node:fs')
process.chdir(__dirname)
const doc=fs.readFileSync('album.html.in','utf8').replace(/@([a-z0-9]+\.(svg|webp|png))@/g,(_,name,kind)=>{
 const bytes=fs.readFileSync('网站插画/'+name)
 return 'data:image/'+(kind==='svg'?'svg+xml':kind)+';base64,'+bytes.toString('base64')
})
fs.writeFileSync('../奶奶的生日信.html',doc)
new Function(doc.split('<script>')[1].split('</script>')[0])
console.log('standalone HTML',doc.length)

// Jana icons/pembuka/*.png dan pautan apple-touch-startup-image dalam index.html.
// Latar kosong dengan sengaja: animasi #splash bermula dari latar ini, jadi ikon statik akan berkelip.
// Guna: node scripts/build_splash.js
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const akar=path.join(__dirname,'..'),dir=path.join(akar,'icons/pembuka');
const WARNA={light:'f1f5f2',dark:'070b09'}; // sama dengan --bg1 dalam tema.css
const SAIZ=[[320,568,2],[375,667,2],[414,736,3],[375,812,3],[414,896,2],[414,896,3],[390,844,3],[428,926,3],[393,852,3],[430,932,3],[402,874,3],[420,912,3],[440,956,3]];
const keping=(t,d)=>{const b=Buffer.alloc(12+d.length);b.writeUInt32BE(d.length,0);b.write(t,4,'latin1');d.copy(b,8);b.writeUInt32BE(zlib.crc32(b.subarray(4,8+d.length)),8+d.length);return b};
const png=(w,h,hex)=>{const i=Buffer.alloc(13);i.writeUInt32BE(w,0);i.writeUInt32BE(h,4);i[8]=1;i[9]=3; // palet 1-bit
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),keping('IHDR',i),keping('PLTE',Buffer.from(hex,'hex')),keping('IDAT',zlib.deflateSync(Buffer.alloc((Math.ceil(w/8)+1)*h),{level:9})),keping('IEND',Buffer.alloc(0))])};
fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
const pautan=[];
for(const [w,h,r] of SAIZ)for(const m in WARNA){const n=`${w*r}x${h*r}-${m}.png`;fs.writeFileSync(path.join(dir,n),png(w*r,h*r,WARNA[m]));
  pautan.push(`<link rel="apple-touch-startup-image" media="(device-width:${w}px) and (device-height:${h}px) and (-webkit-device-pixel-ratio:${r}) and (orientation:portrait) and (prefers-color-scheme:${m})" href="icons/pembuka/${n}">`)}
const f=path.join(akar,'index.html');let s=fs.readFileSync(f,'utf8').replace(/<link rel="apple-touch-startup-image"[^>]*>\n/g,'');
const tanda=/(<link rel="apple-touch-icon"[^>]*>\n)/;if(!tanda.test(s))throw Error('apple-touch-icon tiada');
fs.writeFileSync(f,s.replace(tanda,(m)=>m+pautan.join('\n')+'\n'));console.log(pautan.length,'gambar');

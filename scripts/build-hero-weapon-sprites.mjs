// Pack generated, hero-specific weapon stances into transparent runtime atlases.
import fs from 'node:fs/promises';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const heroes = ['kyle','eric','kristen','rochelle','vickie','donald','jonah'];
const poses = [
  {name:'ready', grip:[.70,.43], angle:-1.02},
  {name:'windup', grip:[.70,.49], angle:-1.82},
  {name:'strike', grip:[.89,.30], angle:-.12},
  {name:'recover', grip:[.70,.39], angle:.62},
];
const browser = await chromium.launch({headless:true});
try {
  const page = await browser.newPage();
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4173');
  await fs.mkdir('sprites/runtime', {recursive:true});
  const manifest = {};
  for (const hero of heroes) {
    const packed = await page.evaluate(async ({hero,poses}) => {
      const source = new Image(); source.src=`output/imagegen/hero-weapon-poses/${hero}.png`; await source.decode();
      const cellW=source.naturalWidth/2,cellH=source.naturalHeight/2;
      const atlas=document.createElement('canvas');atlas.width=1920;atlas.height=192;
      const out=atlas.getContext('2d'),frames=[];
      for(let index=0;index<poses.length;index++){
        const col=index%2,row=Math.floor(index/2),scratch=document.createElement('canvas');scratch.width=cellW;scratch.height=cellH;
        const ctx=scratch.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,col*cellW,row*cellH,cellW,cellH,0,0,cellW,cellH);
        const pixels=ctx.getImageData(0,0,cellW,cellH),data=pixels.data;let left=cellW,top=cellH,right=-1,bottom=-1;
        for(let y=0;y<cellH;y++)for(let x=0;x<cellW;x++){
          const at=(y*cellW+x)*4,r=data[at],g=data[at+1],b=data[at+2];
          if(data[at+3]<40||(r>205&&g<112&&b<118))data[at+3]=0;
          if(data[at+3]>=32){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
        }
        if(right<left||bottom<top)throw Error(`Empty weapon pose: ${hero}/${poses[index].name}`);
        const w=right-left+1,h=bottom-top+1,scale=Math.min(380/w,148/h),dw=w*scale,dh=h*scale;
        const dx=index*480+(480-dw)/2,dy=181-dh;
        ctx.putImageData(pixels,0,0);out.imageSmoothingEnabled=true;
        out.drawImage(scratch,left,top,w,h,dx,dy,dw,dh);
        const gripX=poses[index].grip[0]*cellW,gripY=poses[index].grip[1]*cellH;
        frames.push({name:poses[index].name,x:index*480,y:0,w:480,h:192,runtime:{x:index*480,y:0,w:480,h:192},sheetSource:`output/imagegen/hero-weapon-poses/${hero}.png`,source:{x:col*cellW+left,y:row*cellH+top,w,h},grip:{x:(480-dw)/2+(gripX-left)*scale,y:dy+(gripY-top)*scale},angle:poses[index].angle});
      }
      return {png:atlas.toDataURL('image/png').split(',')[1],frames};
    },{hero,poses});
    await fs.writeFile(`sprites/runtime/player_${hero}-weapon.png`,Buffer.from(packed.png,'base64'));
    manifest[hero]={sheet:`sprites/runtime/player_${hero}-weapon.png`,frames:packed.frames};
  }
  await fs.writeFile('sprites/runtime/hero-weapon-frames.json',JSON.stringify({cell:{w:480,h:192,baseline:181},heroes:manifest},null,2)+'\n');
  await fs.writeFile('sprites/runtime/hero-weapon-frames.js',`window.RoughWeaponFrames=${JSON.stringify(manifest)};\n`);
  console.log(`Built four weapon-ready and swing poses for ${heroes.length} heroes.`);
} finally { await browser.close(); }

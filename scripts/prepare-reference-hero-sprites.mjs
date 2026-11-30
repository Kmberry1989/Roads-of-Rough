// Repack the generated Donald/Jonah source grids into the existing hero-builder inputs.
import fs from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const heroes=['donald','jonah'];
const browser=await chromium.launch({headless:true});
try{
  const page=await browser.newPage();
  await page.goto(process.env.GAME_URL||'http://127.0.0.1:4173');
  await fs.mkdir('sprites/workbench',{recursive:true});
  for(const hero of heroes){
    const result=await page.evaluate(async hero=>{
      const load=async path=>{const img=new Image();img.src=path;await img.decode();return img;};
      const actionPath=`output/imagegen/hero-actions/player_${hero}-actions.png`;
      const gaitPath=`output/imagegen/hero-actions/player_${hero}-gait.png`;
      const actions=await load(actionPath),gait=await load(gaitPath);
      const boundaries=(size,count)=>Array.from({length:count+1},(_,i)=>Math.round(size*i/count));
      const ax=boundaries(actions.width,5),ay=boundaries(actions.height,7),gx=boundaries(gait.width,4),gy=boundaries(gait.height,4);
      const expandedRows=[0,1,3,4,5,6],expanded=document.createElement('canvas');expanded.width=actions.width;expanded.height=Math.round(actions.height*6/7);
      const ectx=expanded.getContext('2d');
      for(let row=0;row<6;row++)for(let col=0;col<5;col++){
        const sourceRow=expandedRows[row];ectx.drawImage(actions,ax[col],ay[sourceRow],ax[col+1]-ax[col],ay[sourceRow+1]-ay[sourceRow],ax[col],Math.round(row*expanded.height/6),ax[col+1]-ax[col],Math.round((row+1)*expanded.height/6)-Math.round(row*expanded.height/6));
      }
      const base=document.createElement('canvas');base.width=1536;base.height=1400;const bctx=base.getContext('2d');
      const bx=boundaries(base.width,5),by=boundaries(base.height,5);
      // Fill the legacy slots from the new action source so existing game clips
      // keep their shared indices while using Donald/Jonah's own artwork.
      const gaitPose=i=>[gx[i%4],gy[Math.floor(i/4)],gx[i%4+1]-gx[i%4],gy[Math.floor(i/4)+1]-gy[Math.floor(i/4)]];
      const map=[
        ['a',0,0],['a',0,1],['a',0,2],['a',0,3],['a',0,4],
        ['a',1,0],['a',2,0],['a',2,1],['a',0,0],['a',2,2],
        ['a',2,3],['a',2,4],['g',7],['g',2],['g',5],['g',8],['g',9],
        ['a',2,2],['a',4,3],['a',0,4],['a',3,0],['a',4,1],['a',4,4],['a',5,3],['a',5,4]
      ];
      for(let i=0;i<map.length;i++){
        const row=Math.floor(i/5),col=i%5,dx=bx[col],dy=by[row],dw=bx[col+1]-dx,dh=by[row+1]-dy,m=map[i];
        if(m[0]==='a')bctx.drawImage(actions,ax[m[2]],ay[m[1]],ax[m[2]+1]-ax[m[2]],ay[m[1]+1]-ay[m[1]],dx,dy,dw,dh);
        else {const [sx,sy,sw,sh]=gaitPose(m[1]);bctx.drawImage(gait,sx,sy,sw,sh,dx,dy,dw,dh);}
      }
      const additions=document.createElement('canvas');additions.width=1024;additions.height=320;const actx=additions.getContext('2d');
      for(let pose=0;pose<2;pose++){
        const [sx,sy,sw,sh]=gaitPose(pose?1:4),scale=Math.min(512/sw,320/sh),dw=sw*scale,dh=sh*scale;
        actx.drawImage(gait,sx,sy,sw,sh,pose*512+(512-dw)/2,(320-dh)/2,dw,dh);
      }
      const png=canvas=>canvas.toDataURL('image/png').split(',')[1];
      return {expanded:png(expanded),base:png(base),additions:png(additions),source:actionPath};
    },hero);
    await fs.writeFile(`sprites/workbench/player_${hero}.png`,Buffer.from(result.base,'base64'));
    await fs.writeFile(`sprites/workbench/player_${hero}-walk-additions.png`,Buffer.from(result.additions,'base64'));
    await fs.copyFile(`output/imagegen/hero-actions/player_${hero}-gait.png`,`sprites/workbench/player_${hero}-gait-cycles.png`);
    await fs.writeFile(`sprites/workbench/player_${hero}-expanded-poses-transparent.png`,Buffer.from(result.expanded,'base64'));
    await fs.writeFile(`output/imagegen/hero-actions/player_${hero}-expanded-style.png`,Buffer.from(result.expanded,'base64'));
    console.log(`Prepared ${hero} source inputs from ${result.source}`);
  }
}finally{await browser.close();}

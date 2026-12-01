// Development-only: preserve the originals and pack measured poses into anchored cells.
import fs from 'node:fs/promises';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const cuts = {
  kyle: [[18,246,[20,202,393,674,952,1240,1512]],[263,484,[20,253,517,777,1013,1268,1512]],[502,722,[20,208,374,560,777,990,1163,1342,1512]],[740,972,[20,259,552,868,1066,1344]]],
  eric: [[15,241,[18,216,414,699,981,1264,1518]],[255,476,[18,249,518,774,1014,1270,1518]],[490,710,[18,194,365,535,774,979,1161,1342,1518]],[725,955,[18,258,544,855,1090,1344]]],
  kristen: [[18,244,[18,196,386,662,946,1222,1514]],[256,481,[18,242,507,757,1003,1266,1514]],[494,722,[18,201,375,546,778,979,1153,1340,1514]],[735,972,[18,261,547,853,1088,1350]]],
  rochelle: [[18,246,[20,208,394,675,952,1240,1512]],[262,484,[20,253,517,777,1013,1268,1512]],[502,722,[20,208,374,560,777,989,1165,1343,1512]],[739,973,[20,259,552,868,1065,1344]]],
  vickie: [[18,247,[20,216,398,678,953,1234,1514]],[262,491,[20,258,520,778,1013,1268,1514]],[507,732,[20,204,375,556,771,977,1150,1340,1514]],[747,975,[20,259,546,853,1077,1344]]],
  donald: [[0,280,[0,307,614,922,1229,1536]],[280,560,[0,307,614,922,1229,1536]],[560,840,[0,307,614,922,1229,1536]],[840,1120,[0,307,614,922,1229,1536]],[1120,1400,[0,307,614,922,1229,1536]]],
  jonah: [[0,280,[0,307,614,922,1229,1536]],[280,560,[0,307,614,922,1229,1536]],[560,840,[0,307,614,922,1229,1536]],[840,1120,[0,307,614,922,1229,1536]],[1120,1400,[0,307,614,922,1229,1536]]],
};
const browser = await chromium.launch({ headless:true });
try {
  const page = await browser.newPage(); await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4173');
  await fs.mkdir('sprites/runtime', {recursive:true});
  const manifest = {};
  const pack = async ({hero,rows,special=false,runPoseSource=null}) => {
      const hasSeparateSpecial=['kyle','eric','kristen','rochelle','vickie'].includes(hero);
      const sourcePath=`sprites/workbench/player_${hero}${special&&hasSeparateSpecial ? "-special" : ""}.png`;
      const source = new Image();source.src=sourcePath;await source.decode();
      const c=document.createElement('canvas');c.width=source.width;c.height=source.height;
      const ctx=c.getContext('2d');ctx.drawImage(source,0,0);const pixels=ctx.getImageData(0,0,c.width,c.height),d=pixels.data;
      const isPink=(r,g,b)=>r>60&&b>15&&r>g*1.45&&b>g*1.05&&Math.abs(r-b)<240;
      for(let i=0;i<d.length;i+=4)if(isPink(d[i],d[i+1],d[i+2])||d[i+3]<96)d[i+3]=0;
      const clearFxSeeds=(x0,y0,x1,y1,isFx)=>{
        const seeds=[];
        for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const at=(y*c.width+x)*4;if(d[at+3]>=32&&isFx(d[at],d[at+1],d[at+2]))seeds.push([x,y]);}
        for(const [x,y] of seeds)for(let oy=-2;oy<=2;oy++)for(let ox=-2;ox<=2;ox++){
          if(ox*ox+oy*oy>5)continue;const nx=x+ox,ny=y+oy;if(nx<x0||nx>=x1||ny<y0||ny>=y1)continue;
          const at=(ny*c.width+nx)*4,r=d[at],g=d[at+1],b=d[at+2];
          if(ox===0&&oy===0||r<85&&g<85&&b<85||r>240&&g>240&&b>240)d[at+3]=0;
        }
      };
      ctx.putImageData(pixels,0,0);
      // A 3/4-scale sheet retains source detail at the game's rendered size
      // while keeping the seven-character roster within browser texture memory.
      const atlas=document.createElement('canvas');atlas.width=2400;atlas.height=special?384:2496;const out=atlas.getContext('2d');out.scale(.75,.75);const frames=[];let index=0;
      for(const [rowTop,bottom,xs] of (special?[]:rows)) for(let cell=0;cell<xs.length-1;cell++){
        const top=!special&&index===17?rowTop-16:rowTop;
        const left=xs[cell]+2,right=xs[cell+1]-2,w=right-left,h=bottom-top;
        // Remove the source sheets' baked starbursts and sparkles. Combat trails
        // and impacts are drawn by the independent canvas-effects pass.
        if([2,3,4,5,20,22,23,24].includes(index))clearFxSeeds(left,top,right,bottom,(r,g,b)=>r>235&&g>95&&b<90&&r>g*1.03);
        // Pink kick arcs are confined to these action cells; preserve neutral
        // shoe highlights and the hero's skin and costume colors.
        if([9,10,11].includes(index))clearFxSeeds(left+Math.floor(w*.68),top+Math.floor(h*.34),right,bottom-18,(r,g,b)=>r>230&&b>180&&g<240||r>238&&g>238&&b>238);
        const seen=new Uint8Array(w*h);let largest=[];const components=[];
        // Locate the body rather than anchoring on detached dust/spark effects.
        for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
          const local=(y-top)*w+x-left;if(seen[local]||d[(y*c.width+x)*4+3]<96)continue;
          const queue=[local];seen[local]=1;
          let compLeft=right,compRight=left,compTop=bottom,compBottom=top;
          for(let head=0;head<queue.length;head++){const p=queue[head],px=p%w,py=Math.floor(p/w),gx=left+px,gy=top+py;compLeft=Math.min(compLeft,gx);compRight=Math.max(compRight,gx);compTop=Math.min(compTop,gy);compBottom=Math.max(compBottom,gy);for(const [nx,ny]of[[px-1,py],[px+1,py],[px,py-1],[px,py+1]]){if(nx<0||nx>=w||ny<0||ny>=h)continue;const n=ny*w+nx;if(!seen[n]&&d[((ny+top)*c.width+nx+left)*4+3]>=96){seen[n]=1;queue.push(n);}}}
          const component={pixels:queue,count:queue.length,left:compLeft,right:compRight,top:compTop,bottom:compBottom};
          components.push(component);if(queue.length>largest.length)largest=queue;
        }
        let baseline=top,bodyLeft=right,bodyRight=left;for(const p of largest){const x=left+p%w,y=top+Math.floor(p/w);baseline=Math.max(baseline,y);bodyLeft=Math.min(bodyLeft,x);bodyRight=Math.max(bodyRight,x);}
        // Retain the body and nearby floor-level shoe fragments; discard detached FX and edge specks.
        for(const part of components){
          const isBody=part.pixels===largest;
          const isFoot=!([15,16].includes(index))&&part.count>=8&&part.bottom>=baseline-14&&part.top<=baseline+2&&part.right>=bodyLeft-10&&part.left<=bodyRight+10&&part.left<=bodyRight&&part.right>=bodyLeft;
          if(isBody||isFoot)continue;
          for(const p of part.pixels)d[((top+Math.floor(p/w))*c.width+left+p%w)*4+3]=0;
        }
        // Commit per-frame FX/fragment cleanup before copying this crop.
        ctx.putImageData(pixels,0,0);
        const feet=components.filter(part=>part.pixels===largest||(part.count>=8&&part.bottom>=baseline-14&&part.top<=baseline+2&&part.right>=bodyLeft-10&&part.left<=bodyRight+10&&part.left<=bodyRight&&part.right>=bodyLeft)).flatMap(part=>part.pixels.map(p=>[left+p%w,top+Math.floor(p/w)])).filter(p=>p[1]>=baseline-14&&p[1]<=baseline+2);
        const anchor=[12,13,14].includes(index)?(bodyLeft+bodyRight)/2:index===22?(left+right)/2:(Math.min(...feet.map(p=>p[0]))+Math.max(...feet.map(p=>p[0])))/2;
        const rx=(index%5)*640,ry=Math.floor(index/5)*256;
        out.save();out.beginPath();out.rect(rx,ry,640,256);out.clip();out.drawImage(c,left,top,w,h,rx+320+left-anchor,ry+244+top-baseline,w,h);out.restore();
        frames.push({index,name:(special?['special-ready','special-windup','special-release']:['idle0','idle1','punch0','punch1','punch2','punch3','ready0','kick0','ready1','kick1','kick2','kick3','walk0','walk1','walk2','run0','run1','jump','crouch','guard','hurt','launched','defeat','victory0','victory1'])[index],sheetSource:sourcePath,source:{x:left,y:top,w,h},anchorX:anchor,baseline,runtime:{x:rx*.75,y:ry*.75,w:480,h:192}});index++;
      }
      if(!special&&['kyle','eric','kristen','rochelle','vickie'].includes(hero)){
        const kickPath=`output/imagegen/hero-actions/player_${hero}-kicks.png`,kicks=new Image();kicks.src=kickPath;await kicks.decode();
        const targets=[6,7,9,10,11];
        for(let pose=0;pose<5;pose++){
          const sx=Math.round(pose*kicks.width/5),ex=Math.round((pose+1)*kicks.width/5),sw=ex-sx,sh=kicks.height,scratch=document.createElement('canvas');scratch.width=sw;scratch.height=sh;
          const sctx=scratch.getContext('2d',{willReadFrequently:true});sctx.drawImage(kicks,sx,0,sw,sh,0,0,sw,sh);const img=sctx.getImageData(0,0,sw,sh),px=img.data;
          for(let i=0;i<px.length;i+=4)if(px[i+3]<96)px[i+3]=0;
          // Kyle's generator returned a checkerboard matte. Flood only neutral
          // bright pixels connected to the cell boundary, preserving shoe whites.
          if(hero==='kyle'){
            const seen=new Uint8Array(sw*sh),queue=[];const background=(x,y)=>{const at=(y*sw+x)*4,r=px[at],g=px[at+1],b=px[at+2];return px[at+3]>=96&&Math.max(r,g,b)-Math.min(r,g,b)<10&&(r+g+b)/3>178;};
            for(let x=0;x<sw;x++){if(background(x,0))queue.push(x);if(background(x,sh-1))queue.push((sh-1)*sw+x);}for(let y=0;y<sh;y++){if(background(0,y))queue.push(y*sw);if(background(sw-1,y))queue.push(y*sw+sw-1);}
            for(let head=0;head<queue.length;head++){const at=queue[head];if(seen[at])continue;seen[at]=1;px[at*4+3]=0;const x=at%sw,y=Math.floor(at/sw);for(const [nx,ny]of[[x-1,y],[x+1,y],[x,y-1],[x,y+1]])if(nx>=0&&nx<sw&&ny>=0&&ny<sh&&!seen[ny*sw+nx]&&background(nx,ny))queue.push(ny*sw+nx);}
          }
          sctx.putImageData(img,0,0);const seen=new Uint8Array(sw*sh),parts=[];
          for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){const start=y*sw+x;if(seen[start]||px[start*4+3]<32)continue;const stack=[start];seen[start]=1;let left=x,right=x,top=y,bottom=y;for(let head=0;head<stack.length;head++){const at=stack[head],cx=at%sw,cy=Math.floor(at/sw);left=Math.min(left,cx);right=Math.max(right,cx);top=Math.min(top,cy);bottom=Math.max(bottom,cy);for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){if(!ox&&!oy)continue;const nx=cx+ox,ny=cy+oy;if(nx<0||nx>=sw||ny<0||ny>=sh)continue;const next=ny*sw+nx;if(!seen[next]&&px[next*4+3]>=32){seen[next]=1;stack.push(next);}}}parts.push({pixels:stack,count:stack.length,left,right,top,bottom});}
          if(!parts.length)throw Error(`Empty generated kick pose for ${hero} #${pose}`);const body=parts.reduce((best,part)=>part.count>best.count?part:best,parts[0]);for(const part of parts)if(part!==body)for(const at of part.pixels)px[at*4+3]=0;
          sctx.putImageData(img,0,0);const bw=body.right-body.left+1,bh=body.bottom-body.top+1,footY=Math.max(body.top,body.bottom-20);let footL=sw,footR=-1;
          for(let y=footY;y<=body.bottom;y++)for(let x=body.left;x<=body.right;x++)if(px[(y*sw+x)*4+3]>=32){footL=Math.min(footL,x);footR=Math.max(footR,x);}const anchor=footR>=footL?(footL+footR)/2:(body.left+body.right)/2;
          const target=targets[pose],rx=(target%5)*640,ry=Math.floor(target/5)*256,scale=Math.min(520/bw,220/bh),dw=bw*scale,dh=bh*scale;out.clearRect(rx,ry,640,256);out.imageSmoothingEnabled=false;out.save();out.beginPath();out.rect(rx,ry,640,256);out.clip();out.drawImage(scratch,body.left,body.top,bw,bh,rx+320-anchor*scale,ry+244-dh,dw,dh);out.restore();
          const replacement={index:target,name:['kick0','kick1','kick2','kick3','kick4'][pose],sheetSource:kickPath,source:{x:sx+body.left,y:body.top,w:bw,h:bh},anchorX:sx+anchor,baseline:body.bottom,runtime:{x:rx*.75,y:ry*.75,w:480,h:192},separatedEffects:true};const old=frames.findIndex(frame=>frame.index===target);if(old>=0)frames[old]=replacement;else frames.push(replacement);
        }
      }
      if(!special){
        const additionsPath=`sprites/workbench/player_${hero}-walk-additions.png`;
        const additions=new Image();additions.src=additionsPath;await additions.decode();
        for(let pose=0;pose<2;pose++){
          const sx=pose*additions.width/2,sw=additions.width/2,sh=additions.height;
          const scratch=document.createElement('canvas');scratch.width=sw;scratch.height=sh;const sctx=scratch.getContext('2d',{willReadFrequently:true});sctx.drawImage(additions,sx,0,sw,sh,0,0,sw,sh);
          const img=sctx.getImageData(0,0,sw,sh),px=img.data;let minX=sw,minY=sh,maxX=-1,maxY=-1;
          for(let i=0;i<px.length;i+=4)if(isPink(px[i],px[i+1],px[i+2])||px[i+3]<96)px[i+3]=0;sctx.putImageData(img,0,0);
          for(let y=0;y<sh;y++)for(let x=0;x<sw;x++)if(px[(y*sw+x)*4+3]>=96){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
          if(maxX<minX||maxY<minY)throw Error(`Empty generated walk pose for ${hero} #${pose}`);
          const cw=maxX-minX+1,ch=maxY-minY+1,crop=document.createElement('canvas');crop.width=cw;crop.height=ch;const cctx=crop.getContext('2d');cctx.drawImage(scratch,minX,minY,cw,ch,0,0,cw,ch);
          const targetIndex=50+pose,rx=(targetIndex%5)*640,ry=Math.floor(targetIndex/5)*256,scale=Math.min(360/cw,220/ch),dw=cw*scale,dh=ch*scale;
          out.imageSmoothingEnabled=false;out.save();out.beginPath();out.rect(rx,ry,640,256);out.clip();out.drawImage(crop,0,0,cw,ch,rx+(640-dw)/2,ry+244-dh,dw,dh);out.restore();
          frames.push({index:targetIndex,name:`walk${pose+3}`,sheetSource:additionsPath,source:{x:sx+minX,y:minY,w:cw,h:ch},anchorX:cw/2,baseline:ch,runtime:{x:rx*.75,y:ry*.75,w:480,h:192}});
        }
        const gaitPath=`sprites/workbench/player_${hero}-gait-cycles.png`;
        const gait=new Image();gait.src=gaitPath;await gait.decode();
        const runSheet=runPoseSource?new Image():gait;
        if(runPoseSource){runSheet.src=runPoseSource;await runSheet.decode();}
        const gaitCells=[...['walk5','walk6','walk7'].map((name,i)=>({name,sourceIndex:[0,3,6][i],targetIndex:52+i})),...Array.from({length:8},(_,i)=>({name:`run${i}`,sourceIndex:runPoseSource?i:8+i,targetIndex:55+i,run:true}))];
        for(const pose of gaitCells){
          const source=pose.run?runSheet:gait,sourcePath=pose.run&&runPoseSource?runPoseSource:gaitPath;
          const sx=Math.round((pose.sourceIndex%4)*source.width/4),sy=Math.round(Math.floor(pose.sourceIndex/4)*source.height/(pose.run&&runPoseSource?2:4));
          const ex=Math.round(((pose.sourceIndex%4)+1)*source.width/4),ey=Math.round((Math.floor(pose.sourceIndex/4)+1)*source.height/(pose.run&&runPoseSource?2:4));
          const sw=ex-sx,sh=ey-sy,cell=document.createElement('canvas');cell.width=sw;cell.height=sh;
          const cctx=cell.getContext('2d',{willReadFrequently:true});cctx.drawImage(source,sx,sy,sw,sh,0,0,sw,sh);
          const pixels=cctx.getImageData(0,0,sw,sh),px=pixels.data;
          for(let p=0;p<px.length;p+=4)if((!(pose.run&&runPoseSource)&&isPink(px[p],px[p+1],px[p+2]))||px[p+3]<96)px[p+3]=0;
          cctx.putImageData(pixels,0,0);
          const seen=new Uint8Array(sw*sh),components=[];
          for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){
            const start=y*sw+x;if(seen[start]||px[start*4+3]<96)continue;
            const stack=[start];seen[start]=1;let left=x,right=x,top=y,bottom=y;
            for(let head=0;head<stack.length;head++){
              const at=stack[head],cx=at%sw,cy=Math.floor(at/sw);left=Math.min(left,cx);right=Math.max(right,cx);top=Math.min(top,cy);bottom=Math.max(bottom,cy);
              for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
                if(!ox&&!oy)continue;const nx=cx+ox,ny=cy+oy;if(nx<0||nx>=sw||ny<0||ny>=sh)continue;
                const next=ny*sw+nx;if(!seen[next]&&px[next*4+3]>=96){seen[next]=1;stack.push(next);}
              }
            }
            components.push({pixels:stack,count:stack.length,left,right,top,bottom});
          }
          if(!components.length)throw Error(`Empty gait pose for ${hero}/${pose.name}`);
          const body=components.reduce((largest,part)=>part.count>largest.count?part:largest,components[0]);
          const footParts=components.filter(part=>part===body||(part.count>=12&&part.bottom>=body.bottom-28&&part.top<=body.bottom+3&&part.right>=body.left-24&&part.left<=body.right+24&&part.left<=body.right&&part.right>=body.left));
          for(const part of components)if(!footParts.includes(part))for(const at of part.pixels)px[at*4+3]=0;
          let left=sw,top=sh,right=-1,bottom=-1;
          for(const part of footParts)for(const at of part.pixels){const x=at%sw,y=Math.floor(at/sw);left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
          if(right<left||bottom<top)throw Error(`Could not measure gait pose for ${hero}/${pose.name}`);
          let footLeft=sw,footRight=-1;
          for(const part of footParts)for(const at of part.pixels){const x=at%sw,y=Math.floor(at/sw);if(y>=bottom-18){footLeft=Math.min(footLeft,x);footRight=Math.max(footRight,x);}}
          // Use the body center as a stable root across stride poses. Anchoring
          // to whichever foot reaches the floor shifts the whole sprite side to side.
          const anchor=(left+right)/2,cw=right-left+1,ch=bottom-top+1;
          const target=pose.targetIndex,rx=(target%5)*640,ry=Math.floor(target/5)*256,scale=Math.min(520/cw,210/ch),dw=cw*scale,dh=ch*scale;
          out.imageSmoothingEnabled=false;out.save();out.beginPath();out.rect(rx,ry,640,256);out.clip();
          out.drawImage(cell,left,top,cw,ch,rx+320+(left-anchor)*scale,ry+244-dh,dw,dh);out.restore();
          frames.push({index:target,name:pose.name,sheetSource:sourcePath,source:{x:sx+left,y:sy+top,w:cw,h:ch},anchorX:sx+anchor,baseline:sy+bottom,runtime:{x:rx*.75,y:ry*.75,w:480,h:192},gaitCell:pose.sourceIndex});
        }
      }
      const expandedPath=`output/imagegen/hero-actions/player_${hero}-expanded-style.png`;
      const expanded=new Image();expanded.src=expandedPath;await expanded.decode();
      const maskSource=new Image();maskSource.src=`sprites/workbench/player_${hero}-expanded-poses-transparent.png`;await maskSource.decode();
      const expandedRows=special?[5]:[0,1,2,3,4];
      for(const row of expandedRows)for(let col=0;col<5;col++){
        const sw=expanded.width/5,sh=expanded.height/6,sourceCol=special&&col===3?2:col,sx=sourceCol*sw,sy=row*sh;
        const targetIndex=special?3+col:25+row*5+col;
        const rx=(targetIndex%5)*640,ry=Math.floor(targetIndex/5)*256;
        // The expanded source poses can spill into adjacent grid cells. Read a
        // padded crop, keep its largest component overlapping the intended
        // cell (the fighter), and leave detached effects for the canvas FX pass.
        const padX=Math.round(sw*.36),padY=Math.round(sh*.3),left=Math.max(0,Math.floor(sx)-padX),top=Math.max(0,Math.floor(sy)-padY),right=Math.min(expanded.width,Math.ceil(sx+sw)+padX),bottom=Math.min(expanded.height,Math.ceil(sy+sh)+padY),cw=right-left,ch=bottom-top;
        const scratch=document.createElement('canvas');scratch.width=cw;scratch.height=ch;
        const sctx=scratch.getContext('2d',{willReadFrequently:true});sctx.drawImage(expanded,left,top,cw,ch,0,0,cw,ch);
        const pixels=sctx.getImageData(0,0,cw,ch),px=pixels.data,seen=new Uint8Array(cw*ch),components=[];
        const core={left:sx-left,top:sy-top,right:sx-left+sw,bottom:sy-top+sh};
        // The generated style sheets retain faint colored matte noise around
        // silhouettes. Use the original pose alpha as a gently expanded matte
        // so only the intended fighter can enter this cell's padded crop.
        const matte=document.createElement('canvas');matte.width=cw;matte.height=ch;
        const mctx=matte.getContext('2d',{willReadFrequently:true});mctx.drawImage(maskSource,left,top,cw,ch,0,0,cw,ch);
        const mattePixels=mctx.getImageData(0,0,cw,ch),md=mattePixels.data;
        for(let i=0;i<md.length;i+=4){const a=md[i+3]>=96?255:0;md[i]=md[i+1]=md[i+2]=255;md[i+3]=a;}
        mctx.putImageData(mattePixels,0,0);
        const expandedMatte=document.createElement('canvas');expandedMatte.width=cw;expandedMatte.height=ch;
        const emctx=expandedMatte.getContext('2d');emctx.filter='blur(9px)';emctx.drawImage(matte,0,0);
        const dilation=emctx.getImageData(0,0,cw,ch).data;
        const originalMask=mctx.getImageData(0,0,cw,ch).data;
        for(let i=0;i<px.length;i+=4){
          if(px[i+3]<32)continue;
          px[i+3]=Math.round(px[i+3]*dilation[i+3]/255);if(px[i+3]<32)continue;
          const r=px[i],g=px[i+1],b=px[i+2],outside=originalMask[i+3]===0;
          const redFringe=r>170&&g<105&&b<110;
          const neonFringe=g>205&&r<120&&b>120;
          if(redFringe||neonFringe)px[i+3]=0;
        }
        sctx.putImageData(pixels,0,0);
        for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){
          const start=y*cw+x;if(seen[start]||px[start*4+3]<32)continue;
          const stack=[start];seen[start]=1;let minX=x,maxX=x,minY=y,maxY=y,inside=0;
          for(let head=0;head<stack.length;head++){
            const at=stack[head],cx=at%cw,cy=Math.floor(at/cw);minX=Math.min(minX,cx);maxX=Math.max(maxX,cx);minY=Math.min(minY,cy);maxY=Math.max(maxY,cy);
            if(cx>=core.left&&cx<core.right&&cy>=core.top&&cy<core.bottom)inside++;
            for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
              if(!ox&&!oy)continue;const nx=cx+ox,ny=cy+oy;if(nx<0||nx>=cw||ny<0||ny>=ch)continue;
              const next=ny*cw+nx;if(!seen[next]&&px[next*4+3]>=32){seen[next]=1;stack.push(next);}
            }
          }
          if(inside)components.push({pixels:stack,count:stack.length,inside,left:minX,right:maxX,top:minY,bottom:maxY});
        }
        if(!components.length)throw Error(`No fighter pixels found in ${hero} expanded pose ${row}/${col}`);
        const body=components.reduce((best,part)=>part.inside>best.inside?part:best,components[0]);
        if((row===1&&col>=2)||(row===5&&col===3)){
          const seeds=[];
          for(let y=core.top;y<core.bottom;y++)for(let x=core.left;x<core.right;x++){
            const at=(y*cw+x)*4,r=px[at],g=px[at+1],b=px[at+2];
            if(px[at+3]>=32&&r>235&&g>95&&b<90&&r>g*1.03)seeds.push([x,y]);
          }
          for(const [x,y] of seeds)for(let oy=-2;oy<=2;oy++)for(let ox=-2;ox<=2;ox++){
            if(ox*ox+oy*oy>5)continue;const nx=x+ox,ny=y+oy;if(nx<core.left||nx>=core.right||ny<core.top||ny>=core.bottom)continue;
            const at=(ny*cw+nx)*4,r=px[at],g=px[at+1],b=px[at+2];
            if(ox===0&&oy===0||r<85&&g<85&&b<85||r>240&&g>240&&b>240)px[at+3]=0;
          }
        }
        const mask=new Uint8Array(cw*ch);for(const at of body.pixels)mask[at]=1;
        for(let i=0;i<mask.length;i++){
          const detached= !mask[i];
          if(detached)px[i*4+3]=0;
        }
        sctx.putImageData(pixels,0,0);
        const bodyW=body.right-body.left+1,bodyH=body.bottom-body.top+1;
        // Match the walk/run silhouette height and retain room for hair, hands,
        // and feet. Every source pixel stays inside its runtime cell.
        const scale=Math.min(520/bodyW,220/bodyH),dw=bodyW*scale,dh=bodyH*scale;
        out.imageSmoothingEnabled=false;
        out.save();out.beginPath();out.rect(rx,ry,640,256);out.clip();
        out.drawImage(scratch,body.left,body.top,bodyW,bodyH,rx+(640-dw)/2,ry+244-dh,dw,dh);out.restore();
        const names=special?['special0','special1','special2','special3','special4']:
          ['idle0','idle1','idle2','idle3','idle4','punch0','punch1','punch2','punch3','punch4','hurt0','hurt1','hurt2','hurt3','hurt4','defeat0','defeat1','defeat2','defeat3','defeat4','victory0','victory1','victory2','victory3','victory4'];
        frames.push({index:targetIndex,name:special?names[col]:names[(row*5)+col],sheetSource:expandedPath,source:{x:left+body.left,y:top+body.top,w:bodyW,h:bodyH},anchorX:left+body.left+bodyW/2,baseline:top+body.bottom,runtime:{x:rx*.75,y:ry*.75,w:480,h:192},separatedEffects:true});
      }
      if(!special){
        // The legacy atlas has four duplicate punch poses with baked sparks.
        // Replace those cells with the clean expanded punch artwork; live
        // trails and hit flashes are already drawn on the separate FX layer.
        for(let pose=0;pose<4;pose++){
          const sourceIndex=30+pose,targetIndex=2+pose,sx=(sourceIndex%5)*640,sy=Math.floor(sourceIndex/5)*256,tx=(targetIndex%5)*640,ty=Math.floor(targetIndex/5)*256;
          out.clearRect(tx,ty,640,256);out.drawImage(atlas,sx*.75,sy*.75,480,192,tx,ty,640,256);
          const sourceFrame=frames.find(frame=>frame.index===sourceIndex),targetFrame=frames.find(frame=>frame.index===targetIndex);
          Object.assign(targetFrame,{sheetSource:sourceFrame.sheetSource,source:sourceFrame.source,anchorX:sourceFrame.anchorX,baseline:sourceFrame.baseline,separatedEffects:true});
        }
      }
      if(!special&&hero==='donald'){
        // Frame 42 is a face-down recovery crouch. Hold the preceding
        // face-up landing pose through the final defeat frames instead.
        const sourceFrame=frames.find(frame=>frame.index===41);
        for(const targetIndex of [42,43,44]){
          const sx=(41%5)*640,sy=Math.floor(41/5)*256,tx=(targetIndex%5)*640,ty=Math.floor(targetIndex/5)*256;
          out.clearRect(tx,ty,640,256);out.drawImage(atlas,sx*.75,sy*.75,480,192,tx,ty,640,256);
          Object.assign(frames.find(frame=>frame.index===targetIndex),sourceFrame,{index:targetIndex,name:`defeat${targetIndex-40}`,runtime:{x:tx*.75,y:ty*.75,w:480,h:192}});
        }
      }
      if(!special){
        const thumbPath=`output/imagegen/hero-selection-thumbs/${hero}.png`,thumb=new Image();thumb.src=thumbPath;await thumb.decode();
        const crop=document.createElement('canvas');crop.width=thumb.width;crop.height=thumb.height;const cctx=crop.getContext('2d',{willReadFrequently:true});cctx.drawImage(thumb,0,0);
        const pixels=cctx.getImageData(0,0,crop.width,crop.height).data;let left=crop.width,top=crop.height,right=-1,bottom=-1;
        for(let y=0;y<crop.height;y++)for(let x=0;x<crop.width;x++)if(pixels[(y*crop.width+x)*4+3]>=32){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
        if(right<left||bottom<top)throw Error(`Empty thumbs-up pose for ${hero}`);
        const w=right-left+1,h=bottom-top+1,targetIndex=63,rx=(targetIndex%5)*640,ry=Math.floor(targetIndex/5)*256,scale=Math.min(520/w,210/h),dw=w*scale,dh=h*scale;
        out.imageSmoothingEnabled=true;out.save();out.beginPath();out.rect(rx,ry,640,256);out.clip();out.drawImage(crop,left,top,w,h,rx+(640-dw)/2,ry+244-dh,dw,dh);out.restore();
        frames.push({index:targetIndex,name:'thumbsUp',sheetSource:thumbPath,source:{x:left,y:top,w,h},anchorX:(left+right+1)/2,baseline:bottom,runtime:{x:rx*.75,y:ry*.75,w:480,h:192}});
      }
      // Runtime art is centered with ample padding; keep neighbouring panel-edge pixels out of every crop.
      for(const frame of frames){const x=(frame.index%5)*640,y=Math.floor(frame.index/5)*256;out.clearRect(x,y,640,6);out.clearRect(x,y+250,640,6);out.clearRect(x,y,6,256);out.clearRect(x+634,y,6,256);}
      return {png:atlas.toDataURL().split(',')[1],frames};
  };
  for (const [hero, rows] of Object.entries(cuts)) {
    const runPoseSource=hero==='kyle'?null:`output/imagegen/generated-run-poses/player_${hero}-same-as-kyle.png`;
    const result = await page.evaluate(pack,{hero,rows,runPoseSource});
    const special = await page.evaluate(pack,{hero,rows:[],special:true});
    const portrait=await page.evaluate(async hero=>{
      const source=new Image();source.src=`output/imagegen/hero-portraits-front/${hero}.png`;await source.decode();
      const size=512,scale=Math.min(size/source.naturalWidth,size/source.naturalHeight),width=source.naturalWidth*scale,height=source.naturalHeight*scale;
      const canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
      canvas.getContext('2d').drawImage(source,(size-width)/2,(size-height)/2,width,height);
      return canvas.toDataURL('image/png').split(',')[1];
    },hero);
    await fs.writeFile(`sprites/runtime/player_${hero}.png`,Buffer.from(result.png,'base64'));
    await fs.writeFile(`sprites/runtime/player_${hero}-portrait.png`,Buffer.from(portrait,'base64'));
    await fs.writeFile(`sprites/runtime/player_${hero}-special.png`,Buffer.from(special.png,'base64'));
    manifest[hero]={source:`sprites/workbench/player_${hero}.png`,frames:result.frames,specialSource:special.frames[0].sheetSource,specialFrames:special.frames};
  }
  await fs.writeFile('sprites/runtime/hero-frames.json',JSON.stringify({cell:{w:480,h:192,anchorX:240,baseline:183},heroes:manifest},null,2)+'\n');
  console.log('Built 64 base poses, including eight-pose walk and run clips, thumbs-up holds, and five special poses for each of seven heroes.');
}finally{await browser.close();}

// The original colored-pencil drawings are packed as sheets. Keep cut lines in
// source coordinates so adjacent drawings never bleed into the sprite.
const cuts={
 red:[0,18,15,485,471],blue:[0,548,30,450,457],blueCastle:[0,1012,7,501,497],
 redCastle:[0,26,514,480,501],tree:[0,525,540,476,441],wizard:[0,1081,548,375,436],
 dragon:[1,6,30,524,472],keep:[1,526,6,495,494],bell:[1,1035,35,493,456],
 arch:[1,12,516,512,477],flag:[1,585,516,413,474],cage:[1,1031,507,482,493],
 meadow:[2,0,0,512,512],ford:[2,512,0,512,512],marsh:[2,1024,0,512,512],
 pass:[2,4,520,498,498],fortress:[2,502,517,523,490],wood:[2,1024,512,512,512]
}
for(const [i,id] of ['marker','pencil','ruler','protractor','band','carbon','whiteout','eraser'].entries()){
 cuts['supply-'+id]=[3,(i%4)*443,i>3?443:0,443,443]
}

const artFiles=['army','beasts','sights','gear','motor','hardware','districts','equipment']
const tankIds=[
 ['redScout','blueScout','redHeavy','blueHeavy','redBunker','blueBunker'],
 ['bomb','steel','sandbags','citadel','magnet','drain'],
 ['depot','quarry','dunes','foundry','canal','crossing','front','fort'].map(k=>'tank-'+k),
 ['marker','pencil','ruler','protractor','band','carbon','whiteout','eraser'].map(k=>'tankSupply-'+k)
]
const customCuts={redScout:[60,75,432,385],blueScout:[530,78,445,380],redHeavy:[1012,76,495,401],blueHeavy:[23,563,490,424],redBunker:[516,531,482,434],blueBunker:[1020,530,498,437],bomb:[98,13,332,450],steel:[531,156,469,201],sandbags:[1020,127,503,262],citadel:[15,523,511,480],magnet:[565,539,391,453],drain:[1028,545,469,446]}
const sheets=[],ready=[]
function loadArt(i){
 if(ready[i])return ready[i]
 const image=new Image()
 sheets[i]=image
 return ready[i]=new Promise(resolve=>{
   image.onload=()=>{
     if(i>=4){
       const names=tankIds[i-4],cols=names.length/2
       const w=image.naturalWidth/cols,h=image.naturalHeight/2
       for(const [j,id] of names.entries()){
         cuts[id]=[i,...(customCuts[id]||[(j%cols)*w,j>=cols?h:0,w,h])]
       }
     }
     resolve(true)
   }
   image.onerror=()=>resolve(false)
   image.src='art/'+artFiles[i]+'.webp'
 })
}
export function prepareArt(world){
 if(typeof Image==='undefined'||world==='space')return Promise.resolve([])
 const indices=world==='knights'?[0,1,2,3]:world==='tanks'?[4,5,6,7]:artFiles.map((_,i)=>i)
 return Promise.all(indices.map(loadArt))
}
export function sprite(ctx,name,x,y,width,height=width){
 const crop=cuts[name]
 if(!crop)return false
 const [i,a,b,w,h]=crop,im=sheets[i]
 if(!im||!im.complete||!im.naturalWidth)return false
 const scale=Math.min(width/w,height/h)
 ctx.drawImage(im,a,b,w,h,x-w*scale*.5,y-h*scale*.5,w*scale,h*scale)
 return true
}

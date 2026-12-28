// M008: a route network designed in the full-width final map, not the legacy seams.
// Piecewise smooth interpolation keeps junction coordinates exact; all centerlines use
// the same terrain, collision and route systems as the original East Road.
const M008_ROUTE_PLANS={
 plains:{main:[[.09,144],[.22,186],[.33,201],[.46,161],[.58,133],[.69,151],[.82,194],[.91,168]],
 branches:[
  {name:'Windward Ridge Trail',site:'Windward Downs',start:.13,end:.48,bends:[[.21,112],[.30,105],[.39,116]],land:.30,side:-1,kind:'stones'},
  {name:'Highgrass Meadow Loop',site:'Highgrass Wayside',start:.17,end:.48,bends:[[.27,218],[.34,230],[.41,220]],land:.34,side:1,kind:'shelter'},
  {name:'Longmile Cairn Trail',site:'Longmile Cairn',start:.48,end:.76,bends:[[.56,105],[.63,104],[.69,119]],land:.63,side:-1,kind:'cairn'},
  {name:'Amberfield Circuit',site:'Amberfield Verge',start:.68,end:.95,bends:[[.75,215],[.82,235],[.90,225]],land:.82,side:1,kind:'ruins'}
 ]},
 forest:{main:[[.11,147],[.25,184],[.36,192],[.49,151],[.60,122],[.70,151],[.81,196],[.91,166]],
 branches:[
  {name:'Pineveil Glade Trail',site:'Pineveil Glade',start:.12,end:.47,bends:[[.20,114],[.29,107],[.37,119]],land:.29,side:-1,kind:'glade'},
  {name:'Hollow Fern Loop',site:'Hollow Fern Crossing',start:.17,end:.49,bends:[[.26,214],[.34,223],[.42,210]],land:.34,side:1,kind:'fern'},
  {name:'Ravenwood Pilgrim Trail',site:'Ravenwood Clearing',start:.51,end:.81,bends:[[.59,103],[.68,105],[.75,114]],land:.68,side:-1,kind:'shrine'},
  {name:'Blackbough South Loop',site:'Blackbough Rise',start:.67,end:.96,bends:[[.76,218],[.84,225],[.91,214]],land:.84,side:1,kind:'bough'}
 ]}
};

;


// M009: a small number of narrow through-trails make the expanded network less
// linear. Junctions inherit the exact elevations/coordinates of their host trails.
const M009_LINK_PLANS=[
 {zone:'plains',name:'Southfield Wander',from:'main',start:.035,to:'Highgrass Meadow Loop',end:.27,width:2.8,bends:[[.065,171],[.105,211],[.145,228],[.19,237],[.235,229]]},
 {zone:'plains',name:'Ridgeway Passage',from:'Windward Ridge Trail',start:.39,to:'Longmile Cairn Trail',end:.56,width:2.6,bends:[[.43,103],[.465,113],[.495,97],[.53,111]]},
 {zone:'forest',name:'Fernbank Traverse',from:'Hollow Fern Loop',start:.34,to:'Blackbough South Loop',end:.76,width:2.65,bends:[[.40,227],[.46,208],[.52,197],[.58,211],[.65,201],[.71,222]]},
 {zone:'forest',name:'Northwatch Trail',from:'Ravenwood Pilgrim Trail',start:.75,to:'main',end:.965,width:2.5,bends:[[.79,107],[.83,119],[.875,100],[.915,116],[.94,108]]}
];
// Saved exact, tested polylines. Refit only if a future branch changes the terrain.
const M009_FITTED_ROUTES={"Southfield Wander":[[485.8,134.85216049382717],[492.6,144.2238225880201],[499.4,161.62833790580703],[506.2,171],[513,177.25],[519.8,191],[526.6,204.75],[533.4,211],[540.2,213.65625],[547,219.5],[553.8,225.34375],[560.6,228],[568.25,229.40625],[575.9,232.5],[583.55,235.59375],[591.2,237],[598.85,235.75],[606.5,233],[614.15,230.25],[621.8,229],[629.7333333333333,226.14814814814815],[637.6666666666667,220.85185185185185],[645.6,218]],"Ridgeway Passage":[[727.2,116],[734,113.96875],[740.8,109.5],[747.5999999999999,105.03125],[754.4,103],[762.3333333333333,105.5925925925926],[770.2666666666667,110.4074074074074],[778.2,113],[785,108.85185185185185],[791.8,101.14814814814815],[798.6,97],[806.5333333333333,100.62962962962963],[814.4666666666667,107.37037037037037],[822.4000000000001,111],[829.2,109.44444444444444],[836,106.55555555555556],[842.8,105]],"Fernbank Traverse":[[1652.44,223],[1660.6,223.2962962962963],[1668.76,224.03703703703704],[1676.92,225],[1685.08,223.96296296296296],[1693.24,226.7037037037037],[1701.4,227],[1709.56,225.59259259259258],[1717.72,222.07407407407408],[1725.88,217.5],[1734.04,212.92592592592592],[1742.2,209.4074074074074],[1750.3600000000001,208],[1758.52,207.1851851851852],[1766.68,205.14814814814815],[1774.84,202.5],[1783,199.85185185185185],[1791.16,197.8148148148148],[1799.32,197],[1807.48,198.03703703703704],[1815.64,200.62962962962962],[1823.8,204],[1831.96,209.37037037037038],[1840.12,209.96296296296296],[1848.28,211],[1856.44,210.44606413994168],[1864.6,209.01749271137027],[1872.76,207.06413994169097],[1880.92,204.93586005830903],[1889.08,202.98250728862973],[1897.24,201.55393586005832],[1905.4,201],[1913.56,202.55555555555554],[1921.72,206.44444444444446],[1929.88,211.5],[1938.04,216.55555555555554],[1946.1999999999998,220.44444444444446],[1954.3600000000001,222],[1962.52,221.584],[1970.6799999999998,220.592],[1978.8400000000001,219.408],[1987,218.416],[1995.1599999999999,218]],"Northwatch Trail":[[1987,114],[1995.1599999999999,112.90625],[2003.3200000000002,110.5],[2011.48,108.09375],[2019.6399999999999,107],[2027.8000000000002,108.875],[2035.96,111],[2044.12,117.125],[2052.2799999999997,119],[2059.624,117.024],[2066.968,112.312],[2074.312,106.688],[2081.656,101.976],[2089,100],[2097.16,102.5],[2105.32,108],[2113.48,113.5],[2121.64,116],[2128.44,113.92592592592592],[2135.24,110.07407407407408],[2142.04,108],[2148.84,121.02833123372807],[2155.64,133.79523209636594],[2162.44,142.823563330094]]};

;

// Preserve the established scenery: fit the new footpath around existing obstacles.
// A bounded beam search samples the real heightfield and rotated collision boxes.
// Direct segments retain their authored curves when already clear.

;

// M010: the outdoor castle zone starts on the east bank. Coordinates are
// master-space, separate from the legacy authored zone hooks.

;


;


;


// M011: four times the footprint of the actual keep, not the castle grounds.
// Preserve the detailed existing exterior masonry/door art; remap only its
// architecture, then widen the inner curtain to provide walkable side aisles.

;

// M011: 335 \u00d7 200 actual walkable floor envelope, 4\u00d7 the previous one.
// Retain old rooms, old stairs, entry and the first east wing. Cut multiple
// access arches through the three former outside walls, then add wide wings.

;


;


const RUNTIME_ZONE_STATUS={hooks:{haven:0,plains:0,forest:0,castle:0},landmarks:0,faces:0};
// SG01 \u00b7 South Haven. The existing M094 gate arches, training field,
// northern inn and story transitions all remain on their original sites.
const SG01={buildings:[],fields:[],lanes:[],trees:[],entries:[],plots:[]};
registerRuntimeZone('haven',function southHaven01(c){
 const populate=a=>{
 const scene=SG01, R=localRandom(5863072), pi=Math.PI, Q=pi*.5;
 const mat={stone:'royalStone',oak:'royalOak',beam:'darkwood',slate:'royalSlate'};
 const first=geometry.length,firstSolid=solids.length;
 const footprint=(x,z,w,d,angle=0,kind='work')=>solids.push({x,z,w:w/2,d:d/2,angle,sg01:kind});
 const mark=(id,name,short,x,z,building)=>{LOCATIONS.push({id:'sg-'+id,name,short,category:'south-haven',x,z,...(building?{building}:{})});scene.entries.push([x,z])};
 let order=1786;
 function place(name,x,z,rot,scale,opt={}){
   return a.place(name,{x,z,rot,scale,exact:true,collide:false,seed:++order,...opt})
 }
 const shade=(x,z,rx,rz,alpha=.26)=>shadows.push({x,z,rx,rz,y:groundY(x,z),ground:true,alpha});
 const lane=(name,pts,w,m='dirt')=>{c.trail(name,pts,w,m);scene.lanes.push([name,pts,w])};
 function post(x,z,rot,scale=.93){
  place('lantern_post_a',x,z,rot,scale);footprint(x,z,.3,.3,rot,'lamp');
  SKY_LAMPS.push({x:x+.65*scale*Math.cos(rot),y:2.62*scale,z:z-.65*scale*Math.sin(rot),wall:false});
 }
 const frame=(x,z,rot)=>{const {P,B}=furnitureFrame(x,z,0,rot),pt=(u,v)=>{let p=P(u,0,v);return [p[0],p[2]]};
   return {P,B,pt,block:(u,v,w,d,k='work',turn=0)=>footprint(...pt(u,v),w,d,rot+turn,k),bar:(u,y,v,U,Y,Z,w,d,m='royalOak',t=.92)=>beam(P(u,y,v),P(U,Y,Z),w,d,m,t)}};
 function apron(x,z,rx,rz,layer='earth',n=10){
   a.ground({layer,poly:Array.from({length:n},(_,j)=>[x+rx*Math.cos(j*TAU/n),z+rz*Math.sin(j*TAU/n)])})
 }
 // Present one line of weathered road, with a fork skirting the town wall
 // straight to the east gate. Neither junction depends on campaign flags.
 a.terrain({rect:[-103,64,122,336],feather:9,note:'South Haven and the wagon roads'});
 a.groundTint({rect:[-102,77,117,318],tint:[1.01,1.022,1.09],ramp:18});
 mark('green','Market Green','Market Green',13.3,133.7);
 mark('shepherds-hut','The Shepherd\u2019s Hut','Shepherd\u2019s Hut',-43.64,112.27);
 lane('Shepherd\u2019s walk',[[-34,136],[-35.4,129.6],[-38.8,124.3],[-42.6,120.6],[-44.2,116.5],[-43.64,112.27]],2.45);
 mark('lane','Linden Lane','Linden Lane',-39.5,155);
 mark('farm','Barleycross Farm','Barleycross',-30,225);
 mark('mill','Barleycross Windmill','Windmill',-17,254);
 lane('Wallside road',[[78,89.2],[86,89.8],[94.5,87.5],[104.5,82],[113,77],[121.8,72]],5.85);
 lane('Green lane',[[8.4,126],[1,126.5],[-6,124.4],[-18,122.8],[-28,126],[-34,136],[-36,147],[-39.5,155]],3.15);
 lane('Linden Lane',[[11.8,151.5],[1,153.7],[-11,153.1],[-22,155.5],[-39.5,155],[-54,157.2],[-63,157],[-73,152.5]],4.7);
 lane('Millers\u2019 way',[[-39.5,155],[-42.2,166],[-44.6,178.6],[-46.3,193],[-45.6,210],[-43,220],[-37.5,225],[-30,225],[-20,227.3],[-10,227.5],[-1,226]],4.45);
 lane('South orchard track',[[-37.5,225],[-34,239],[-27,246],[-17,254]],2.85);
 lane('Field path',[[4,194],[23,189],[45.5,185.9],[61,179.3],[74,168.5],[87,157],[93,150]],3.48);
 lane('Hay cart lane',[[-37.5,225],[-47,227],[-54,231],[-66,232]],4.65);
 lane('Farm track',[[-13,249],[3,251],[13,248],[22,242],[34,241],[48,241.8],[58,244]],3.1);
 apron(12.1,134,13.4,13,'earth');apron(17,135.4,7.25,6.25,'cobble');apron(-36,225,10,6.65);apron(-16,255,8.65,6.9);
 // These models use the same door coordinates as their counterparts in
 // town. Rotate each wall's cutaway and collision into local lane space.
 function room(spec){
  const {key,name,short,x,z,rot,model,S,top,h,off=[0,0],smoke,kind,road}=spec,
   house=kind==='home',tpl=BUILDINGS.find(b=>b.id===model),
   {P,B,pt,block,bar}=frame(x,z,rot),W=tpl.w*S,D=tpl.d*S,L=W/2,K=D/2,tag='sg-'+key,
   d=tpl.doors[0],u=(d.x-tpl.x)*S,sgn=d.nz,doorZ=sgn*K,gap=d.width*S,
   dir=(u,v)=>[Math.round(u*Math.cos(rot)+v*Math.sin(rot)),Math.round(-u*Math.sin(rot)+v*Math.cos(rot))],
   side=(u,v)=>{const [e,s]=dir(u,v);return e>0?'E':e<0?'W':s>0?'S':'N'},
   [nx,nz]=dir(0,sgn),[dx,dz]=pt(u,doorZ),
   door=EP_WILD_DOOR(dx,dz,nx,nz,gap,side(0,sgn)),
   poly=[[-L,-K],[L,-K],[L,K],[-L,K]].map(q=>pt(...q)),
   room=epWildRoom(tag,name,house?'Hearth room':kind==='baker'?'Bakehouse':kind==='cloth'?'Cloth hall':'Herb shop',x,z,poly,[door],h*S,'plank'),
   b=room.b,arch=room.a;
  delete b.xpCave;b.hiddenOnMap=false;b.category=house?'home':'trade';b.short=short;
  const entry=pt(u,doorZ-sgn*2.4);
  b.target=b.rooms[0].target={x:entry[0],z:entry[1]};mark(key,name,short,...entry,b);
  scene.buildings.push({key,door,x,z,W,D,rot,gap,entry,model});
  const id=(u,v)=>arch.walls[side(u,v)],parts={wallN:id(0,-1),wallE:id(1,0),wallW:id(-1,0),wallS:id(0,1)};
  const wall=house?'kit_housewalls_'+(model==='home-2'?'a':'b'):'kit_hall_'+model;
  place(wall,x,z,rot,S,{followParts:parts,wear:.23+.27*R(),tint:spec.tint||[1,1.02,1.04]});
  place(top,...pt(off[0]*S,off[1]*S),rot,S,{follow:arch.roof,y:h*S,wear:.18+.23*R(),tint:spec.cool?[1.08,1.195,1.36]:[1.09,1.095,1.15]});
  for(let [px,pz,y] of smoke){const [sx,sz]=pt(px*S,pz*S);a.smoke({x:sx,z:sz,y:y*S,k:.62*S,follow:arch.roof})}
  const shell=(aa,bb,v,orient,gid)=>{
    const len=bb-aa,mid=(aa+bb)*.5,uu=orient?v:mid,vv=orient?mid:v,w=orient?.38:len,dep=orient?len:.38;
    block(uu,vv,w,dep,'wall');
    tagged(gid,()=>{B(uu,-.03,vv,w,.76,dep,'royalStone');B(uu,.73,vv,w,h*S-.73,dep,'plaster',.87)});
  };
  for(const j of [-1,1])shell(-K,K,j*L,1,id(j,0));
  shell(-L,L,-doorZ,0,id(0,-sgn));shell(-L,u-gap*.5,doorZ,0,id(0,sgn));shell(u+gap*.5,L,doorZ,0,id(0,sgn));
  tagged(arch.roof,()=>landmarkGable(x,z,b.w+.3,b.d+.3,h*S,2.64*S,'royalSlate','royalOak'));
  a.retire({note:'South Haven \u00b7 '+short,groups:[arch.roof,...Object.values(arch.walls)]});
  // Trim and floorboards stay when the front opens.
  let base=geometry.length;
  ground(x,z,b.w-.18,b.d-.18,'plank',.031,2.4,.80);
  for(let j of [-1,1]){B(j*(L-.26),.021,0,.16,.095,D-.55,'royalOak',.81);B(0,.021,-doorZ+sgn*.24,W-.47,.1,.16,'royalOak',.86)}
  B(u,.012,doorZ,gap+.31,.058,.8,'royalTrim',1.04);
  B(u,.005,doorZ+sgn*.56,gap+.44,.035,.42,'royalStone',1.05);
  room.own(tag+'-sill',base);
  shade(x,z,b.w*.63,b.d*.61,.34);
  const near=pt(u,doorZ+sgn*.3),far=pt(u,doorZ+sgn*2.9);
  lane(short+' walk',[near,far,...road],house?2.15:3.46);apron(...far,house?2.5:4.2,house?2.5:4.2,house?'earth':'cobble');
  const lamp=pt(u+gap*.5+.52,doorZ+sgn*.48);
  SKY_LAMPS.push({x:lamp[0],z:lamp[1],y:2.23*S,wall:true});
  if(house)place('lantern_town_a',...pt(u+gap*.5+.72,doorZ+sgn*.89),rot, .83);
  const item=(name,u,v,turn=0,s=1)=>place(name,...pt(u,v),rot+turn,s);
  const under=(fn,U,V,w,d,turn=0)=>{fn(...pt(U,V),w,d,rot+turn);block(U,V,w,d,'furniture',turn)};
  const table=(U,V,w,d,H=.88)=>{
    for(let a of [-1,1])for(let k of [-1,1])B(U+a*(w*.5-.13),.04,V+k*(d*.5-.12),.13,H-.06,.13,'darkwood');
    B(U,.28,V,w-.15,.11,.1,'royalOak');B(U,H-.09,V,w,.1,d,'royalOak',1.16);
    B(U,H-.25,V,w-.14,.16,d-.07,'leatherOak');
    block(U,V,w,d,'counter')
  };
  const mug=(u,v,y,r,k=0)=>{const [px,pz]=pt(u,v),m=['smithBronze','royalBread','royalCopper'][k%3];
    cylinder(px,y,pz,r,.23,m,9,r*1.1,.99);cylinder(px,y+.231,pz,r*.86,.006,'darkwood',9,r*.89,.68)};
  const interior=geometry.length;
  if(house){
    const s=sgn,turn=s<0?pi:0;
    furnRug(x,z,.044,W*.36,D*.4,'furnRoyalRug',rot,.83);
    furnBed(...pt(-L+1.86,-s*(K-2.13)),.04,2.12,2.77,rot+turn,'cottage',order%3);
    block(-L+1.86,-s*(K-2.13),2.12,2.77,'bed');
    furnChest(...pt(-L+1.86,s*.12),.04,1.82,.79,.83,rot+turn);block(-L+1.86,s*.12,1.82,.79);
    furnHearth(...pt(.35,-s*(K-.94)),.04,2.35,1.25,rot+turn);block(.35,-s*(K-.94),2.35,1.25);
    table(L-2.17,s*.66,2.21,1.23);
    artisanLoaf(...pt(L-2.46,s*.6),.895,.55,.28,rot+.5,2);
    mug(L-1.62,s*.45,.9,.104,order%3);
    for(let j of [-1,1]){B(L-2.18,.36,s*.66+j*1.11,1.67,.127,.44,'royalOak',1.09);
      for(let k of [-1,1])B(L-2.18+.62*k,.03,s*.66+j*1.11,.13,.35,.31,'darkwood');block(L-2.18,s*.66+j*1.11,1.67,.44)}
    if(key==='dyer')under(artisanTailorRack,L-2.33,-s*(K-1.16),2.72,.88,turn);
    else if(key==='keeper')under(artisanDryRack,L-2.28,-s*(K-1.18),2.56,.82,turn);
    else {furnChest(...pt(L-2.11,-s*(K-1.08)),.04,2.39,.89,.96,rot+turn);block(L-2.11,-s*(K-1.08),2.39,.89)}
  }else{
    // The front hall and both ends of the counter stay walkable.
    table(.1,-.95,6.9,1.14,1.02);
    B(.1,.12,-.5,6.58,.81,.12,'leatherOak',1.13);
    for(let j=-3;j<=3;j++)B(.1+j*1.04,.1,-.4,.078,.85,.077,'royalOak',1.16);
    for(let j of [-1,1]){
      furnChest(...pt(j*(L-1.65),K-1.32),.035,2,.97,.98,rot+pi);block(j*(L-1.65),K-1.32,2,.97);
      if(kind==='cloth')under(artisanTailorRack,j*(L-1.4),-.7,3,.82,-j*Q);
      if(kind==='herb')under(artisanDryRack,j*(L-1.36),-.5,3.5,1.03,-j*Q);
      if(kind==='baker'){item('goods_a',j*(L-1.8),-.46,-j*Q,.93);block(j*(L-1.8),-.46,1.71,2.78)}
      const t=pt(j*4.23,-K+1.04);
      artisanShelf(...t,3.72,.86,2.28,rot,kind==='herb'?'herbalist':kind==='cloth'?'tailor':'archive');block(j*4.23,-K+1.04,3.72,.86)
    }
    if(kind==='baker'){under(artisanOven,0,-K+1.46,3.46,2.03);
      for(let j=0;j<10;j++)artisanLoaf(...pt(-2.58+(j%5)*.65,-1.19+Math.floor(j/5)*.47),1.038,.53,.32,rot+R()*.65,j%3);
    }else if(kind==='herb'){
      for(let i=0;i<7;i++)artisanBottle(...pt(-2.48+.59*i,-1.03+R()*.25),1.04,.92+R()*.47,i%4);
      for(let j=0;j<3;j++)artisanHerb(...pt(2+j*.44,-1.03),1.038,.44+j*.04,'Rose');
      under(artisanDryRack,0,-K+1.32,3.35,.88)
    }else{
      for(let j=0;j<5;j++)for(let k=0;k<=j%3;k++)B(-2.47+j*.96,1.034+k*.122,-.94,.82,.12,.74,['furnWoolRed','furnWoolBlue','furnWoolMoss','furnLinen'][(k+j)%4],1.08);
      under(artisanTailorRack,0,-K+1.21,3.44,.9)
    }
    mug(2.89,-1.06,1.04,.121,order%3);furnRug(...pt(.4,2.2),.045,4.79,2.79,'furnRoyalRug',rot,.73)
  }
  for(let i=interior;i<geometry.length;i++){let t=geometry[i];t.archOwner=tag;t.archInterior=true}
  return {P,B,pt,block,bar,L,K,rot}
 }
 const A=room({key:'bake',name:'The Wheatsheaf Bakery',short:'Wheatsheaf',model:'bakery',kind:'baker',top:'kit_roof_m',x:-11.8,z:137.3,rot:Q,S:.93,h:4.46,off:[.005,.005],smoke:[[-4.5,-2.6,10.54],[5.4,-.8,10.04]],road:[[3,136.9],[11.2,137.6]]});
 const B=room({key:'cloth',name:'Fox & Spindle Clothiers',short:'Fox & Spindle',model:'tailor',kind:'cloth',top:'kit_top_tailor',x:28.6,z:113.4,rot:-Q,S:.95,h:5.05,off:[-.21,.21],smoke:[[.4,-.99,10.6]],road:[[14.4,115.6],[8.4,116.5]]});
 const C=room({key:'herbs',name:'The Green Bough Herbalist',short:'Green Bough',model:'herbalist',kind:'herb',top:'kit_top_herbalist',x:33,z:150.5,rot:-Q,S:.96,h:4.58,off:[0,.19],cool:true,smoke:[[4.6,-.91,9.83]],road:[[20,149.6],[12.25,148.4]]});
 const slate={model:'home-2',top:'kit_roof_a',h:4.42,cool:true,smoke:[[-1.1,-.35,9.55]],kind:'home'};
 const tile={model:'home-4',top:'kit_roof_b',h:3.80,smoke:[[2.9,0,8.95],[-3.6,-2.6,9.65]],kind:'home'};
 room({...slate,key:'keeper',name:'The Beekeeper\u2019s Cottage',short:'Bee Cottage',x:-52.8,z:133.5,rot:0,S:.88,road:[[-52.4,148],[-55,157]]});
 room({...tile,key:'dyer',name:'Dyer\u2019s House',short:'Dyer\u2019s House',x:-62,z:175.4,rot:0,S:.98,road:[[-60.3,163],[-60.6,157.1]]});
 room({...slate,key:'pear',name:'Pear Tree Cottage',short:'Pear Tree',x:-25.9,z:176.2,rot:pi,S:.93,road:[[-27,163.2],[-26.1,155.4]],tint:[.93,1.01,1.15]});
 room({...tile,key:'house',name:'Barleycross Farmhouse',short:'Farmhouse',x:-30.5,z:205.8,rot:pi,S:1.09,road:[[-32.4,219],[-32.1,225]],tint:[1.09,1.01,.94]});
 // A farm loft with opposing full-height cart entries. Six oak trusses,
 // limewashed stone plinth, open hay bays and staggered courses of slate.
 function barn(){
  const x=-65,z=232,rot=Q,W=20,D=12,L=W/2,K=D/2,h=4.18,RH=8.4,id='sg-barn';
  const {P,B,pt,block,bar}=frame(x,z,rot);
  const doors=[1,-1].map(j=>EP_WILD_DOOR(x+j*K,z,j,0,4.9,j>0?'E':'W'));
  const shell=epWildRoom(id,'Barleycross Tithe Barn','Threshing floor',x,z,[[-L,-K],[L,-K],[L,K],[-L,K]].map(a=>pt(...a)),doors,h,'plank');
  const b=shell.b,t=shell.a;b.category='landmark';delete b.xpCave;b.hiddenOnMap=false;b.short='Tithe Barn';
  mark('barn',b.name,b.short,x,z,b);
  scene.buildings.push({key:'barn',door:doors[0],x,z,W,D,rot,entry:[x,z],gap:4.9});
  ground(x,z,D,W,'plank',.03,3,.73);shade(x,z,8.2,11.7);
  for(let s of [-1,1]){
   const edge=s*K;
   tagged(s>0?t.walls.E:t.walls.W,()=>{
    for(let i of [-1,1]){
     let u=6.22*i;
     block(u,edge,7.57,.42,'barn');
     B(u,-.04,edge,7.60,.84,.51,'royalStone',.94);
     B(u,.8,edge,7.64,.13,.56,'royalTrim',.95);
     for(let k=0;k<23;k++)B(u+(k-11)*.328,.93,edge,.316,h-.90,.21,'hamletBoards',.74+R()*.32);
     for(let k of [2.5,6.11,9.86]){
      B(k*i,.74,edge,.22,3.54,.43,'darkwood',1.15);
      bar(i*k,3.12,edge,i*(k-1.04),4.1,edge,.175,.36)
     }
     B(i*2.57,-.04,edge,.33,4.21,.55,'royalOak');
     for(let k=0;k<7;k++)B(i*(2.84+k*.303),.07,edge+s*.39,.293,3.67,.128,'royalOak',.84+.12*R());
     for(let y of [.42,3.23])B(i*3.745,y,edge+s*.48,2.11,.14,.12,'darkwood');
     bar(i*2.8,.52,edge+s*.48,i*4.69,3.27,edge+s*.48,.14,.12,'darkwood');
     for(let y of [.49,3.31])B(i*2.91,y,edge+s*.557,.78,.091,.05,'iron');
    }
    B(0,3.93,edge,20.33,.25,.48,'darkwood');
   });
   tagged(s>0?t.walls.N:t.walls.S,()=>{
    B(s*L,-.06,0,.55,1.02,D,'royalStone');
    block(s*L,0,.5,D,'barn');
    for(let k=-16;k<=16;k++){
     let v=k*.361;
     B(s*L,.94,v,.205,h-.92,.35,'hamletBoards',.81+R()*.35)
    }
    for(let k of [-5.76,-2.87,0,2.87,5.76])B(s*L,.8,k,.47,3.52,.22,'darkwood');
    for(let i of [-1,1])bar(s*L,1.05,i*5.76,s*L,4,i*2.87,.42,.21,'royalOak',.83);
   });
  }
  tagged(t.roof,()=>{
   // Tile rows on an asymmetrical pitched roof. The louvre is open below its cap.
   for(let s of [-1,1]){
    for(let k=0;k<12;k++){
     let t=k/12,T=(k+1)/12,A=6.9*(1-t),F=6.9*(1-T),y=3.78+t*4.67,Y=3.78+T*4.67;
     let pts=[P(-10.67,y,A*s),P(10.67,y,A*s),P(10.67,Y,F*s),P(-10.67,Y,F*s)];
     if(s<0)pts.reverse();quad(...pts,'royalSlate',5.7,.19,.91+R()*.14);
     if(k%3===0)bar(-10.67,y-.02,A*s,10.67,y-.02,A*s,.055,.06,'royalSlate',.72)
    }
    B(0,3.68,6.89*s,21.36,.17,.17,'royalOak',.96);
    for(let i of [-1,1]){
     let u=10*i;
     tri(P(u,h,0),P(u,h,K*s),P(u,8.4,0),'hamletBoards',[[0,1],[2.8,1],[0,0]],.93);
     bar(u*1.058,3.78,6.87*s,u*1.058,8.45,0,.28,.26,'royalOak',.93);
     bar(u*1.016,4.1,4.28*s,u*1.016,7.2,0,.2,.25,'royalOak',.81);
     B(u*1.016,4.03,0,.25,4.32,.19,'royalOak');
    }
   }
   B(0,8.38,0,21.6,.22,.28,'royalSlate',1.08);
   for(let k of [-9.89,-6.12,-2.5,2.5,6.12,9.89]){
    bar(k,h,-6.2,k,h,6.2,.26,.3,'royalOak');
    for(let j of [-1,1])bar(k,h,j*6.2,k,RH,0,.26,.28,'royalOak')
   }
   B(-2,8.1,0,3.5,1.14,1.38,'darkwood',.78);
   for(let i=0;i<4;i++)B(-2,8.36+i*.215,0,3.68,.104,1.58,'royalOak',1.13);
   landmarkGable(x,z+2,1.91,3.88,9.22,.81,'royalSlate','royalOak')
  });
  for(let j of [-1,1]){
   for(let i of [-1,1]){
    let u=i*7.91,v=j*3.9;
    block(u,v,3.15,2.34,'hay');
    for(let k=0;k<5;k++){
     let px=u+(k<3?k-1:k-3.5)*.99,py=k<3?.04:.91;
     B(px,py,v,.965,.866,2.25,'gardenStraw',1.06+R()*.22);
     for(let l of [-1,1])B(px,py+.007,v+l*.75,.983,.873,.049,'royalOak',1.24);
    }
   }
  }
  apron(-56,232,4.5,5.7);apron(-73.2,232,3.7,4.1);
  post(-57.2,236.1,0);
 }
 barn();
 // Market well, cart, benches and shop displays stand off the main axis.
 const wf=geometry.length;havenRH018Well(18,134);
 for(let i=wf;i<geometry.length;i++)if(geometry[i].roofId==='civic-well-canopy')geometry[i].roofId='sg-well-roof';
 CIVIC_COVERS.at(-1).id='sg-well-roof';footprint(18,134,2.99,2.99,0,'well');
 function prop(n,x,z,rot,s=1){
   const ins=place(n,x,z,rot,s);
   let [w,d]=({handcart_a:[2.8,1.39],goods_a:[2.44,1.29],trough_town_a:[2.46,.87],bench_town_a:[2.88,.68],bench_town_b:[2.82,.59],barrel_a:[.61,.62],planter_town_a:[2.3,1.16]})[n]||[.8,.8];
   footprint(x,z,w*s,d*s,rot,'yard');return ins
 }
 function cluster(x,z,rot,s=1){
  const {pt}=frame(x,z,rot);prop('goods_a',x,z,rot,s);
  prop('barrel_a',...pt(-1.78*s,.34*s),rot+.24,.93*s);
  prop('barrel_a',...pt(-1.64*s,-.45*s),rot-.1,1.09*s);
  apron(x,z,2.66*s,1.6*s)
 }
 for(let [x,z,rot] of [[4.2,103.4,.07],[13.25,120,pi],[1,131,.55],[18.5,143.6,pi],[4.8,149.13,pi],[4,169,0],[-6,158,pi],[-36.7,151,-1.23],[-56,160.7,.77],[-47,184,-.2],[8.5,199,pi],[-9,222,1.55],[-37.5,221.5,.2],[-21,248.3,-.4]])post(x,z,rot);
 for(let [key,x,z,angle,s] of [
   ['bench_town_a',21.63,138.4,-1.83,1],['bench_town_b',-2.6,132.6,1.34,.86],
   ['bench_town_a',-56.91,141.6,.17,.88],['bench_town_b',-35,214.37,-.22,1],
   ['handcart_a',23.2,125.5,-.27,1.13],['handcart_a',-39.5,232.7,1.3,1.13],
   ['trough_town_a',-55,226,-1.15,1.09],['trough_town_a',-2.4,144,1.45,1],
   ['barrel_a',-3.55,140.6,0,1.2],['barrel_a',-3.43,141.46,0,.99],
   ['planter_town_a',24.63,155.56,-1.49,.98],['planter_town_a',24.71,146,-1.42,.95],
   ['planter_town_a',19.54,108.5,-1.61,1.03],['planter_town_a',-57.98,167.1,3,.86]
 ])prop(key,x,z,angle,s);
 cluster(-1.64,129.41,.28,.98);cluster(24.58,119.05,-1.56,.94);
 cluster(24.1,157.84,-1.57);cluster(-57,238.42,.06,1.2);cluster(-24.16,215.3,-.32,1.12);
 civicCart(-48.7,217.1,-1.7);footprint(-48.7,217.1,2.16,3.11,-1.7,'cart');
 // Stocked mill yard on the rise at the far end of the cart road.
 place('windmill_downs_a',-17,264,pi+.14,1.245,{tint:[1.07,1.065,1.04],wear:.31});
 footprint(-17,264,6.55,6.65,pi+.14,'mill');shade(-17,264,6.2,5.1,.4);
 cluster(-11.9,260,-.23);cluster(-23.6,262,-.42,1.02);
 for(let i=0;i<6;i++)tradeSack(-22.2+i%3*.56,259.11+Math.floor(i/3)*.58,.025,.58,.62,.74+R()*.32,R());
 footprint(-21.6,259.4,1.63,1.11,0,'grain');
 // The short diagonal joins the working gate approach in the open strip
 // between the boulders by the curtain and the little stand of oaks.
 const cut=pw03GateCut(),spur=cut.points;
 TRAILS.push(cut);paintTrail(cut);scene.lanes.push([cut.name,spur,cut.width]);
 place('signpost_a',82.3,99.47,-.4,1.06);footprint(82.3,99.47,.33,.33,0,'post');
 place('signpost_a',-1.96,197.65,.67,1.11);footprint(-1.96,197.65,.34,.34,0,'post');
 for(let [x,z,rot] of [[38.3,91.36,.3],[75.1,85.23,2.4],[106,76.9,2.71],[47.17,189.5,-.71],[-64.3,150.85,2.65]])post(x,z,rot,.84);
 // Short stretches of open hurdle mark the edges of yards. No lane
 // crosses a hurdle. Fence runs deliberately stop well before paths.
 function hurdle(x,z,X,Z,n,stagger=.06){
   let dx=X-x,dz=Z-z,len=Math.hypot(dx,dz),ang=Math.atan2(-dz,dx);
   footprint((x+X)*.5,(z+Z)*.5,len+.11,.16,ang,'hurdle');
   let last=null;
   for(let j=0;j<=n;j++){
    let t=j/n,xx=x+dx*t,zz=z+dz*t,h=.94+R()*.135;
    box(xx,-.04,zz,.135,h+.09,.13,'royalOak',.9+R()*.31,ang+R()*stagger);
    if(last){
     for(let a of [.32,.75])beam(V(last.x,last.h*a,last.z),V(xx,h*a,zz),.095,.094,'royalOak',1.03+R()*.13);
     if(j%4===1)beam(V(last.x,last.h*.28,last.z+.01),V(xx,h*.76,zz+.01),.079,.057,'royalOak',.91);
    }
    last={x:xx,z:zz,h}
   }
 }
 for(let h of [[-65,147,-57,147.4,4],[-48.4,146.5,-41.6,143.75,3],[-70,165,-65.4,164.6,2],[-55,165,-51,166,2],[-39.4,165.1,-31,165.3,4],[-21.8,165,-16,166.2,3],
  [-39,214,-39,203,5],[-38.4,217.2,-35,218,2],[-27,218,-18.5,218,4],
  [12.7,202,12.2,215,6],[11.8,221.5,10.1,233.7,6],[17,199.4,34.7,197.9,8],[42,198,55,197.4,6],
  [-69,211.3,-53.3,211,7],[-50.3,209,-50.3,198,5],[-50.4,193,-51,187,3],[-70,241.7,-70.2,252.9,5],[-39.8,247,-41,260.7,6],
  [10,256.6,28.5,251.9,9],[34.3,250.6,50.26,250,8],[-17.9,193,-16,202.44,4]])hurdle(...h);
 // Hand-placed apple trees, shade trees and woodland clumps. Short grass
 // comes in drifts, so there is some bare earth around lamps and walkways.
 const roads=TRAILS.filter(t=>t.points.some(([x,z])=>x<166&&z>60&&z<360));
 function onPath(x,z,r=0){for(let t of roads)for(let i=1;i<t.points.length;i++)if(epSegDist(x,z,t.points[i-1],t.points[i])<t.width*.5+r)return true;return false}
 function clear(x,z,r){
   return !(x> -59&&x< -18&&z>91&&z<122&&(inCroft(...shLocal(x,z),r+1.12)||Math.hypot(x+30,z-112)<7.64+r))&&!onPath(x,z,r)&&!scene.buildings.some(b=>Math.abs(b.x-x)<(b.rot===Q||b.rot===-Q?b.D:b.W)*.5+r+.4&&Math.abs(b.z-z)<(b.rot===Q||b.rot===-Q?b.W:b.D)*.5+r+.4)
 }
 function sprig(name,x,z,s,tint=[1,1,1],turn=TAU*R()){
  if(x<-101||x>120)return;
  place(name,x,z,turn,s,{tint,contact:false,collide:false,wear:.4});
 }
 function tree(x,z,s,k='oak_plains_a',noTrunk=false){
   if(!clear(x,z,.88*s))return;
   const y=groundY(x,z);
   const i=place(k,x,z,R()*TAU,s,{y:y-.064*s,collide:!noTrunk,wear:.28+.48*R(),tint:[.94+R()*.12,.94+R()*.082,.94+R()*.13]});
   scene.trees.push([x,z,k,s]);
   if(!noTrunk&&i&&i.solids.length===0&&s>.62)footprint(x,z,.67*s,.67*s,0,'trunk');
   if(z>294||x< -88)return;
   a.decal('bare_a',{x,z,rot:R()*TAU,scale:1.05*s,alpha:.62,tint:.83});
   for(let j=0;j<10;j++){
    let t=TAU*R(),d=.7*s+R()*2.4,xx=x+d*Math.cos(t),zz=z+d*Math.sin(t);
    if(!clear(xx,zz,.05))continue;
    sprig(j===0?'bramble_a':j<4?'fern_a':j%2?'grass_plains_b':'grass_plains_d',xx,zz,.49+.47*R());
   }
 }
 const styles=['oak_plains_a','birch_plains_a','hawthorn_plains_a','oak_plains_b','birch_plains_b','hawthorn_plains_b'];
 for(let [x,z,s,k] of [
  [17,96,.89,0],[24.2,92,1.02,1],[-7.62,111,.88,3],[1,117,.85,1],[-20.4,116,.83,2],
  [40.84,114,1.08,4],[41,122,.76,3],[33.6,129.7,.8,5],[29.6,134.2,.85,1],[22.2,164.1,.92,0],[17.9,168,.75,4],
  [-17.8,150.9,.72,1],[-23.7,144,.79,2],[-25.3,136.7,.98,0],[-50.4,117.9,.83,3],[-63.3,132.3,.88,3],[-71.3,140.1,.85,1],
  [-67.4,148,.73,5],[-47.6,150.1,.87,1],[-34,160.2,.88,2],[-49,172.5,1,1],[-50.9,178.31,.87,3],[-71.6,177,.84,2],
  [-14.4,176,.84,0],[-13.7,183.4,.86,4],[-36.7,179,.85,5],[-58,120,.75,1],[14,182.3,.87,1],[-4.3,188.7,.87,3],
  [-39.45,202,.91,1],[-35.7,192.3,.73,0],[-40,236.65,.78,0],[-53,215.7,.9,3],[-53.1,221.1,.78,1],[-70,218,.93,4],
  [-20.4,220.8,.82,2],[-5.93,212,.95,1],[5.43,236.3,.74,2],[-26.5,252,.73,1],[-33.2,266,.92,3],[-71.5,260,.85,4],
  [39,76,.77,4],[50,79,.87,0],[58.6,97.45,.89,3],[68,100,.91,1],[72,72,.99,4],[88.1,80.2,.9,0],
  [103.1,94.9,.73,1],[115.6,68.3,.68,5],[65,122,.75,2],[73.5,138,.93,1],[53,162,.82,4],[49.6,167.12,.83,0],
  [44.4,180.31,.78,1],[72.7,178.4,.9,3],[66.8,185,.79,2],[66.7,227.4,1,4],[69,231.1,.78,3],[57,255.65,.85,0],
  [10,272.1,.9,0],[-4,270.7,.77,1],[-21.44,277.8,.72,5]
 ])tree(x,z,s,styles[k]);
 for(let i=0;i<11;i++){
  let x=-80.6-i%3*4.5,z=122+i*15.5;
  tree(x,z,1.06+.35*R(),styles[i%4]);
  tree(x+4,z+5,.73+.36*R(),styles[3+i%3]);
  tree(x-5,z+7,1.36+.32*R(),'spruce_wildwood_a');
 }
 for(const [x,z,wide] of [[-83,296,29],[-42,302,28],[-3,299,19],[42,291,26],[87,280,20],[101,208,14],[59,137,18],[55,109,14]]){
  for(let i=0;i<12;i++){
   let u=Math.max(-95,x+wide*(R()-.5)*1.5),v=z+wide*(R()-.5);
   if(Math.abs(u-78)<3.25)u+=u<78?-4:4;
   if(scene.trees.some(([X,Z])=>Math.hypot(X-u,Z-v)<5.15)||u<76&&v>190&&v<274)continue;
   tree(u,v,.76+.54*R(),i%4===0||i%5===1?'spruce_wildwood_b':styles[i%6])
  }
 }
 // Orchard and a few rough skips between plots.
 for(let j=0;j<3;j++)for(let i=0;i<4;i++){
   const x=-18.1+i*5.1+R(),z=196.1+j*6.3+R();
   tree(x,z,.46+.113*R(),styles[i%2?2:5])
 }
 // Vegetables, lavender at the herbalist, drying linen and two skeps
 // at the edge of the beekeeper's garden.
 function garden(x,z,w,d,rot,kind){
   const {pt,B}=frame(x,z,rot);
   B(0,.011,0,w,.068,d,'havenQuietLoam',.95);
   for(let j of [-1,1]){B(0,.042,j*d*.5,w,.107,.084,'royalOak');B(j*w*.5,.036,0,.088,.108,d,'royalOak')}
   for(let i=0;i<Math.floor(w/.71);i++)for(let k=0;k<Math.floor(d/.69);k++){
    const [u,v]=pt(-w*.5+.39+i*.71+.06*R(),-d*.5+.39+k*.69+.08*R());
    if(kind==='leaf')havenRH018Crop(u,v,.088,.55+R()*.34,Math.floor(R()*98495));
    else place(kind,u,v,TAU*R(),.61+.27*R(),{y:.075,contact:false})
   }
 }
 for(let ys of [231,232.99,235])garden(-23.6,ys,8.56,1.55,-.068,'leaf');
 garden(-53.5,206,6.2,1.46,Q,'flowers_plains_a');
 garden(23.91,142.63,5.73,1.48,-.32,'lavender_a');
 garden(21.18,155.34,4.41,1.47,-1.18,'lavender_a');
 garden(-45.33,140.56,5,1.46,-1.11,'flowers_plains_a');
 garden(-19.4,167.52,5.6,1.46,.1,'rose_a');
 garden(-68.96,163.6,4.6,1.46,.21,'lavender_a');
 for(let [x,z,rot] of [[-56.2,184.8,.22],[-18,175,.99],[-35.8,194.66,-.06]]){
  const {B}=frame(x,z,rot);
  for(let i of [-1,1]){B(i*2.67,0,0,.104,2.87,.119,'royalOak')}
  place('laundry_line_b',x,z,rot,1,{y:2.69,contact:false});
 }
 for(let j=0;j<3;j++){
   let x=-63.8+j*1.07,z=141.96+j*.19;
   box(x,.03,z,.79,.37,.8,'royalOak',.85,.2);
   for(let k=0;k<8;k++)cylinder(x,.4+k*.088,z,.39-.0037*k*k,.09,'gardenStraw',12,.393-.0037*k*k,1.15-.066*(k%2));
   box(x,.45,z+.377,.15,.103,.02,'darkwood',.66)
 }
 footprint(-62.72,142.17,2.96,.88,-.14,'hives');
 for(let i=0;i<236;i++){
   const x=-75+R()*184,z=78+R()*207;
   if(!clear(x,z,1.33)||z>186&&z<277&&x>-75&&x<60||x<3&&z<102)continue;
   const kinds=['grass_plains_a','grass_plains_c','grass_plains_b','tuft_wild_a','sorrel_a','flowers_plains_a'];
   for(let k=0;k<8;k++){
    let u=x+(R()-.5)*5.82,v=z+(R()-.5)*3.84;
    if(!clear(u,v,.17))continue;
    sprig(kinds[(k<4?k%3:i%6)],u,v,.39+R()*.69)
   }
 }
 for(let t of roads.filter(t=>scene.lanes.some(l=>l[0]===t.name)||t.name==='South road'||t.name==='East road \u00b7 Royal Plains \u00b7 Haven')){
   for(let j=1;j<t.points.length;j++){
    let [x,z]=t.points[j-1],[X,Z]=t.points[j],l=Math.hypot(X-x,Z-z);if(!l||x>117)continue;
    for(let k=0;k<l*1.56;k++){
     let f=R(),s=(R()<.5?-1:1)*(t.width*.5+.2+R()*1.91),u=x+(X-x)*f-s*(Z-z)/l,v=z+(Z-z)*f+s*(X-x)/l;
     if(u>117||v<92&&u<19||!clear(u,v,.13)||Math.hypot(u-18,v-134)<6.5)continue;
     sprig(k%7===0?'sorrel_a':k%2?'grass_plains_c':'grass_plains_a',u,v,.32+R()*.56)
    }
   }
 }
 // The fields share one crop material. Rooted strips of ripe grain at
 // slightly different angles keep the track and wheel ruts visible.
 // No per-stalk game objects, path blockers or extra shadow pass.
 const grain=[
  [24,217.25,18,32,-.075,1.05,0],
  [47.7,217.16,20.45,35,.05,1.14,1],
  [32.9,264.2,42,18,.102,.87,2],
  [-56.62,259.32,24,25.4,-.037,.99,0],
  [-59.84,197.83,13.41,20.74,.16,.91,1]
 ];
 const grainMat='gardenCanopyPlainsWheat';
 for(const [x,z,w,d,ang,s,type] of grain){
  const {P,B,pt}=frame(x,z,ang),corner=[[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>pt((u-.5)*w,(v-.5)*d));
  scene.fields.push({x,z,w,d,ang,type});a.ground({layer:'earth',poly:corner});
  // Each furrow follows a slightly different sowing line on dark soil.
  const n=Math.round(w/.91);
  for(let i=0;i<n;i++){
    let u=(i+.5)*w/n-w/2,f=d*.5-.58*R(),g=d*.5-R()*.52,
     r=.3+R()*.094,s0=R()*.27-.12;
    let q=quad(P(u-r+s0,.041,f),P(u+r+s0,.041,f),P(u+r,.041,-g),P(u-r,.041,-g),
          'gardenSoil',.51,(g+f)*.47,.83+R()*.23);
    for(let t of q)t.sgFurrow=true;
    if(!DF_ASSETS.enabled()||!DF_NEXT.wanted){
     for(let k=-g+.64;k<f;k+=1.19){
      const [X,Z]=pt(u,k);
      gardenCard(X,.46*s,Z,1.58,1.08*s,ang+R()*2.4,.12,grainMat,1.09)
     }
    }
  }
 }
 if(DF_ASSETS.enabled()&&DF_NEXT.wanted){
  const atlas=()=>{
   const cv=document.createElement('canvas'),g=cv.getContext('2d'),r=localRandom(979344);
   cv.width=1024;cv.height=512;g.lineCap='round';
   for(let k=0;k<4;k++){
    const ox=256*k;
    g.save();g.translate(ox,0);g.beginPath();g.rect(1,1,254,510);g.clip();
    for(let i=0;i<52;i++){
     const base=16+r()*218,tip=base+3+25*(r()-.51),Y=70+57*r()+132*r()**4,light=r(),
         c=k===1?[157,142,67]:k===2?[145,140,69]:[181,144,68],
         col=(d=0,m=1)=>'rgb('+c.map((l,j)=>Math.round((l+light*27+d*(j===2?1.23:1))*m)).join(',')+')';
     let grd=g.createLinearGradient(0,Y,0,510);grd.addColorStop(0,col(13));grd.addColorStop(.47,col(-6,.81));grd.addColorStop(1,'#423820');
     g.lineWidth=2.6+2*r();g.strokeStyle=grd;g.beginPath();g.moveTo(base,516);g.quadraticCurveTo(base-6,274,tip,Y);g.stroke();
     for(let j=0;j<3;j++){
      const L=36+r()*46,A=296+64*j+(r()-.5)*69,side=r()<.5?1:-1,M=base+(tip-base)*(510-A)/(510-Y)-3;
      g.beginPath();g.moveTo(M,A);g.quadraticCurveTo(M+L*side*.28,A-76,M+L*side,A-L*.81);g.quadraticCurveTo(M+L*side*.63,A-L*.98,M,A+17);
      g.fillStyle=col(-4-j*4,.71+light*.16);g.fill();
     }
     const h=35+16*r(),lean=(r()-.47)*.38;
     g.save();g.translate(tip,Y+3);g.rotate(lean);
     g.lineWidth=2.04;g.strokeStyle=col(6);g.beginPath();g.moveTo(0,4);g.lineTo(0,-h-9);g.stroke();
     for(let j=0;j<11;j++){
      const y=-h*j/12,side=j%2?-1:1;
      g.fillStyle=col((j%2?15:-1)+j*1.9);
      g.beginPath();g.ellipse(side*2.48,y,2.3,5.8,side*.51,0,TAU);g.fill();
      g.strokeStyle=col(26);g.lineWidth=.91;g.beginPath();g.moveTo(side*4,y-3);g.lineTo(side*6,y-10-r()*10);g.stroke()
     }g.restore()
    }
    g.restore()
   }
   return cv
  };
  let group,material;
  const build=N=>{
   const T=N.THREE;
   group=new T.Group();group.name='Barleycross \u00b7 windrows';N.scene.add(group);
   material=N.material.custom(N.material.plain(atlas(),true),{side:T.DoubleSide,cutout:true,cut:.32});
   material.uniforms.sgMotion={value:new T.Vector2(0,0)};
   material.vertexShader='uniform vec2 sgMotion;\n'+material.vertexShader.replace('vec4 wp = m * vec4(position, 1.0);',
   `vec4 wp = m * vec4(position, 1.0);
    float stem=clamp(position.y,0.,1.35);
    float breeze=sin(sgMotion.x*.97-wp.x*.55+wp.z*.31)+.33*sin(sgMotion.x*2.31-wp.z*.59-wp.x*.78);
    wp.xz+=stem*stem*vec2(.075,.042)*(breeze*sgMotion.y+.56);
    wp.y-=.022*stem*stem*abs(breeze);`);
   for(let [x,z,w,d,ang,s,type] of grain){
    const geo=new T.BufferGeometry(),p=[],n=[],uv=[],idx=[],r=localRandom(7894+Math.round(z*141)),cs=Math.cos(ang),sn=Math.sin(ang);
    const put=(x,z,ang,w,h,t,bias,type)=>{
      const st=p.length/3,u0=(type+.011)*.25,u1=(type+.989)*.25,dx=Math.cos(ang)*w*.5,dz=Math.sin(ang)*w*.5;
      for(let j=0;j<4;j++){
       let side=j%2===0?-1:1,f=j>1?1:0;
       p.push(x+dx*side+bias*f,.019+f*h,z+dz*side+.065*f);
       n.push(.23*Math.cos(ang),.94,.21*Math.sin(ang),t*(f?.557:.275));
       uv.push(j%2===0?u0:u1,f?.003:.997)
      }
      idx.push(st,st+1,st+2,st+2,st+1,st+3)
    };
    const rows=Math.round(w/.91);
    for(let i=0;i<rows;i++){
     // Narrow wheel marks through several plots. Cut stubble by the mill.
     let low=type===2&&i<5||type===0&&(i===5||i===8);
     for(let v=-d/2+.5+r()*.39;v<d/2-.31;v+=.42+r()*.15){
      const u=(i+.5)*w/rows-w/2+(r()-.5)*.195+.12*Math.sin(v*.38+i*.12),
       X=x+u*cs+v*sn,Z=z-u*sn+v*cs,light=1+.068*Math.cos(X*.78+Z*.24)+.034*Math.sin(Z*1.4),
       tall=s*(.985+.21*r()+.078*Math.sin(X*.56+Z*.48))*(low?.28:1),
       b=.072*(r()-.45);
      const tint=light*(.91+.17*r());
      put(X,Z,1.57-ang+(r()-.5)*.95,.84+r()*.33,tall,tint,b,type);
      put(X+.077,Z+.025,-ang+(r()-.5)*.97,1.03+r()*.36,tall*.97,tint*.96,-b,r()>.65?3:type);
     }
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('dfNormal',new T.Float32BufferAttribute(n,4));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,material);mesh.name='Barleycross \u00b7 field '+(group.children.length+1);mesh.matrixAutoUpdate=false;group.add(mesh)
   }
  };
  DF_NEXT.onFrame(DF_FIN.mk('FIN_districts_585',[grain]));
 }
 // Threshing yard. Tied sheaves lean into rough stooks beside the field.
 for(let [x,z] of [[-57,244.55],[-61,244.28],[-38,256],[8.32,261.4],[9.25,258.7],[15.47,238.4],[19.35,237.89],[37.4,194.2],[-10.6,255.5],[-54.5,235.6]]){
   let n=6;shade(x,z,1.24,1,.31);
   for(let j=0;j<n;j++){
    let t=TAU*j/n,dx=Math.cos(t),dz=Math.sin(t);
    const H=1.3+R()*.27;
    cylinder(x+dx*.431,.04,z+dz*.431,.261,H*.62,'gardenStraw',6,.147,.98+R()*.23);
    cylinder(x+dx*.431,H*.62+.04,z+dz*.431,.146,H*.35,'gardenStraw',6,.268,1.2+R()*.21);
    cylinder(x+dx*.431,H*.62,z+dz*.431,.164,.083,'royalOak',7,.162)
   }
   footprint(x,z,1.29,1.24,0,'stook')
 }
 scene.faces=geometry.length-first;scene.solids=solids.length-firstSolid;
 };
 // Even with the optional art disabled, build the same rooms, road
 // network and entry points. The old renderer uses the timber shells.
 if(!DF_ASSETS.zone(c,populate)){
  const noop=()=>{};
  populate({terrain:noop,groundTint:noop,ground:noop,retire:noop,smoke:noop,decal:noop,
    place(n,o){
     let {x,z,rot,scale:s}=o;
     if(n==='windmill_downs_a'){
       cylinder(x,-.12,z,3.11,9.7,'royalStone',12,2.3);cylinder(x,9.53,z,2.88,3.46,'royalSlate',12,.25);
       const F=furnitureFrame(x,z,0,rot);
       for(let j=0;j<4;j++){let a=j*Math.PI/2+.46,u=Math.cos(a),v=Math.sin(a);
        beam(F.P(0,8,3.43),F.P(u*7.5,8+v*7.5,3.43),.2,.18,'royalOak');
        const p=(r,w)=>F.P(u*r+v*w,8+v*r-u*w,3.445);
        quad(p(1.62,0),p(7.3,0),p(7.3,1.36),p(1.62,.78),'furnLinen',1,2,.85)
       }
     }else if(n==='barrel_a')tradeCask(x,z,0,s);
     else if(n==='goods_a'||n==='handcart_a')tradeCrate(x,z,.02,1.56*s,.91*s,.89*s,rot);
     else if(n==='lantern_post_a'||n==='lantern_town_a'){cylinder(x,0,z,.09,2.4,'darkwood',6);box(x,2.4,z,.34,.48,.34,'smithEmber')}
     else if(n.startsWith('bench_')||n==='trough_town_a'||n==='planter_town_a')box(x,.02,z,s*2.5,.55,.7,'royalOak',1,rot);
     else if(/^(birch|oak|hawthorn|spruce)_/.test(n))outlineTree(x,z,s*1.86,n.startsWith('spruce')?'Cypress':'Oak',o.seed);
     return {solids:[]}
    }
  })
 }
});

// PW03. Test the entire stone against each widened path plus a walking margin.
// Use the finished world coordinates, after the two map extensions and the
// new paths. The gate spur is painted later in the South Haven hook.

;


;

// Only loose stones register here. Face references survive the earlier
// terrain edits and remapping, even when the array indices change.

;


;

// Handle the newer instanced art separately. Only loose field rocks and
// gravel qualify. Cave pillars, ford stones, monuments and signs stay.

;


// BA01 \u2022 The Silent Watch. An outdoor castle hook, after the long-world remap.
// All positions are on the far bank. The battle scripts and portal are unchanged.
// BA15. The boss, preview and inscription use the same point on the west road.
const BA15_SEAL=Object.freeze({x:2396.7,z:135});
// BA14. Recut both sides of each timber as one board. Keep the original
// closed-face and roof flags so the winch and its historic supports cut away together.

;

registerRuntimeZone('castle',function silentWatch(c){
 const rng=localRandom(164611), pick=a=>a[Math.floor(rng()*a.length)], pi=Math.PI;
 const stone='royalForestStrongholdAshlar52',foot='royalForestStrongholdFooting52',cut='royalKeepCarved',
       pale='royalKeepHoned',soot='royalKeepSoot',bronze='royalKeepBronze',edge='royalGold',
       green='royalHavenCopperPatina',iron='royalKeepIron',oak='royalKeepArtisanOak',ash='royalKeepOak',
       rope='royalKeepHempFold',cloth='royalMarketRustCanvas',slate='ba04Roof';
 const first=geometry.length,start=solids.length,lights=SKY_LAMPS.length;
 const wear=localRandom(55261);
 // BA04. The watch still changes at the sound of a bell. A single sheet holds
 // the carvings, opened graves, textile patterns and fragments of old paving.
 const death=CASTLE_GROUNDS.ba04={places:[]},scar=localRandom(478502);
 const tomb='ba04Stone',soul='ba04SoulGlow',core='ba04WickGlow',vaultArt='ba04Vault';
 const uv4=(n,x,y)=>[(n%4+.016+.968*x)*.25,((n>>2)+.016+.968*y)*.25];
 const skin=(n,A,B,C,D,t=1,unlit=false)=>furnQuad(A,B,C,D,vaultArt,[uv4(n,0,1),uv4(n,1,1),uv4(n,1,0),uv4(n,0,0)],t,unlit);
 function relief(F,u,h,v,w,d,n,k=1){
  const p=(x,y)=>F.P(u+w*x,h+y*d,v);
  skin(n,p(-.5,0),p(.5,0),p(.5,1),p(-.5,1),k)
 }
 function slab(F,u,v,w,d,h,n,k=1){
  const p=(x,z)=>F.P(u+w*x,h,v+d*z);
  skin(n,p(-.5,.5),p(.5,.5),p(.5,-.5),p(-.5,-.5),k)
 }
 function tag4(key,name,x,z){
  const id='ba04-'+key;
  death.places.push({id,name,x,z});
  c.landmark({id,name:'Castle grounds \u00b7 '+name,short:name,x,z})
 }
 

 // BA05. Windfall. Only two new materials, both decoded from the same plate.
 // Keep a separate seed for the architecture and the occupied ground.
 const wind=localRandom(40351),trace=localRandom(66401);
 const fallow='ba05Fallow',pyre='ba05PyreGlow',bark='gardenBark';
 function sprig(slot,A,B,C,D,t=1,mirror=false){
  const q=(x,y)=>[((slot&1)+.01+.98*(mirror?1-x:x))*.5,((slot>>1)+.01+.98*y)*.5];
  furnQuad(A,B,C,D,fallow,[q(0,0),q(1,0),q(1,1),q(0,1)],t)
 }
 function leaves(F,u,h,v,w,d,t=.92){
  const P=(x,z)=>F.P(u+x*w,h,v+z*d);
  sprig(2,P(-.5,-.5),P(.5,-.5),P(.5,.5),P(-.5,.5),t,wind()<.5)
 }
 function thorn(F,u,h,v,w,d,n=2){
  for(let i=0;i<n;i++){
   const a=wind()*.64-.32+i*1.63,r=w*(.74+.38*wind()),reach=(wind()-.5)*.41;
   const Q=(x,y)=>F.P(u+(x+reach*y)*r*cos(a),h+d*(y-.079)*(1-.22*i),v+x*r*sin(a)-.24*y);
   sprig(3,Q(-.5,1),Q(.5,1),Q(.5,0),Q(-.5,0),1.02+wind()*.18,!!i)
  }
 }
 // A droop across the cap, then growth out from the foot of the stone.
 function trail(F,u,h,v,w,d,turn=0){
  const a=wind()*.16-.08,front=Math.sign(v)||1;
  const Q=(x,y)=>F.P(u+x*w+turn*y,h+d*(.103-y+a*x),v+front*(.063+.072*Math.cos(1.9+x*4)-.056*y));
  sprig(0,Q(-.5,0),Q(.5,0),Q(.5,1),Q(-.5,1),.84+wind()*.305,wind()<.5)
 }
 // A continuous length of twisted wood. Carry the section around each
 // bend, so branches can taper in any direction without the seam flipping.
 function knot(F,nodes,n=5,mat=bark,t=.77){
  let prev,U,len=0,grain=wind();
  const pt=i=>nodes[Math.max(0,Math.min(nodes.length-1,i))].slice(0,3);
  for(let i=0;i<nodes.length;i++){
   const C=pt(i),r=nodes[i][3],T=norm(sub(pt(i+1),pt(i-1)));
   if(!U)U=Math.abs(T[2])<.89?[0,0,1]:[1,0,0];
   const V=norm(cross(T,U));U=norm(cross(V,T));
   const slice=[];
   for(let j=0;j<n;j++){
    const a=tau*j/n+.11*i,rx=r*(1+.097*sin(11*j+i*1.7));
    slice.push(F.P(...add(add(C,mul(U,rx*cos(a))),mul(V,rx*.92*sin(a)))))
   }
   if(i){
    const end=len+Math.hypot(...sub(C,pt(i-1)))*.44;
    for(let j=0;j<n;j++){
     const k=(j+1)%n,x=grain+j/n,X=grain+(j+1)/n;
     furnQuad(prev[j],prev[k],slice[k],slice[j],mat,[[x,len],[X,len],[X,end],[x,end]],t*(.92+.21*sin(13.3*j+grain)))
    }
    len=end
   }
   prev=slice
  }
  for(let i=1;i<n-1;i++)tri(prev[0],prev[i],prev[i+1],mat,null,t*1.28)
 }
 // Split lengths of old wool tied round a branch or a grave stake.
 function ribbon(F,u,h,v,k,side=1){
  for(let i=0;i<2;i++){
   const p=(t,x)=>F.P(u+k*(x+side*(t*(.26+i*.26)+sin(t*5)*.091)),h-k*t*(1.12-.34*i),v+k*(.05+i*.07+.128*sin(5*t+i)));
   for(let j=0;j<5;j++){
    let a=j/5,b=(j+1)/5,r=.093*(1-.38*a);
    quad(p(a,-r),p(a,r),p(b,r),p(b+(j===4?.094:0),-r),cloth,.29,.43,i?.84:1.31)
   }
  }
 }
 const S=CASTLE_GROUNDS.ba01={name:'The Silent Watch',places:[],trees:0,assets:0};
 const place=(key,name,x,z)=>{
   const id='ba01-'+key;
   c.landmark({id,name:'Castle grounds \u00b7 '+name,short:name,x,z});
   S.places.push({id,name,x,z});
 };
 const shade=(x,z,rx,rz,k=.32)=>shadows.push({x,z,y:0,ground:true,rx,rz,alpha:k});
 function block(x,z,w,d,angle=0,kind='stone'){
  solids.push({x,z,w:w*.5,d:d*.5,angle,ba01:kind});
  shade(x,z,.15+.72*Math.hypot(w*Math.cos(angle),d*Math.sin(angle)),.15+.72*Math.hypot(w*Math.sin(angle),d*Math.cos(angle)));
 }
 function frame(x,z,a=0){
  const {P,B}=furnitureFrame(x,z,0,a);
  const at=(u,v)=>{let p=P(u,0,v);return [p[0],p[2]]};
  const hit=(u,v,w,d,kind)=>block(...at(u,v),w,d,a,kind);
  const bar=(A,D,w,m=ash,t=.88,h=w)=>beam(P(...A),P(...D),w,h,m,t);
  function round(u,y,v,r,h,m,rt=r,t=1,n=10){const [X,Z]=at(u,v);cylinder(X,y,Z,r,h,m,n,rt,t)}
  return {x,z,a,P,B,at,hit,bar,round};
 }
 // Dressed edges are lighter than the recesses. Offset the broken corners
 // separately at the head of each block, leaving the bed joint intact.
 function masonry(F,u,y,v,w,h,d,m,t=.92,chip=.09,lean=0){
  const W=w*.5,D=d*.5,b=Math.min(W*.56,D*.56,chip),g=b*(.6+.7*rng()),l=b*(.65+.65*rng());
  const path=[[-W+l,D],[W-b,D],[W,D-b],[W,-D+g],[W-g,-D],[-W+b,-D],[-W,-D+b],[-W,D-l]];
  let bottom=path.map(([x,z])=>F.P(u+x,y,v+z)),top=path.map(([x,z])=>F.P(u+x*(.975+.025*rng())+lean,y+h,v+z*(.96+.04*rng())));
  for(let i=0;i<8;i++){
   let j=(i+1)%8;
   quad(bottom[i],bottom[j],top[j],top[i],m,Math.hypot(path[i][0]-path[j][0],path[i][1]-path[j][1])/2,h/2,t*(i%2?1.06:.96+.08*rng()));
  }
  for(let j=1;j<7;j++)tri(top[0],top[j],top[j+1],m,[0,j,j+1].map(i=>[path[i][0]/2,path[i][1]/2]),t*1.04);
 }
 function banner(F,u,h,v,w,d,rag=0){
  const {P,bar}=F,n=10;
  bar([u-w*.63,h+.04,v],[u+w*.63,h+.04,v],.083,bronze,1.21);
  for(let i=0;i<n;i++){
   const hem=k=>1-.12*Math.abs(2*k/n-1)+rag*(.13*Math.sin(k*3.68)-.085*(k%3));
   const pt=(k,b)=>P(u+w*(k/n-.5)+.105*b*b,h-d*b,v+b*(.082+.075*Math.sin(k*1.75))+.12*Math.sin(b*pi));
   for(let b=0;b<3;b++){
    const a=b*.32,A=b===2?hem(i):a+.32,B=b===2?hem(i+1):a+.32;
    const design=F.x<2240||F.z>170?-1:(w>=2||F.x>=2380?0:1);
    const coord=(i,j)=>design<0?[i/n,j]:uv4(design,i/n,Math.min(1,j));
    const uv=[coord(i,a),coord(i+1,a),coord(i+1,A),coord(i,B)];
    furnQuad(pt(i,a),pt(i+1,a),pt(i+1,B),pt(i,A),design<0?'royalCrest':vaultArt,uv,1.16+.19*Math.sin(i*1.78));
   }
  }
 }
 // Fasten small trails of ivy to the cap, varying their extent on each face.
 function ivy(F,u,h,v,w,d,turn=0){
  if((F.x>2255&&F.x<2330&&F.z>113||F.x>2379&&F.z>121)&&wind()>.23){
   wear();trail(F,u,h,v,w*1.15,d*1.04,turn);return
  }
  const Q=(a,b)=>F.P(u+a*w+turn*b,h-b*d,v+.024*Math.sin(4*b));
  quad(Q(-.5,0),Q(.5,0),Q(.5,1),Q(-.5,1),'gardenCanopyPlainsR3Ivy',1,1,.78+.18*wear());
 }
 function pier(F,u,v,h,w,broken=false){
  const {B,hit}=F,base=w+Math.min(.58,w*.41);
  hit(u,v,base,base,'pier');
  masonry(F,u,-.09,v,base,.42,base,foot,.83,.21);
  masonry(F,u,.33,v,w+.24,.22,w+.24,cut,.97,.13);
  const stop=h-(broken?.19:.52),N=Math.max(1,Math.round((stop-.55)/1.02));
  for(let i=0;i<N;i++){
   const t=(stop-.55)/N,k=w*(1-.08*i/N);
   masonry(F,u,.55+t*i,v,k,t+.001,k,stone,.77+.19*rng(),.11);
  }
  if(broken){
   for(let j of [-1,1])masonry(F,u+j*w*.22,stop,v+j*.087,w*.44,.11+rng()*.36,w*.76,foot,.84,.16,j*.055);
  }else{
   B(u,stop,v,w+.06,.13,w+.06,cut,.78);
   masonry(F,u,h-.39,v,w+.24,.25,w+.24,pale,.95,.08);
   B(u,h-.14,v,w+.34,.14,w+.34,cut,1.04);
  }
  const t=wear()>.5?1:-1;
  ivy(F,u+t*.29*w,h-.07,v+w*.5+.058,w*1.21,Math.min(h*.87,1.3+wear()*1.52),-.13*t);
  ivy(F,u-t*.11*w,h-.14,v-w*.5-.048,w*1.48,h*(.42+.39*wear()),.21*t);
 }
 // Each half of a pointed arch has a different spring centre.
 function vault(F,u,v,H,R,rise,b,d){
  const {P}=F,N=7;
  const draw=(a,b,c,e,m,t)=>quad(a,b,c,e,m,.43,.58,t);
  for(const s of [-1,1]){
   const arc=(i,r,z)=>{
    const a=i*pi/(2*N);
    return P(u+s*(R*(Math.cos(a)-.37*Math.sin(a)*(1-i/N))+r*Math.cos(a)),H+rise*(.79*Math.sin(a)+.21*i/N)+r*Math.sin(a),v+z);
   };
   for(let i=0;i<N;i++){
    const w=b*(i===N-1?1.18:.94+.095*rng()),t=.75+.29*rng(),D=d*.5+(i===N-1?.08:.025*wear());
    const row=Z=>[arc(i,0,Z),arc(i,w,Z),arc(i+1,w,Z),arc(i+1,0,Z)];
    let A=row(-D),B=row(D);
    // Face both sides of the voussoir, including the soffit.
    draw(...(s===1?B:B.slice().reverse()),i===N-1?cut:pale,t);
    draw(...(s===1?A.slice().reverse():A),pale,t*.92);
    for(let j=0;j<4;j++){let k=(j+1)%4;
     draw(A[j],A[k],B[k],B[j],j===1?stone:foot,j===3?.71:t);
    }
    if(i<N-2&&wear()<.32){
     const q=arc(i,.59*w,D+.04);
     ivy(F,(q[0]-F.x)*Math.cos(F.a)-(q[2]-F.z)*Math.sin(F.a),q[1]+.1,v+D+.032,1.36,1.11+wear()*1.06,.15*s);
    }
    for(const f of [-1,1]){
     const z=f*(D+.018);
     draw(arc(i,.06,z),arc(i,.17,z),arc(i+1,.17,z),arc(i+1,.06,z),cut,1.09);
    }
   }
  }
 }
 // A bronze bell is a hollow shell. The same profile lies on its side at
 // the inner gate with its lip pointing at the road and the stock sheared off.
 function bell(F,y,s,fallen=false){
  const {P}=F,N=16;
  const Q=(x,h,z)=>fallen?P(s*x,y+s*z,-s*h):P(s*x,y+s*h,s*z);
  const point=(a,h,r)=>Q(Math.cos(a)*r,h,Math.sin(a)*r);
  const profile=[[1.30,.09],[1.3,.39],[1.2,.49],[1.13,.49],[1.105,.45],[.93,.48],[.54,.58],[.34,.67],[.30,.75],[.24,.75],[.21,.72],[.095,.88],[.025,.97],[-.04,.97],[-.048,.83],[.17,.65],[.62,.48],[1.13,.35],[1.15,.06]];
  for(let i=0;i<N;i++){
   let a=i*TAU/N,b=(i+1)*TAU/N;
   for(let j=1;j<profile.length;j++){
    let [h,r]=profile[j-1],[k,q]=profile[j],band=[3,8,12,13].includes(j);
    let m=band?edge:j>14?bronze:j===6||j===7?green:bronze;
    quad(point(a,h,r),point(b,h,r),point(b,k,q),point(a,k,q),m,.42,.07+Math.abs(h-k),j>14?.48:(band?.78:1.05)*(.86+.23*rng()));
   }
   if(i%2===0){
    let t=(a+b)/2;
    const T=(ang,h,r)=>point(t+ang,h,r);
    quad(T(0,.96,.49),T(-.117,.8,.536),T(0,.59,.583),T(.117,.8,.536),edge,.22,.45,.98);
   }
  }
  beam(Q(0,1.16,0),Q(.02,-.14,0),s*.08,s*.08,iron,.71);
  let p=Q(.02,-.106,0);cylinder(p[0],p[1]-.117*s,p[2],.105*s,.13*s,bronze,8,.161*s,1.04);
  cylinder(p[0],p[1]+.013*s,p[2],.161*s,.13*s,bronze,8,.084*s);
  for(let k of [-.24,0,.24])beam(Q(k,1.245,0),Q(k,1.59,0),.115*s,.18*s,bronze,1.15);
  beam(Q(-.34,1.408,0),Q(.34,1.408,0),.104*s,.21*s,bronze,1.12);
  if(!fallen){
   F.B(0,y+1.27*s,0,.51*s,.083*s,.51*s,iron,.86);
   for(const f of [-1,1])for(const k of [-1,1]){
    F.bar([.287*f,y+1.31*s,k*.085*s],[.287*f,y+1.51*s,k*.17*s],.065*s,iron,1.14);
   }
  }
 }
 function beacon(x,z,scale=1){
  const F=frame(x,z),{round}=F;
  block(x,z,1.18*scale,1.18*scale,0,'brazier');
  const ring=(y,r,h,t,m,b)=>round(0,y*scale,0,r*scale,h*scale,m,t*scale,b,9);
  ring(-.09,.73,.31,.67,foot,.76);ring(.22,.6,.13,.51,pale,1.01);
  ring(.35,.45,.7,.36,stone,.83);ring(1.05,.5,.14,.58,cut,1.03);
  ring(1.19,.31,.38,.73,iron,.88);ring(1.56,.75,.1,.75,bronze,1.15);
  ring(1.65,.68,.04,.68,soot,.67);
  for(let j=0;j<7;j++){let a=j*TAU/7;
   F.bar([.45*scale*Math.cos(a),1.27*scale,.45*scale*Math.sin(a)],[.74*scale*Math.cos(a),1.91*scale,.74*scale*Math.sin(a)],.065,iron,.82)
  }
  epLightFire('ba01-'+x+'-'+z,x,z,1.23*scale,{noRing:true,y:1.69*scale});
  SKY_LAMPS.push({x,z,y:2.05*scale,wall:false});
 }
 function masonryChip(F,w){
  const q=[[.38,-.34],[-.42,-.24],[-.51,.13],[-.21,.36],[.47,.24]];
  const top=q.map(([x,z])=>F.P(x*w,w*(.14+wear()*.22),z*w)),bot=q.map(([x,z])=>F.P(x*w,-.03,z*w));
  for(let k=0;k<5;k++){
   const j=(k+1)%5;
   quad(bot[k],bot[j],top[j],top[k],foot,.37,.35,.73);
   tri(top[k],top[j],F.P(0,w*.32,0),stone,null,.91);
  }
 }
 function rubble(x,z,count,spread){
  for(let i=0;i<count;i++){
   const a=i*2.399+rng()*.6,r=spread*Math.sqrt(rng()),X=x+r*Math.cos(a),Z=z+r*Math.sin(a);
   if(clearance(X,Z)<.38)continue;
   const w=.16+.59*rng();
   if(i%3===0){
    let q=frame(X,Z,a);
    masonryChip(q,w);
   }else box(X,-.075,Z,w,.081+.25*w,w*(.45+rng()*.33),pick([stone,foot,pale]),.64+.32*rng(),a);
  }
 }
 function candles(F,u,y,v,id,n=4){
  const [x,z]=F.at(u,v);
  epLightCandles('ba01-'+id,x,y,z,n,.25);
  SKY_LAMPS.push({x,z,y:y+.21,wall:false});
 }
 const main=TRAILS.find(t=>t.name==='Castle processional road');
 const roads=[main,...CASTLE_GROUNDS.trails,{points:[[2213,135],[2409,135]],width:7.4}];
 function clearance(x,z){
  let d=1e3;
  for(let road of roads)for(let i=1;i<road.points.length;i++)d=Math.min(d,epSegDist(x,z,road.points[i-1],road.points[i])-road.width*.5);
  return d;
 }

 // West bank of the bailey. An oak watch frame under a sagging slate cap.
 {
  const F=frame(2233.7,128.1,-.284),{B,P,bar,round,hit}=F;
  place('watch','The Watch Bell',2233.2,131.35);
  for(let f of [-1,1]){
   const u=1.66*f;
   hit(u,0,1.03,1.48,'bell post');
   masonry(F,u,-.14,0,1.08,.65,1.5,foot,.79,.16);
   masonry(F,u,.51,0,.96,.2,1.37,cut,1.01);
   B(u,.71,0,.45,4.49,.48,ash,.82);
   for(const y of [.87,1.18,3.67,4.74])B(u,y,0,.50,.12,.53,iron,.89);
   for(let g of [-1,1]){
    bar([u,.71,.57*g],[u,2.25,.19*g],.17,oak);
    bar([u,4.37,1.23*g],[u,5.22,0],.16,ash);
   }
   bar([u,3.48,0],[f*.77,4.51,0],.17,oak);
   B(u,4.26,0,.2,.19,2.67,ash);
  }
  B(0,4.48,0,4.52,.32,.44,oak,.9);
  B(0,4.79,0,.28,.59,.33,oak,1.09);
  for(const f of [-1,1]){
   bar([f*1.54,4.78,0],[0,5.24,0],.153,ash,1.1);
   B(f*1.66,4.46,0,.33,.38,.51,bronze,.97);
   bar([f*1.66,5.27,0],[f*1.66,4.39,1.33],.144,oak,1.06);
  }
  B(0,3.96,0,1.31,.34,.38,ash,.97);
  for(let i of [-1,1])B(i*.38,3.89,0,.122,.7,.46,iron);
  bell(F,2.48,1.02);
  for(let f of [-1,1]){
   const roofP=(i,j)=>P(i*.485,5.43-.09*Math.cos(i*.33)-j*.346+Math.cos(i*3.8)*.032,f*j*.473);
   for(let i=-5;i<5;i++)for(let j=0;j<3;j++){
    let pts=[roofP(i,j),roofP(i+1,j),roofP(i+1,j+1),roofP(i,j+1)];
    if(f>0)pts.reverse();quad(...pts,slate,.54,.67,.82+rng()*.26);
   }
   beam(roofP(-5,3),roofP(5,3),.12,.12,ash);
  }
  B(0,5.32,0,5.09,.15,.17,green,.93);
  banner(F,-1.67,3.71,.29,.89,2.21,.63);
  bar([.24,4.0,.24],[1.03,3.38,.39],.05,rope,1.27);
  bar([1.03,3.38,.39],[1.09,1.3,.63],.052,rope,1.28);
  round(1.09,1.15,.63,.072,.39,cloth,.07,1.14,7);
  round(1.09,1.12,.63,.094,.08,bronze,.094,1.35,7);
  B(-2.12,.71,.44,.58,.14,.52,cut,.77);
  candles(F,-2.13,.85,.44,'watch',3);
  ivy(F,1.62,4.4,1.46,1.58,1.34,.09);
  ivy(F,-1.83,4.44,-1.46,1.25,1.75,.16);
  for(let f of [-1,1]){
   B(0,4.23,f*1.42,4.92,.134,.116,ash,.81);
   for(let i=-5;i<=5;i++)B(i*.477,4.17,f*1.33,.098,.15,.41,oak,.91);
  }
  rubble(2236.2,128.7,12,1.7);
 }
 // The last baggage wagon and a shelter with one torn corner. The aisle
 // between the posts and the cart can be crossed from either end.
 {
  const F=frame(2235.72,148.25,pi-.236),{B,P,hit,bar}=F;
  for(let s of [-1,1]){
   for(let v of [-1.75,1.75]){
    let h=v>0?2.38:3.53;
    B(2.9*s,-.08,v,.16,h+.24,.16,ash);hit(2.9*s,v,.2,.2,'awning');
    B(2.9*s,h-.24,v,.19,.13,.19,rope);
   }
   bar([2.9*s,3.52,-1.75],[2.9*s,2.38,1.75],.12,ash);
  }
  for(let s of [-1,1])B(0,s===1?2.3:3.45,s*1.75,6.4,.12,.12,ash);
  const awning=geometry.length;
  const top=(i,j)=>P(i*.636-3.18,3.64-j*.416-.29*Math.sin(i*pi/10)+.068*Math.cos(i*2.51),-1.91+1.29*j);
  for(let i=0;i<10;i++){
   if(i===0||i===1||i===8)bar([-.636*(5-i),2.25,1.75],[-.636*(5-i),3.48,-1.75],.055,rope);
   for(let j=0;j<3;j++){
    if(!i&&j===2)continue;
    quad(top(i,j),top(i,j+1),top(i+1,j+1),top(i+1,j),i%4===1?'royalMarketFadedCanvas':cloth,.5,.94,.88+.12*rng());
   }
   if(i)quad(top(i,3),top(i+1,3),add(top(i+1,3),[0,-.16,0]),add(top(i,3),[0,-.13-rng()*.36,0]),cloth,1,1,.88);
  }
  for(let j=awning;j<geometry.length;j++)geometry[j].roofId='ba01-awning';
  bar([2.9,2.15,1.75],[1.81,2.15,1.75],.09,iron);
  let [x,z]=F.at(1.87,1.75);epLightLantern('ba01-wain',x,1.60,z);
 }
 // A chain of open arcades. Even the broken bays can be walked through.
 function arcade(x,z,turn,bays){
  const F=frame(x,z,turn),{B,hit}=F;
  const h=3.23;
  for(let i=0;i<=bays;i++){
   const k=i*5.26;
   pier(F,k,0,i===bays?1.52:h,1.02,i===bays);
   if(i===bays)break;
   if(i+1===bays){
    // A half spring still rests on the standing pier.
    masonry(F,k+.23,h,0,.83,.56,.96,stone,.83,.1,.17);
    masonry(F,k+.54,h+.56,0,.73,.38,.87,cut,.91,.07,.24);
    rubble(...F.at(k+3.5,.34),9,1.55);
   }else{
    vault(F,k+2.63,0,h,2.22,2.27,.51,.86);
    masonry(F,k,h,0,.86,.84,.87,stone,.93);
    B(k,h+.83,0,.99,.155,1,cut);
    F.round(k,h+.98,0,.42,.82,slate,.08,.92,5);
   }
  }
  if(bays===3)banner(F,0,h-.07,.59,.92,2.27,.77);
  else ivy(F,.26,h,.68,1.51,2.97,-.44);
  ivy(F,5.17,h+1.18,.58,1.73,2.83,.21);
 }
 // BA07. The surviving arches turn off the north drum and follow
 // the foot of the belfry. The south remnant belongs to the mortuary walk.
 arcade(2274.25,119.73,.433,4);
 arcade(2304.94,110.04,.246,3);
 arcade(2290.38,167.86,-.084,2);
 // An outdoor memorial with an empty sword rest, in sight of the north turn.
 function rest(x,z,a){
  const F=frame(x,z,a),{B,hit,bar}=F;
  hit(0,0,3.9,1.72,'memorial');
  masonry(F,0,-.12,0,4.03,.41,1.86,foot,.83,.25);
  masonry(F,0,.29,-.2,3.47,.67,1.16,stone,.91,.15);
  masonry(F,0,.96,-.2,3.72,.18,1.34,cut,1.06);
  for(let u of [-1.29,1.29]){
   B(u,1.14,-.2,.18,.32,.28,bronze,1.14);
   B(u,1.44,-.2,.26,.08,.33,edge,.83);
  }
  for(let k of [-1,1])bar([k*.74,1.75,-.42],[0,1.50,-.48],.109,oak);
  B(0,1.14,-.52,.23,2.18,.22,ash);
  banner(F,0,3.23,-.32,1.26,1.81,.72);
  candles(F,-.74,1.14,.1,'altar-'+x);
  candles(F,.65,.29,.64,'steps-'+x,3);
 }
 rest(2249.6,163.86,pi-.054);
 beacon(2246.88,162.29,.8);
 // The broken belfry. Twin stone jambs, arch with a proud keystone, a
 // split crown and the old cross brace. The bell hangs above head height.
 {
  const F=frame(2299.45,110.04,.018),{P,B,bar,hit,round}=F;
  place('chime','The Split Spire',2299.22,113.38);
  for(const s of [-1,1]){
   let u=3.02*s;
   pier(F,u,0,6.68,1.54);
   for(const k of [-1,1]){
    let v=k*1.22;
    hit(u,v,1.05,1.11,'buttress');
    masonry(F,u,-.09,v,1.15,1.24,1.11,foot,.78,.14);
    masonry(F,u,1.15,v,.99,.29,1.13,cut,1.01);
    masonry(F,u,1.44,v-k*.17,.92,1.42,.82,stone,.87);
    B(u,2.86,v-k*.18,1.03,.19,.89,cut);
    bar([u,3.03,v+k*.1],[u,3.78,k*.66],.66,pale,.95,.95);
   }
   B(u,4.36,0,1.6,.17,1.6,cut,.85);
   masonry(F,u,6.68,0,1.29,s<0?2.19:1.06,1.53,stone,.87);
   if(s<0){
    B(u,8.87,0,1.65,.19,1.66,cut,1.04);
    round(u,9.06,0,.88,2.72,slate,.12,1.05,8);
    round(u,11.78,0,.177,.44,bronze,.048,1.17,6);
   }else{
    masonry(F,u+.21,7.74,-.11,.62,.4,1.12,foot,.93,.13,-.09);
    masonry(F,u-.33,7.74,.14,.43,.81,.91,stone,.89,.13,-.07);
   }
   banner(F,u,6.39,.899,1.21,s<0?2.17:1.91,s<0?.48:1);
   ivy(F,u+.52*s,3.07,1.52,1.13,2.62,-s*.09);
   ivy(F,u-.25*s,1.69,1.82,1.12,1.64,.12*s);
   ivy(F,u-.13*s,s<0?8.99:7.91,.826,1.74,s<0?2.32:1.63,.15*s);
   B(u,5.94,0,1.7,.29,1.76,foot,.72);
   bar([s*2.23,4.49,0],[s*1.08,6.11,0],.25,ash,.81);
   B(s*.58,5.66,0,.16,.69,.63,iron,.98);
   rubble(...F.at(u+s*1.43,1.6),17,2.2);
  }
  vault(F,0,0,6.68,2.48,3.04,.84,1.4);
  masonry(F,0,10.49,0,.92,.27,1.63,cut,1.04);
  round(0,10.76,0,.39,.73,bronze,.068,1.15,6);
  B(0,6.01,0,5.27,.47,.56,ash,.84);
  for(let s of [-1,1]){
   B(s*1.87,5.96,0,.16,.59,.64,iron,.89);
   for(let d of [-1,1])B(s*1.87,6.18,.33*d,.084,.086,.058,bronze,1.27);
  }
  B(0,5.78,0,1.92,.33,.49,oak,.92);
  bell(F,3.33,1.66);
  bar([.44,5.8,.21],[1.37,4.96,.31],.072,rope);
  bar([1.37,4.96,.31],[1.3,3.09,.48],.058,rope,1.21);
  for(let i=-2;i<=2;i++)bar([1.3,3.09,.48],[1.29+.034*i,2.78+rng()*.23,.50+.028*i],.016,rope,1.34);
  // A stone beneath the bell, set flush with the paving.
  ground(2299.45,110.04,4.38,4.38,'royalKeepMarchThornSign',.034,4.38,.86);
 }
 beacon(2295.74,114.25,1.03);beacon(2303.36,113.69,.91);
 // A quiet burial plot, broken courses behind it and three blades planted
 // point down. Small offerings and the flat grave lids can be stepped over.
 {
  const F=frame(2330.81,162.04,pi+.048),{P,B,hit,bar}=F;
  place('vigil','The Red Vigil',2330.78,157.9);
  for(let i=-3;i<=3;i++){
   const u=2.04*i+.24*rng(),v=(i%2)*.58;
   const G=frame(...F.at(u,v),F.a+(rng()-.5)*.36),H=.6+rng()*.61;
   G.hit(0,0,.8,.38,'headstone');
   masonry(G,0,-.09,0,.83,H,.36,foot,.9,.11,(rng()-.5)*.18);
   masonry(G,0,H-.09,0,.69,.19,.33,pale,.9,.1);
   G.B(0,.021,1.27,.95,.068,1.94,'royalKeepWornFlagSign',.91);
   slab(G,0,1.27,.89,1.89,.093,i===2||i===-1?12:9,1.23);
   G.B(0,.089,.93,.32,.021,.4,bronze,.78);
   for(let line=0;line<3;line++)G.B(0,.111,.82+line*.09,.16+.082*wear(),.009,.025,edge,.67);
   if(i%2)ivy(G,.11,H+.12,.21,1.03,.89,-.14);
   if(i===0||i===-2||i===3){
    for(let k=0;k<12;k++){
     const f=wear()*TAU,rad=.16+.29*wear();
     const [X,Z]=G.at(rad*Math.cos(f),1.59+rad*Math.sin(f));
     box(X,.092,Z,.056+.08*wear(),.017,.05,cloth,.79+.49*wear(),f);
    }
   }
   if([-2,0,1].includes(i)){
    G.B(0,H-.05,0,.088,.83,.085,'royalKeepForgedSteel',1.14);
    G.B(0,H+.6,0,.64,.093,.12,bronze,1.28);
    G.B(0,H+.7,0,.105,.33,.09,ash);
    G.round(0,H+1.03,0,.095,.12,edge,.061,.93,7);
   }
   if(i===0||i===-3)candles(G,0,.089,.68,'vigil'+i,5);
  }
  for(let i=-2;i<=2;i++){
   const u=i*2.85;
   let h=.4+.73*rng();
   masonry(F,u,-.13,-2.0,2.84,h,.91,stone,.81,.15);hit(u,-2,2.84,.91,'wall');
   if(i!==1)B(u,h-.13,-2,2.85,.14,1.01,pale,.88);
  }
  rubble(2324.4,164.16,16,2.8);
 }
 // The smashed eastern frame. One timber is still pegged through the
 // shoulder of the bell. The clapper has been bound with red cloth.
 {
  const F=frame(2386.9,144.7,pi+.21),{P,B,hit,bar,round}=F;
  place('fallen','The Fallen Bell',2385.76,141.53);
  bell(F,1.43,1.53,true);
  hit(0,-.74,2.58,2.26,'fallen bell');
  round(.018,1.25,.16,.297,.33,cloth,.268,1.1,8);
  round(.018,1.55,.16,.255,.102,cloth,.16,.89,8);
  round(.018,1.48,.16,.282,.031,edge,.281,.72,8);
  // The loose end bunches at the knot, twists, then pools on the soil.
  const hem=[[0,1.51,.36,.11],[.1,1.36,.43,.17],[.16,1.14,.4,.19],
   [.09,.82,.46,.16],[.18,.52,.48,.21],[.15,.26,.58,.2],[.23,.09,.74,.21],
   [.35,.045,.91,.24],[.26,.034,1.13,.21],[.35,.035,1.33,.19]];
  for(let j=1;j<hem.length;j++){
   const Q=(k,i)=>{let [x,h,v,w]=hem[k];return P(x+i*w,h+.032*(i===0),v+i*.062*Math.sin(k*1.67)+.04*(i===0))};
   for(let i of [-1,0])quad(Q(j-1,i),Q(j-1,i+1),Q(j,i+1),Q(j,i),cloth,.36,.25,i?.96:1.13);
  }
  bar([-2.51,.25,-2.33],[1.05,1.86,-2.29],.38,ash,.88,.48);
  hit(-.71,-2.29,3.54,.51,'beam');
  for(let i of [-1,1]){
   const u=3.42*i;
   pier(F,u,-2.24,i>0?1.84:3.74,1.43,true);
   rubble(...F.at(u,.46),18,2.18);
  }
  B(-3.32,3.62,-2.26,1.08,.24,1.03,ash);
  B(-3.32,3.67,-2.26,.146,.28,1.08,iron);
  ivy(F,3.48,1.78,-1.46,1.98,1.52,-.15);
  banner(F,-3.42,3.46,-1.42,1.11,2.08,.92);
  B(1.83,.014,.01,.79,.075,.62,foot,.95);
  candles(F,1.83,.089,.01,'fallen',5);
 }
 rest(2386.32,125.06,.128);
 // Old standards leading to the curtain wall. Leave the inner arena bare.
 for(const s of [-1,1]){
  const x=2402.4,z=135+s*9.74,F=frame(x,z,-pi/2-s*.15);
  pier(F,0,0,1.38,1.12);
  F.round(0,1.38,0,.3,.45,bronze,.19,.92);
  F.round(0,1.83,0,.141,5.08,ash,.086,.84,7);
  F.round(0,6.91,0,.174,.67,edge,.025,1.03,5);
  banner(F,0,6.54,.15,1.81,s>0?3.84:4.47,s>0?.98:.71);
  beacon(2403.83,135+s*6.84,1.14);
 }
 // Faded garrison colours on the west face. All new detail past the
 // inner gate is on the facade or flush with the old court paving.
 {
  const F=frame(2424,135,-pi/2);
  for(let s of [-1,1]){
   banner(F,s*8.86,10.14,.33,2.71,s<0?5.12:4.29,.92);
   for(let u of [-1,1])F.B(s*8.86+u*1.46,10.05,.18,.17,.21,.56,iron,.95);
  }
  // Only flecks of the old door seal survive beyond the inner gate.
  const J=frame(2415.71,135,-pi/2);
  for(let i=0;i<34;i++){
   if([0,1,7,8,9,18,19,25,30].includes(i))continue;
   const seg=(j,r)=>[Math.sin(j*pi/17)*r,Math.cos(j*pi/17)*r];
   const uv=([x,z])=>uv4(8,.5+.49*x,.5+.49*z),pt=([x,z])=>J.P(x*4.11,.049,z*4.11);
   const t=.71+.12*trace(),q=[seg(i+.02,t),seg(i+.978,t-.06),seg(i+.978,.98),seg(i+.02,.99)];
   furnQuad(...q.map(pt),vaultArt,q.map(uv),.91)
  }
 }
 // BA02. The towers, high roofs and main structural bays have separate cutaways.
 const buildStart=geometry.length;
 const cutTag=(i,key)=>{for(;i<geometry.length;i++)geometry[i].roofId='ba02-'+key};
 const sites=CASTLE_GROUNDS.ba02={places:[],covers:[]};
 function site(key,name,x,z){
  const id='ba02-'+key;
  c.landmark({id,name:'Castle grounds \u00b7 '+name,short:name,x,z});
  sites.places.push({id,name,x,z});
 }
 const cover=(key,x,z,w,d,h,y=1)=>sites.covers.push({key:'ba02-'+key,x,z,w,d,h,y});
 const tile=(F,u,v,w,d,m,y=.048,t=.95,s=0)=>{
  const Q=(a,b)=>F.P(u+a*w/2,y,v+b*d/2);
  quad(Q(-1,1),Q(1,1),Q(1,-1),Q(-1,-1),m,s?w/s:1,s?d/s:1,t)
 };
 const tau=2*pi,cos=Math.cos,sin=Math.sin;
 const radial=(x,z,a,r)=>frame(x+r*sin(a),z+r*cos(a),a);
 // Tapered drums. Separate masonry courses keep the stone at its original scale.
 function course(x,z,y,r,h,rt,m,k=1,n=16,cap=false){
  const V=(i,y,r)=>[x+sin((i-.5)*tau/n)*r,y,z+cos((i-.5)*tau/n)*r];
  for(let j=0;j<n;j++){
   const A=V(j,y,r),B=V(j+1,y,r),C=V(j+1,y+h,rt),D=V(j,y+h,rt);
   quad(A,B,C,D,m,Math.max(.26,(r+rt)*pi/(2*n)),Math.hypot(h,rt-r)/1.96,k*(.947+.077*wear()));
   if(cap)tri(D,C,[x,y+h,z],m,[D,C,[x,y+h,z]].map(p=>[(p[0]-x)/2,(p[2]-z)/2]),k*.92)
  }
 }
 function lancet(F,u,y,v,w,h,lamp){
  const {B,P,bar}=F, q=w*.5,Z=v+.017,m=lamp?'light':soot;
  B(u,y-.12,v,w+.36,.19,.36,cut,.9);
  B(u,y,v,w,h,.145,soot,.72);
  B(u,y+.055,v+.056,w*.63,h-.058,.08,m,lamp?.83:.53);
  for(let f of [-1,1]){
   B(u+f*q,y,v+.1,.155,h,.22,pale,.78);
   bar([u+f*q,y+h,Z+.065],[u,y+h+w*.65,Z+.065],.16,cut,.94,.2)
  }
  tri(P(u-q,y+h,Z+.053),P(u+q,y+h,Z+.053),P(u,y+h+w*.65,Z+.053),soot,null,.61);
  if(lamp){B(u,y,v+.116,.065,h,.086,iron);B(u,y+h*.63,v+.116,w,.078,.08,iron)}
 }
 // A surviving slate spire and a broken fighting platform share the gate.
 function drum(s){
  const x=2268,z=135.35+s*14.45,roof=s<0,H=roof?15.14:12.48;
  const Q=(...p)=>course(x,z,...p);
  for(let a of [0,pi/4])block(x,z,9.48,6.18,a,'drum');
  block(x,z,6.18,9.48,0,'drum'); block(x,z,6.18,9.48,pi/4,'drum');
  Q(-.13,5.05,1.11,4.78,foot,.84,16,true);
  const start=geometry.length,key=roof?'spire':'battlement';
  Q(.98,4.78,.91,4.19,foot,.98);
  Q(1.89,4.28,.26,4.25,cut,.98);
  Q(2.15,4.17,4.9,4.1,tomb,1.12);
  Q(7.05,4.22,.26,4.2,pale,.88);
  Q(7.31,4.1,H-8.47,4.04,tomb,1.19);
  Q(H-1.16,4.07,.83,4.54,foot,.97);
  Q(H-.33,4.58,.33,4.58,cut,.98,16,true);
  for(let j=0;j<16;j++){
   let a=tau*j/16,F=radial(x,z,a,4.04),{B,bar}=F;
   B(0,H-1.54,.21,.47,1.22,.52,cut,.82);
   if(cos(a)*s<-.68)continue;
   if(j%2===0&&j!==4&&j!==12)lancet(F,0,3.33,.018,.43,1.75,false);
   if(j%2)lancet(F,0,H-4.65,-.02,.71,1.88,j===13||j===3||j===1);
   if(j===4||j===12){
    for(let f of [-1,1])bar([f*.96,10,.02],[f*.96,11.35,.61],.105,iron);
    banner(F,0,11.23,.63,2.84,j===12?6.84:5.01,.82);
   }
   if([14,6,9,15,5,11,2].includes(j))ivy(F,.07,H-.18,.48,2.32,1.7+2.61*wear(),.33);
   if(j%3===0)ivy(F,0,2.06,.2,1.85,1.22,.34);
  }
  if(roof){
   Q(H,4.91,.32,4.94,ash,.87);Q(H+.32,5.02,1.19,3.54,slate,.89);
   Q(H+1.51,3.61,.23,3.46,green,.8);Q(H+1.74,3.47,5.43,.4,slate,1);
   Q(H+7.16,.45,.48,.25,bronze,1.23,8,true);
   cylinder(x,H+7.63,z,.098,2.79,edge,7,.026,1.12);
   for(let j=0;j<8;j++){
    let F=radial(x,z,j*pi/4+pi/16,0);
    F.bar([0,H+1.7,3.43],[0,H+7.19,.39],.091,green,.91);
    if(j%2===0){
     F.B(0,H+.7,3.68,1.42,1.68,.83,ash);
     lancet(F,0,H+.89,4.11,.56,.88,j===6);
     for(let f of [-1,1]){
      const U=(u,v)=>F.P(f*u,H+3.27-u,v);
      quad(U(0,4.44),U(1.08,4.44),U(1.08,2.59),U(0,2.59),slate,.83,1,.84);
     }
     tri(F.P(-.9,H+2.33,4.08),F.P(.9,H+2.33,4.08),F.P(0,H+3.26,4.08),oak,null,.79);
    }
   }
   const flag=(i,b)=>[x+i*.53,H+9.94-b*(1.33-.101*i)+.18*sin(i*1.05)-.085*i,z+.36*sin(.78*i)-.05*b];
   for(let j=0;j<10;j++)quad(flag(j,0),flag(j+1,0),flag(j+1,1),flag(j,1),cloth,.45,.9,1.13);
  }else{
   Q(H,4.51,.66,4.47,stone,.8,16,true);
   for(let j=0;j<16;j++){
    let F=radial(x,z,j*tau/16,4.08);
    const h=j>=9&&j<=12?.13+.33*wear():1.09+.51*wear();
    masonry(F,0,H+.66,0,1.04,h,.88,stone,.89,.16);
    if(h>1.23)F.B(0,H+.66+h,0,1.12,.14,.94,pale,.89);
   }
   const F=frame(x,z,.83);
   F.bar([-2,H+.49,-1],[1.8,H+1.85,.73],.37,ash);
   F.bar([1.21,H+.49,-1.5],[.64,H+2.48,.36],.34,oak);
   F.bar([.66,H+1.42,.38],[3,H+1.82,-1],.27,ash);
  }
  cutTag(start,key);cover(key,x,z,4.82,4.82,H+(roof?6.5:2));
 }
 // The Cartwrights\u2019 Gate. A passage as wide as two passing wagons and
 // their teams, with room for both the curved road and the direct cut.
 {
  const F=frame(2268,135.35,-pi/2),{B,bar,P,hit}=F;
  drum(-1);drum(1);
  const R=8.12,H=4.69,rise=6.13,top=12.35;
  for(let s of [-1,1]){
   let u=s*(R+1.79);
   hit(u,0,3.62,6.14,'gate pier');
   B(u,-.1,0,3.64,1.09,6.24,foot,.83);
   const from=geometry.length;
   B(u,.99,0,3.49,H-1.19,5.98,stone,.83);
   B(u,H-.2,0,3.78,.32,6.31,cut,1.05);
   B(s*10.71,H,0,5.19,top-H,5.86,stone,.83);
   for(let q of [-1,1]){
    B(s*9.19,1,q*3.11,.69,H-1,.63,pale,.89);
    B(s*9.19,H,q*3.11,.6,top-H,.43,cut,.81);
    ivy(F,s*9.27,8.54,q*3.39,1.67,3.5,.18)
   }
   cutTag(from,s<0?'spire':'battlement');
   beacon(...F.at(s*11.63,5.32),1.17);
  }
  const start=geometry.length;
  vault(F,0,0,H,R,rise,.89,6.14);
  for(let s of [-1,1]){
   const semi=(i,z,cap=false)=>{
    let a=i*pi/14;
    return P(s*R*(cos(a)-.37*sin(a)*(1-i/7)),cap?top:H+rise*(.79*sin(a)+.21*i/7)+.15,z)
   };
   for(let i=0;i<7;i++)for(let f of [-1,1]){
    let z=f*2.93;
    const p=[semi(i,z),semi(i+1,z),semi(i+1,z,true),semi(i,z,true)];
    furnQuad(...(s*f>0?p.reverse():p),stone,p.map(([x,y,z])=>[z*.47,y*.46]),.84);
   }
  }
  B(0,top,0,23,.41,6.43,cut);
  for(let s of [-1,1]){
   for(let i=-6;i<=6;i++){
    let u=i*1.55;
    B(u,top-.41,s*3.07,.42,.58,.66,pale,.87);
    if(i===0||i===1)continue;
    const ruined=s>0?i===-5||i===3:i===-3||i===4;
    const h=ruined?.14+.29*wind():.79+.29*wind();
    B(u,top+.86,s*2.84,.87,h,.81,stone,.84+.2*wind());
    if(ruined){
     bar([u-.33,top+.87+h,s*2.84],[u+.23,top+1.1+h,s*2.83],.21,foot,.93,.77)
    }else if(i!==-4)B(u,top+.86+h,s*2.84,.94,.13,.9,cut,.94); 
   }
   B(0,top+.4,s*2.84,21,.51,.85,stone,.86);
   if(s===1){
    trail(F,-5.41,13.29,3.47,5.16,3.35,.41);
    trail(F,-3.97,13.11,3.56,3.42,1.75,.21);
    trail(F,8.09,13.15,3.59,2.91,4.22,-.46);
    thorn(F,-6.23,13.19,2.7,3.28,1.47)
   }else{
    trail(F,.34,13.37,-3.43,4.1,3.63,-.31);
    trail(F,-7.32,13.17,-3.58,3.52,2.13,-.13)
   }
   for(const f of [-1,1])banner(F,f*6.68,12.16,s*3.26,1.46,3.41,.84);
   let plaque=frame(2268-s*3.43,135.35,-pi*.5*s);
   plaque.B(0,10.84,0,2.09,2.81,.21,ash,.92);
   const U=(x,y)=>plaque.P(x,y,.125);
   furnQuad(U(-.97,10.93),U(.97,10.93),U(.97,13.53),U(-.97,13.53),'royalKeepMarchShieldSign');
  }
  for(let i=-11;i<=11;i++){
   let u=i*.66,h=7.69-.066*u-.036*u*u;
   if(i===-8||i===-7||i===5)h+=i===-8?1.19:.48;
   if(i===-9||i===4){bar([u,h+1.18,.69],[u+(i===4?-.25:.31),h-.11,.48],.16,ash,.69);h+=1.18}
   B(u,h,.69,.134,11.48-h,.15,ash,.66);
   F.round(u,h-.52,.69,.019,.53,iron,.161,.89,5);
  }
  for(let y of [8.31,9.15,10.1])B(0,y,.69,15.26,.146,.21,iron);
  ivy(F,4.45,12.58,3.32,3.03,3.23,.33);
  ivy(F,-3.68,12.58,-3.34,3.24,2.04,-.57);
  cutTag(start,'arch');cover('arch',2268,135.35,3.38,9.54,14.16,4.7);
  // A wheel, a pin in the ratchet, and the worn chain hanging at the jamb.
  const G=frame(2267.1,127.83,0);
  G.hit(0,-.32,2.14,.91,'winch');
  for(let j=0;j<12;j++){
   const w=i=>[1.04*cos(i*tau/12),1.49+1.04*sin(i*tau/12),0];
   G.bar(w(j),w(j+1),.164,oak,1.12);
   if(j%2===0)G.bar([0,1.49,0],w(j),.122,ash);
  }
  G.bar([0,1.49,-.94],[0,1.49,.23],.38,iron);
  G.bar([.82,1.63,-.22],[1.42,2.75,.23],.139,bronze,1.18);
  G.B(.88,1.47,0,.42,.29,.28,cloth);
  G.round(1.42,2.62,.24,.24,.18,bronze,.279,.98,7);
  G.round(1.42,2.8,.24,.207,.017,soot,.204,.69,7);
  for(let i=0;i<5;i++)G.bar([-1.78+i*.147,1.54,-.59],[-1.71+i*.147,1.83,-.59],.034,pale,1.27);
  G.bar([-1.82,1.54,-.58],[-1.05,1.84,-.58],.044,pale,1.24);
  G.B(-1.54,.3,-.49,1.18,.59,.77,foot);
  candles(G,-1.54,.9,-.44,'pin',3);
  site('gate','Cartwrights\u2019 Gate',2266.9,130.17);
  rubble(2270,115.45,18,2.6);rubble(2272.2,152.97,21,3.3);
 }
 // The Crown Hearth. Continuous floor, gates at both ends and open side bays.
 // A long table for each side of the road and room between them for a cart.
 {
  const x=2341,z=186.5,F=frame(x,z,pi),{P,B,hit,bar,round}=F;
  const S=stone,M=foot,A=oak,D=ash,linen='royalKeepLinenFoldSign';
  const floor=y=>tile(F,0,0,17.5,28.1,'royalKeepWornFlagSign',y,.82,3.1);
  floor(.059);
  for(let i=-3;i<=3;i++){
   let m=['royalKeepMarchShieldSign','royalKeepMarchSwordSign','royalKeepMarchThornSign'][Math.abs(i)%3];
   tile(F,0,i*3.78,3.68,3.68,m,.072,.78+wear()*.11);
  }
  for(let s of [-1,1]){
   tile(F,2.03*s,0,.28,26.65,M,.076,.79,1.44);
   tile(F,2.22*s,0,.054,26.65,bronze,.076,.92,1.44)
  }
  const sill=(u,v,w,d)=>{
   hit(u,v,w,d,'hall foundation');
   B(u,-.14,v,w,1.08,d,M,.77);B(u,.94,v,w+.042,.15,d+.07,cut,.98)
  };
  const bay=5.6;
  for(let f of [-1,1]){
   const H=frame(x,z-14*f,f===1?pi:0),{P,B,bar}=H;
   for(let s of [-1,1])sill(5.75*s,14*f,5.7,1.09);
   let k=geometry.length,key=f>0?'north':'south';
   for(let s of [-1,1]){
    B(5.8*s,1.09,0,5.78,4.88,.97,S,.85);
    B(5.8*s,5.92,0,5.78,.49,1.19,M,.87);
    B(3.15*s,1.09,.32,.72,5.57,1,cut,.87);
    B(3.13*s,4.46,.34,.92,.26,1.12,pale,.91);
    B(3.05*s,.07,.82,.97,1.41,.96,foot,.78);
    H.hit(3.05*s,.82,.97,.96,'door');
    // The old doors fold back against the inner reveal.
    let J=frame(...H.at(2.93*s,-1.75),H.a+s*1.52);
    for(let a=-3;a<=3;a++)J.B(.342*a,.12,0,.336,3.21+.16*cos(a*.56),.19,A,.74+.17*wear());
    for(let y of [.55,2.67]){
     J.B(0,y,.11,2.28,.184,.077,iron,.84);
     for(let a=-2;a<=2;a++)J.B(a*.41,y+.04,.164,.091,.093,.045,bronze,.9)
    }
    J.hit(0,0,2.39,.21,'door leaf');
    for(let j=0;j<2;j++)lancet(H,(5.29+1.34*j)*s,2.28,.56,.77,2.27,f===1||j===0);
    banner(H,4.13*s,5.82,.62,1.16,3.51,.76);
    ivy(H,7.57*s,6.27,.63,2.29,s>0?2.3:3.91,.36);
   }
   vault(H,0,0,3.74,2.94,2.12,.58,1.18);
   for(let s of [-1,1])for(let j=0;j<7;j++){
    const arc=(i,v,up=false)=>{
     let a=i*pi/14;
     return P(s*2.94*(cos(a)-.37*sin(a)*(1-i/7)),up?6.45:3.86+2.12*(.79*sin(a)+.21*i/7),v);
    };
    for(let w of [-.48,.48])quad(arc(j,w),arc(j+1,w),arc(j+1,w,true),arc(j,w,true),stone,.38,.74,.78);
   }
   B(0,6.35,0,17.52,.49,1.22,D,.76);
   // Carved end trusses, gold spokes, patinated leading and ruby panes.
   for(let side of [-1,1]){
    const wing=side*.45;
    tri(P(-8.78,6.68,wing),P(8.78,6.68,wing),P(0,14.27,wing),D,[[0,0],[9,0],[4.5,3.6]],.86);
    for(let j=-4;j<=4;j++){
     const u=j*1.71;
     B(u,6.62,wing,.16,7.51-.872*Math.abs(u),.24,A,.85);
    }
    for(let s of [-1,1]){
     bar([s*8.8,6.55,wing],[0,14.26,wing],.31,oak,1.04);
     bar([s*6.81,6.7,wing],[s*2.88,10.28,wing],.18,A,.96);
    }
    const pane=(j,r,v=.66)=>P(cos(j*tau/16)*r,9.71+sin(j*tau/16)*r,v*side);
    for(let j=0;j<16;j++){
     const L=(a,b,d,e,m,t)=>quad(pane(j,a,d),pane(j+1,a,d),pane(j+1,b,e),pane(j,b,e),m,.46,.53,t);
     L(2.53,2.31,.56,.85,cut,.92);L(2.31,2.11,.85,.75,bronze,1.1);
     L(2.11,1.88,.75,.71,green,.94);L(1.88,1.76,.71,.76,edge,.9);
     L(1.76,.53,.68,.68,j%2?cloth:green,j%2?1.32:1.25);
     L(.55,.46,.76,.79,edge,1.13);
     tri(pane(j,.49,.76),pane(j+1,.49,.76),pane(0,0,.88),'light',null,.8);
     const line=(a,b)=>[cos(j*tau/16)*a,9.71+sin(j*tau/16)*a,b*side];
     bar(line(.49,.77),line(1.78,.77),.066,bronze,1.35);
     quad(pane(j+.2,1.35,.704),pane(j+.5,1.7,.71),pane(j+.8,1.35,.704),pane(j+.5,.77,.71),j%2?'light':edge,.24,.4,.91);
    }
   }
   cutTag(k,key);cover(key,x,z-14*f,9,.99,13.75);
   for(let s of [-1,1]){
    let [X,Z]=H.at(s*3.07,1.06);
    H.B(s*3.07,.07,1.06,.42,1.41,.46,cut,.88);
    epLightLantern('ba02-doors'+f+'-'+s,X,1.48,Z);
   }
  }
  for(let s of [-1,1]){
   let u=8.5*s;
   for(let i=0;i<5;i++)if(i!==2)sill(u,-11.2+i*bay,1.05,bay);
   for(let j=0;j<=5;j++){
    let v=-14+j*bay;
    hit(8.91*s,v,1.72,1.22,'hall buttress');
    B(8.91*s,-.07,v,1.72,1.28,1.24,M,.88);
   }
   let k=geometry.length,key=s<0?'east':'west';
   for(let j=0;j<=5;j++){
    let v=-14+j*bay;
    B(8.79*s,1.21,v,1.43,3.17,1.01,S,.88);
    B(8.79*s,4.38,v,1.56,.19,1.17,cut);
    B(u,4.57,v,1.02,2.15,.95,S);
    bar([9.25*s,4.59,v],[8.66*s,5.68,v],.54,pale,.83,.87);
    if(j===5)continue;
    let c=v+bay*.5;
    B(u,5.81,c,1.08,.89,bay,D);
    if(j===2){
     for(let q of [-1,1])bar([u,3.89,c+q*2.53],[u,6.05,c+q*.49],.4,A,.92);
     continue;
    }
    B(u,1.09,c,.82,4.72,bay,S,.82);
    B(u,5.58,c,1.07,.29,bay,cut,.86);
    const G=frame(...F.at(8.94*s,c),-s*pi/2);
    for(let d of [-1,1])lancet(G,d*.88,2.06,0,.92,2.44,(j===1&&s<0)||j===3);
    ivy(G,1.91,5.84,.17,1.93,1.62+wear()*3.6,-.48);
    // A dark inner reveal and oak sill facing the tables.
    B(8.01*s,1.83,c,.25,.22,3.29,A,.89);
    for(let d of [-1,1]){
     B(8.07*s,2.04,c+d*.89,.16,2.69,1.02,D,.83);
     B(7.99*s,2.17,c+d*.89,.092,2.34,.68,'light',.71);
     B(7.95*s,3.73,c+d*.89,.14,.14,.88,bronze);
    }
   }
   cutTag(k,key);cover(key,x-u,z,1.18,14.7,6.6);
  }
  // A missing slope above the west table exposes two handmade trusses.
  let top=geometry.length;
  for(let j=0;j<=5;j++){
   let v=-14+bay*j;
   B(0,6.42,v,17.42,.45,.39,D,.82);
   B(0,6.83,v,.37,7.37,.39,A,.9);
   for(let s of [-1,1]){
    bar([s*9.87,5.84,v],[0,14.47,v],.43,D,.9,.45);
    bar([s*7.8,6.5,v],[s*3.6,11,v],.27,A);
    bar([0,7.15,v],[s*4.18,10.08,v],.21,D,.81);
    B(5.4*s,6.81,v,.2,2.72,.28,A);
   }
  }
  for(let s of [-1,1]){
   const W=(a,v)=>P(s*a,14.62-.878*a-.114*sin((v+15)*tau/10),v);
   for(let i=0;i<15;i++){
    const v=-15+2*i;
    for(let j=0;j<3;j++){
     if(s===1&&i>=4&&i<=6&&j>0){
      if(j===1){
       for(let h=0;h<5;h++){
        let z=v+.4*h,r=3.36+wear()*.51+Math.min(2.38,Math.pow((z+4)/3,6)*1.72);
        quad(W(3.32,z),W(r,z),W(r-.17,z+.41),W(3.32,z+.41),slate,.61,.31,.86+.11*wear());
       }
      }
      continue
     }
     let a=j*3.32,b=a+3.35;
     quad(W(a,v),W(b,v),W(b,v+2),W(a,v+2),slate,2.16,1,.87+.084*wear());
    }
    if(s===1&&i>=4&&i<=6){
     for(let d of [0,1])bar([3.28*s,11.64,v+d],[s*(4.23+wear()*1.84),10.44-wear()*.51,v+d-.08],.134,ash);
    }
    if(i%2===0)bar([7.79*s,5.22,v+.78],[9.71*s,5.91,v+.78],.19,D,.86);
   }
   // Carved, shingled eyebrow over each bank of slit windows.
   for(let v of (s>0?[5.63,10.12]:[-9.73,6.02,10.32])){
    let G=frame(...F.at(7.23*s,v),-s*pi/2),{B,bar,P}=G;
    B(0,7.13,0,1.97,2.51,1.65,D,.89);
    tri(P(-.99,9.63,.82),P(.99,9.63,.82),P(0,10.84,.82),oak,null,.88);
    lancet(G,0,7.94,.9,.79,1.13,v>8);
    for(let q of [-1,1]){
     let pt=(u,v)=>P(q*u,10.96-u*1.13,v);
     quad(pt(0,1.17),pt(1.31,1.17),pt(1.31,-3.18),pt(0,-3.18),slate,.91,1.81,.88);
     bar([0,10.93,1.18],[q*1.3,9.48,1.18],.18,green,.86)
    }
   }
   B(9.91*s,5.68,0,.17,.32,30.25,D,.94);
   for(let v of [-12.83,-8.4,3.21,7.03,12.64]){
    let G=frame(...F.at(10.01*s,v),-s*pi/2);
    ivy(G,0,5.91,0,2.36,.75+wear()*1.65,.23);
   }
   for(let j of [-15,15]){
    bar([s*10,5.8,j],[0,14.65,j],.35,green,.95);
    bar([s*10,5.52,j],[0,14.37,j],.14,bronze,1.21);
   }
  }
  B(0,14.39,0,.45,.37,30.8,green,.91);
  for(let v of [-14.92,14.92]){
   round(0,14.75,v,.31,1.33,bronze,.054,1.18,7);
   round(0,15.26,v,.22,.24,edge,.22,1.09,7)
  }
  // The paired brick chimney rises on the same side as the cook hearth.
  B(-5.92,6.48,-7.5,2.44,6.05,2.24,foot,.94);
  B(-5.92,12.53,-7.5,2.59,.38,2.39,cut);
  for(let j of [-1,1]){
   B(-5.92+.62*j,12.91,-7.5,1.01,2.67,1.74,S);
   B(-5.92+.62*j,15.58,-7.5,1.17,.31,1.92,cut);
   B(-5.92+.62*j,15.89,-7.5,.8,.03,1.52,soot,.42)
  }
  cutTag(top,'hall');cover('hall',x,z,10,15,14.1,5.4);
  // The soup hearth sits just off the aisle, between the two nearest braces.
  hit(-6.65,-7.5,2.78,4.82,'hearth');
  B(-6.65,.063,-7.5,2.84,.27,4.8,M,.84);
  B(-7.5,.33,-7.5,1.08,3.09,3.81,soot,.79);
  for(let f of [-1,1]){
   B(-6.61,.33,-7.5+f*1.74,2.62,2.23,.58,S,.78);
   B(-6.64,2.56,-7.5+f*1.74,2.78,.22,.71,cut);
  }
  B(-6.6,2.78,-7.5,2.81,.37,4.24,cut,.9);
  top=geometry.length;
  B(-6.6,3.15,-7.5,2.65,3.49,3.9,foot,.93);
  cutTag(top,'hall');
  epLightFire('ba02-fire',2347.05,194,1.53,{noRing:true,y:.368});
  SKY_LAMPS.push({x:2347.05,z:194,y:1.53,wall:false});
  round(-5.87,1.01,-7.54,.39,.51,iron,.58,.73);
  round(-5.87,1.52,-7.54,.61,.088,bronze,.61);
  round(-5.87,1.61,-7.54,.51,.022,oak,.53,1.16);
  for(let s of [-1,1])bar([-5.87,1.5,-7.54+s*.51],[-5.87,2.78,-7.54],.052,iron);
  // Trestles, a split bench, porridge bowls and a ragged wool runner.
  for(let [u,v,len] of [[-4.89,6.63,7.22],[4.76,6.59,7.31],[4.67,-7.41,7.81]]){
   hit(u,v,3.56,len,'trestle');
   for(let i=-2;i<=2;i++)B(u+i*.31,.96,v,.302,.131,len+(wear()-.5)*.15,A,.89+wear()*.27);
   for(let s of [-1,1]){
    B(u+1.42*s,.49,v,.49,.118,len-.47,A,.91);
    for(let q of [-1,1]){
     let Z=v+q*(len*.5-.78);
     B(u+1.42*s,.079,Z,.39,.42,.24,D);
     bar([u+.62*s,.069,Z],[u+.35*s,.97,Z],.132,D);
    }
   }
   B(u,1.094,v,.72,.018,len,cloth,.82);
   for(let i=-2;i<=2;i++){
    let X=u+(i%2?.45:-.43),Z=v+i*1.35+.25*wear();
    round(X,1.1,Z,.121,.114,A,.229,1.09,8);
    round(X,1.214,Z,.184,.014,soot,.188,.68,8);
    round(X,1.1,Z+.42,.088,.181,bronze,.091,.96,7)
   }
   candles(F,u,1.12,v+1.1,'supper'+u,3);
  }
  for(let i=0;i<7;i++)round(-4.9,1.126,3.89+i*.222,.09,.036,edge,.084,1.32,8);
  // A folded blanket, bread and a torn place cloth break up the rows.
  B(3.36,.612,-6.85,.73,.12,1.76,'royalKeepWoolFoldSign',.86);
  B(3.36,.732,-7.36,.76,.107,.86,linen,.86);
  for(let i=0;i<4;i++)round(4.8+wear()*.18,1.12,5.61+i*.367,.17,.11,oak,.135,1.48,8);
  for(let v of [-9.22,-4.42])candles(F,-6.33,3.157,v,'oven'+v,3);
  site('hall','The Crown Hearth',2338.62,181.66);
  rubble(2352.27,196.6,12,2.97);rubble(2328.9,192.05,19,2.3);
 }
 // Star Court. A compass inlay around a fixed brass armillary. The three
 // bands have different inclinations, widths and radii, with open space between.
 {
  const x=2333,z=101,F=frame(x,z),{P,B,hit,bar,round}=F;
  const point=(i,r,h,n=32)=>P(sin(tau*i/n)*r,h,cos(tau*i/n)*r);
  function band(ra,rb,h,m,t){
   for(let i=0;i<32;i++){
    let q=[point(i,ra,h),point(i,rb,h),point(i+1,rb,h),point(i+1,ra,h)];
    furnQuad(...q,m,q.map(p=>[(p[0]-x)/4,(p[2]-z)/4]),t)
   }
  }
  band(.01,8.71,.044,'royalKeepWornFlagSign',.88);
  band(8.71,9.32,.045,foot,.92);band(9.01,9.1,.049,edge,.95);
  for(let j=0;j<16;j++){
   let a=j*2,T=point(a,j%2?6.36:8.7,.063),D=point(a,1.4,.063);
   for(let s of [-1,1])tri(T,point(a+s,3.78,.063),D,s>0?green:bronze,null,s>0?.92:1.1);
   let G=radial(x,z,j*pi/8,9.01);
   G.B(0,.058,0,j%4?.132:.38,.039,j%4?.51:.97,j%4?bronze:edge,1.08);
  }
  band(3.51,3.63,.072,edge,1.12);
  for(let a of [0,pi/4]){block(x,z,5.21,3.15,a,'dial');block(x,z,3.15,5.21,a,'dial')}
  for(let [h,r,d,t,m,l] of [[.07,2.8,.29,2.76,foot,.8],[.36,2.53,.26,2.5,cut,.96],[.62,2.25,.33,2.14,stone,.7],
    [.95,2.28,.14,2.28,bronze,1.1],[1.09,2.15,.46,1.46,green,1.06],[1.55,1.53,.19,1.46,edge,1.09]])course(x,z,h,r,d,t,m,l,16,true);
  for(let i=0;i<8;i++){
   const G=radial(x,z,i*pi/4,1.33);
   G.bar([0,1.69,0],[0,2.91,1.27],.16,bronze,1.14);
   G.bar([0,2.91,1.27],[0,4.37,1.88],.139,bronze,1.22);
   G.round(0,2.83,1.27,.164,.28,edge,.16,1.03,7);
  }
  const start=geometry.length,Y=5.81;
  round(0,1.71,0,.24,4.23,bronze,.14,1.15);
  // The bronze horizon is supported by eight swept brackets.
  course(x,z,4.23,3.37,.23,3.37,bronze,1.09,32);
  course(x,z,4.16,3.39,.07,3.39,edge,1.22,32);
  for(let i=0;i<16;i++){
   const G=radial(x,z,i*pi/8,3.3);
   G.B(0,4.45,0,.094,.21,.16,edge,1.06)
  }
  function hoop(yaw,angle,R,t,m,M=36){
   const U=[cos(yaw),0,-sin(yaw)],W=[sin(yaw)*cos(angle),sin(angle),cos(yaw)*cos(angle)],N=cross(U,W);
   const pt=(j,r=0,d=0)=>[x,Y,z].map((b,k)=>b+(R+r)*(cos(j*tau/M)*U[k]+sin(j*tau/M)*W[k])+d*N[k]);
   for(let j=0;j<M;j++){
    const g=i=>[pt(i,0,-t),pt(i,0,t),pt(i,-t*.96,t),pt(i,-t*.96,-t)];
    const a=g(j),b=g(j+1);
    for(let i=0;i<4;i++){let q=(i+1)%4;
     quad(a[i],b[i],b[q],a[q],i%2?edge:m,.38,.26,i%2?1.13:.99+.08*sin(j*1.31))
    }
   }
   return pt;
  }
  const outer=hoop(.39,pi/2,4.11,.19,green),orbit=hoop(-.67,.49,3.64,.125,bronze);
  hoop(1.62,1.78,3.16,.122,bronze);hoop(.31,2.46,2.44,.107,green);
  for(let j=0;j<7;j++){
   const [X,H,Z]=orbit(j*36/7);
   const r=(j===0?.34:.221+.051*cos(j*4));
   course(X,Z,H-r,.036,r,r,edge,1.15,8);
   course(X,Z,H,r,r,.036,bronze,1.26,8,true);
  }
  const p1=outer(9),p2=outer(27);
  beam(p2,p1,.11,.11,edge,.94);
  round(0,9.91,0,.38,.33,bronze,.21,1.26,8);
  round(0,10.24,0,.23,1.37,edge,.038,1.11,7);
  // The brass star can be relit. Swap only its centre and rays using a deed flag.
  for(let i=0;i<12;i++){
   let a=i*pi/6,G=radial(x,z,a,0);
   G.bar([0,Y,.61],[0,Y,1.45],.152,bronze,1.28);
   G.bar([0,Y,1.46],[0,Y+.22,1.18],.12,bronze,1.23)
  }
  cutTag(start,'orrery');cover('orrery',x,z,3.89,3.89,10.01,1.64);
  for(let light of [false,true]){
   const b=geometry.length;
   for(let i=0;i<6;i++){
    let a=i*pi/6,b=a+pi/6;
    course(x,z,Y-.98*cos(a),Math.max(.024,.98*sin(a)),.98*(cos(a)-cos(b)),Math.max(.024,.98*sin(b)),light?'light':green,light?1.23:.79,12);
   }
   if(light)for(let i=0;i<12;i++){
    let a=i*pi/6,pt=(a,r)=>P(r*cos(a),Y+r*sin(a),-.03);
    tri(pt(a-.16,.87),pt(a+.16,.87),pt(a,i%2?1.21:1.72),'light',null,1.21,true)
   }
   if(light)for(let j=b;j<geometry.length;j++)geometry[j].unlit=true;
   cutTag(b,light?'lit':'dark');
  }
  const R=12.54,step=pi/7,A=i=>pi+step*i+.09;
  for(let i=-5;i<=5;i++){
   let a=A(i),G=radial(x,z,a,R),{x:X,z:Z}=G;
   const H=i===-5?1.23:i===-4?2.79:i===5?1.68:5.77,key='col'+(i+5);
   let b=geometry.length;
   pier(G,0,0,H,1.35,H<5);
   if(H>5){
    G.B(0,H,0,1.29,1.95,1.38,stone,.87);
    G.B(0,H+1.95,0,1.59,.26,1.61,cut);
    if(i%2===0)G.round(0,H+2.21,0,.81,2.09,green,.052,.92,7);
    if(i===0||i===-3||i===3){
     banner(frame(X,Z,a+pi),0,6.84,.86,1.32,3.92,.81);
     ivy(G,.31,H+1.99,.88,2.35,2.37,.23)
    }
   }
   for(;b<geometry.length;b++)if(geometry[b].v.some(p=>p[1]>1.63))geometry[b].roofId='ba02-'+key;
   cover(key,X,Z,.99,.99,H+2.48);
   if(i>=-3&&i<4){
    let v=A(i+.5),L=radial(x,z,v,R*cos(step/2)),k=geometry.length;
    vault(L,0,0,5.77,R*sin(step/2)-.55,2.58,.58,.96);
    cutTag(k,'bay'+i);cover('bay'+i,L.x,L.z,2.39,2.39,8.91,5.77)
   }
  }
  for(let i of [-1,1]){
   beacon(x+i*5.27,z+9.53,.97);
   rubble(x+i*10.66,z+6.11,17,2.86);
  }
  const K=frame(x,z,0);
  K.B(0,.33,2.57,1.28,.58,.54,foot);
  K.B(0,.91,2.57,1.43,.13,.68,cut,1.03);
  K.B(0,1.04,2.55,.84,.058,.44,green);
  for(let j=-3;j<=3;j++)K.round(j*.113,1.098,2.54,.043,.024,edge,.044,1.16,7);
  site('star','The Star Court',2333,105.6);
 }
 sites.faces=geometry.length-buildStart;
 // Small services abandoned in a hurry. Reuse the existing weathered models,
 // wind and level of detail. No decoration on the road gets a collider.
 function dress(a){
  a.terrain({rect:[2214,78,2408,198],feather:8,note:'BA01 \u00b7 Worn bailey paving and grass'});
  a.groundTint({rect:[2220,86,2402,184],tint:[.98,.95,.94],ramp:17});
  function island(x,z,w,d,layer='cobble',angle=0){
   const F=frame(x,z,angle);
   a.ground({layer,poly:Array.from({length:11},(_,i)=>F.at(w*Math.cos(TAU*i/11),d*Math.sin(TAU*i/11)))});
  }
  // BA07. The pavers at the three bends widen into irregular working
  // yards. The cameos beneath them retain their original story IDs.
  function paving(layer,poly){a.ground({layer,poly})}
  // Each knot carries the half width of the old wheel track. The two
  // edges have a shared join at bends so they don't fade between patches.
  function walk(layer,knots){
   let left,right;
   for(let i=0;i<knots.length;i++){
    const [x,z,r]=knots[i],p=knots[Math.max(0,i-1)],q=knots[Math.min(knots.length-1,i+1)];
    const u=q[0]-p[0],v=q[1]-p[1],f=r/Math.hypot(u,v);
    const L=[x+f*v,z-f*u],R=[x-f*v,z+f*u];
    if(i)paving(layer,[left,L,R,right]);
    left=L;right=R
   }
  }
  const gravel=path=>walk('earth',path),flags=path=>walk('cobble',path);
  // The bridgehead. Two wheels' worth of room beside the awning and a
  // crossing between the watch and the cart shed.
  paving('earth',[[2225.1,139],[2239.72,141.5],[2244.5,147.2],[2240.2,152.58],[2232.94,151.32],[2227.22,147.5]]);
  paving('cobble',[[2228,132.08],[2230.51,125.35],[2238.7,127.97],[2240.8,136.82],[2230.6,137.16]]);
  flags([[2233.9,129.55,2.17],[2232.6,135.42,1.75],[2232.7,139.03,2.42]]);
  gravel([[2233.2,139.4,2.02],[2234.94,143.83,2.44],[2236.54,147.67,2.19]]);
  gravel([[2249.7,143.23,2.05],[2244.93,148.41,1.9],[2243.4,154.7,1.65],[2242,160.52,2.31],[2242,166.4,2.56]]);
  flags([[2241.26,160.41,1.43],[2246.51,160.79,1.54],[2249.82,163.61,2.04]]);
  gravel([[2230.93,145.71,1.61],[2226.74,149.8,1.17],[2224.86,156,1.22],[2223.47,167.73,1.42],[2224.23,177.96,1.68],[2233.12,181.14,2.03]]);
  // Both sides of the gate are worn to stone, except the sheltered sockets.
  paving('cobble',[[2253.71,144.41],[2257.4,136.08],[2266.2,127.44],[2273.4,126.57],
   [2278.1,130.24],[2270.29,142.21],[2260.23,147.27]]);
  for(let z of [120.95,149.8])island(2268,z,6.54,6.72,'earth');
  gravel([[2257.3,122.37,1.67],[2260.59,126.78,1.49],[2263.87,130.35,1.71],[2265.11,135.92,2.05]]);
  // The old north cloister, then through the bell arch to the water stairs.
  flags([[2271.25,132.13,1.89],[2276.08,125.11,1.73],[2281.8,121.23,1.85],[2288.77,117.89,2.28],[2299.46,115.78,3.09]]);
  paving('cobble',[[2290.22,117.62],[2295.71,107.29],[2303.14,107.42],[2307.02,113.45],[2301.03,119.43],[2294.93,121.4]]);
  flags([[2299.58,116.6,2.62],[2299.37,110,1.81],[2299.62,102.94,1.76],[2299.52,96.6,2.35]]);
  flags([[2300.21,114.23,1.41],[2306.83,113.22,1.87],[2312.72,111.81,1.52],[2319.17,109.82,1.84],[2325.37,106.53,1.98]]);
  gravel([[2291.55,119.9,2.11],[2297.29,118.2,2.18],[2299.46,115.12,2.24]]);
  gravel([[2273.13,86.73,2.17],[2280.76,89.75,1.63],[2286.62,90.68,1.5],[2293.22,89.6,1.97]]);
  gravel([[2306,89.6,2.02],[2312.28,88.84,1.51],[2318.47,93.36,1.69],[2322.85,99.44,1.93]]);
  island(2333,101,13.42,13.39);
  flags([[2314.18,136.64,2.35],[2317.17,130.11,1.81],[2323.42,123.3,1.64],[2329.97,118.93,1.32],[2333,111.4,1.61],[2333,106,2.24]]);
  gravel([[2337.16,108.24,1.72],[2341.67,113.44,1.52],[2349.53,112.2,1.5],[2358.8,109.13,1.73],[2368.4,111.21,1.7],[2377.12,115.2,1.91],[2386,118.12,2.59]]);
  gravel([[2331.66,66.3,1.71],[2345.82,65.11,1.51],[2361.86,58.49,1.43],[2378.92,56.61,1.59],[2386,60,1.92]]);
  gravel([[2369.21,135,2.09],[2373.15,130.57,1.89],[2376.62,125.16,1.7],[2380.05,120.9,1.92],[2386,118.42,2.11]]);
  // The last two royal columns frame a single paved landing under the writ.
  flags([[2376.3,135,3.47],[2381.18,135.06,5.94],[2389.55,135,6.11],[2399.64,135,6.88],[2405.15,135.12,5.12]]);
  paving('earth',[[2380.82,140.36],[2388,138.91],[2393.31,143.21],[2390.96,148.81],[2382.05,148.4]]);
  paving('cobble',[[2380.67,129.88],[2383.12,123.36],[2389.41,123.11],[2391.29,129.76]]);
  const asset=(k,x,z,s,r,collide=false,tint=[.92,.93,.98],contact=collide)=>{
   const v=a.place(k,{x,z,scale:s,rot:r,exact:true,wear:.56+.34*rng(),seed:611,collide,contact,tint});
   S.assets++;return v;
  };
  for(let [k,x,z,s,r] of [
   ['handcart_a',2230.03,145.31,1.13,-1.03],['goods_a',2236.85,148.99,.95,-.28],
   ['barrel_a',2234.33,148.97,1.03,.13],['barrel_a',2233.81,148.04,.8,-.5],
   ['trough_town_a',2240.64,150.26,1.04,-.24],
   ['bench_town_b',2307.26,108.13,.88,.251],
   ['bench_town_a',2338.93,162.91,.92,1.57],
   ['fountain_crown_a',2350.98,163.61,1.12,.083],
   ['bench_town_b',2354.98,162.97,.97,1.46],
   ['column_king_a',2379.62,127.92,.97,-1.45],
   ['column_king_a',2380.03,142.95,.91,-1.68]
  ])asset(k,x,z,s,r,true,[.82,.82,.86],true);
  // The original town fountain has no built-in collision of its own.
  block(2350.98,163.61,4.08,4.08,.083,'basin');
  const grove={y:'yew_wildwood_a',Y:'yew_wildwood_b',s:'spruce_wildwood_a',t:'spruce_wildwood_b',
   d:'snag_wildwood_b',b:'snag_wildwood_a',h:'hawthorn_plains_b',o:'oak_wildwood_b',j:'holly_wildwood_a'};
  const open=(x,z,r)=>clearance(x,z)>r&&solids.slice(start).every(q=>{
    let X=x-q.x,Z=z-q.z,C=Math.cos(q.angle),D=Math.sin(q.angle);
    return Math.abs(X*C-Z*D)>q.w+r||Math.abs(X*D+Z*C)>q.d+r
  });
  function bed(x,z,w,d,count,roses=false){
   a.decal(pick(['litter_a','moss_a','moss_b']),{x,z,rot:rng()*TAU,scale:1.52,alpha:.74,tint:.85});
   for(let i=0;i<count;i++){
    let r=Math.sqrt(rng()),ang=TAU*rng(),X=x+r*w*Math.cos(ang),Z=z+r*d*Math.sin(ang);
    if(clearance(X,Z)<.52)continue;
    let k=roses&&i%3===0?'rose_a':i%7===0?'bramble_a':i%4===0?'fern_a':pick(['grass_plains_b','grass_plains_d','grass_plains_a','tuft_wild_a']);
    const s=(k==='bramble_a'?.72:.97)*(.36+.55*rng());
    asset(k,X,Z,s,rng()*TAU,false,roses?[1,.87,.79]:[.88,.88,.83]);
   }
  }
  // The hearse turns south inside the gate. The second arm leads up
  // to the hall court. Ground paint only, preserving the campaign graph.
  gravel([[2277.49,127.55,2.34],[2281.81,134.91,1.97],[2286.54,141.72,1.91],[2292.89,147.32,2.15],[2294.96,154.12,2.41],[2293.29,156.52,2.44]]);
  flags([[2344.74,146.38,2.47],[2343.62,152.23,2.3],[2341.91,157.54,2.07],[2341.14,163.36,2.43],[2341,172.86,2.69]]);
  paving('cobble',[[2341,158.56],[2353.28,158.96],[2356.72,164.14],[2353.71,169.48],[2340.67,168.42]]);
  island(2341,186.5,11.1,19.76);
  for(let z of [172.49,200.53])island(2341,z,7.37,4.59);
  gravel([[2341.14,199.46,2.36],[2340.04,204.48,1.87],[2335.2,210,1.72],[2331.36,213.57,2.01]]);
  gravel([[2312,185.54,1.89],[2321.7,186.18,1.64],[2333.47,186.53,2.12]]);
  gravel([[2350,186.5,2.07],[2360.06,185.5,1.63],[2368.39,181.67,1.4],[2377.26,178.49,1.91],[2380.76,177.24,2.01]]);
  gravel([[2251,181,1.93],[2263,179.5,1.64],[2272.5,182.34,1.37],[2282.85,186.08,1.69],[2289.66,186.19,1.46],[2296.39,182.53,1.64],[2305,177,1.89],[2308.75,175.02,2.11]]);
  gravel([[2242,196,2.09],[2247.91,202.64,1.66],[2258.61,205.94,1.39],[2267.26,202.25,1.24],[2278.33,194.17,1.6],[2287.21,186.93,1.76]]);
  // Footing plants, sheltered yews and old shade trees. No colliders for undergrowth.
  for(let [X,Z,w,d,n,r] of [
   [2267,115.85,5.3,1.72,23],[2263,121.25,1.72,4.9,14,1],[2272,122.65,1.75,4.34,19],
   [2267,154.38,6.6,2.9,23],[2272,149.65,2.1,4.9,18],[2262.7,151.65,2.07,5.66,14],
   [2331.9,179.4,1.84,6.8,17,1],[2331.5,195,1.48,6.71,18],[2350,178.3,1.73,7.1,19],
   [2350.5,194.2,1.59,6.33,18,1],[2347,201.06,3.27,1.38,13],[2334.8,172,3.39,1.49,16,1],
   [2347.79,171.8,2.54,1.57,18,1]
  ])bed(X,Z,w,d,n,r);
  for(let i=-5;i<=5;i++){
   let a=pi+i*pi/7+.09;
   bed(2333+sin(a)*12.64,101+cos(a)*12.64,2.29,1.78,13,i%3===0);
  }
  for(let [X,Z,s,k] of [
   [2263.51,113.33,.84,'t'],[2272.78,114.86,.81,'j'],[2275,161.6,.91,'o'],[2260.9,161,.59,'t'],
   [2314,100,.73,'Y'],[2319,92,.67,'s'],[2321,87,.87,'d'],[2326,83.9,.82,'o'],
   [2332,84,.72,'t'],[2338,84.8,.57,'Y'],[2346.2,91.5,.73,'h'],[2346.4,99.7,.94,'t'],
   [2346.9,108.4,.65,'j'],[2322,112,.53,'h'],[2327.8,174.6,.66,'j'],[2328,180,.58,'s'],
   [2327,197,.67,'Y'],[2333,204.3,.75,'b'],[2352.2,201.1,.8,'o'],[2353.8,193,.92,'s'],
   [2352.6,180.25,.63,'h'],[2351.15,170,.8,'t']
  ]){
   if(!open(X,Z,1.23))continue;
   asset(grove[k],X,Z,s,TAU*wear(),true,[.81,.85,.83]);S.trees++;
   bed(X,Z,2.37,2.64,7);
  }
  for(let [k,X,Z,s,r] of [
   ['barrel_a',2348.02,175.85,1.04,.17],['barrel_a',2347.38,175.06,.86,-.16],
   ['goods_a',2335.13,198.86,1.06,.024],['bench_town_a',2348.2,181.55,.87,-1.57],
   ['handcart_a',2353.61,189.99,1.24,-1.12],['trough_town_a',2333.91,170.32,1.14,.02],
   ['bench_town_b',2323.49,100.18,.98,1.37],['bench_town_a',2338.2,92.68,1.02,.63]
  ])asset(k,X,Z,s,r,true,[.87,.81,.78],true);
  // The two flanks have different silhouettes. Narrow conifers at the
  // bend, older yews around the memorials, bare trunks toward the keep.
  for(let [x,z,size,k] of [
   [2227.11,126.1,.61,'y'],[2225.4,123.71,.6,'s'],[2230.47,123.58,.86,'d'],[2238.52,125.64,.76,'h'],
   [2224,147,.58,'t'],[2228,150,.85,'j'],[2238,156,.83,'o'],[2247.66,154.04,.64,'j'],
   [2245,127,.85,'y'],[2252,123,.64,'s'],[2251,115,.69,'j'],[2253,112,.52,'t'],
   [2256.4,155.02,.83,'Y'],[2266,151,.57,'j'],[2275.82,143.29,.86,'b'],[2282.62,144.21,.56,'y'],
   [2264,113,.63,'h'],[2271,112,.51,'t'],[2273.2,107.1,.62,'s'],[2276.34,114.71,.82,'b'],
   [2285,103,.65,'y'],[2287,100,.56,'t'],[2291.04,103.58,.59,'s'],[2305,103,.48,'t'],
   [2304.49,105.2,.71,'Y'],[2312.08,111.74,.81,'h'],[2315.15,111.43,.77,'b'],[2321.78,117.52,.63,'o'],
   [2304.51,145.36,.55,'h'],[2319.47,151.43,.76,'d'],[2324.3,166.35,.64,'y'],[2326.07,167.53,.54,'s'],
   [2332.3,166.8,.51,'t'],[2349.1,167.8,.64,'s'],[2348.32,168.18,.56,'Y'],[2355.78,167.76,.72,'h'],
   [2340.62,115.11,.73,'d'],[2344.46,116.29,.75,'j'],[2356.4,112.71,.61,'y'],[2357.36,115.72,.78,'b'],
   [2357.23,164.14,.68,'Y'],[2364.11,144.12,.84,'b'],[2376,114,.68,'t'],[2378,120,.56,'y'],
   [2383.18,149.04,.71,'d'],[2391,149,.86,'b'],[2399.91,151.82,.56,'s'],[2400,150,.82,'j'],
   [2393.41,124.36,.77,'d'],[2396.22,119.32,.56,'j'],[2402,116,.8,'b']
  ]){
   if(!open(x,z,1.24))continue;
   asset(grove[k],x,z,size,TAU*rng(),true,[.86,.86,.83]);S.trees++;
   a.decal('bare_b',{x,z,scale:1.9*size,rot:TAU*rng(),alpha:.78,tint:.74});
   bed(x,z,2.64,2.01,6);
  }
  for(let [x,z,w,d,n,b] of [
   [2232.1,127.38,2.2,1.41,14,1],[2235.6,128.09,1.78,1.24,12],[2230.8,146.7,2,1.8,9],
   [2238.7,150.3,2.63,1.6,10],[2249,164.66,3.7,1.25,23,1],[2281.13,115.89,6.4,1.2,18],
   [2278,116.4,2.33,1.64,13],[2295.97,109.74,1.24,3.32,18,1],[2302.56,109.84,1.27,2.76,17],
   [2310.15,108.89,5.3,1.99,24],[2329,162,4.88,1.59,24,1],[2337,162,4.84,1.48,25,1],
   [2317.05,107.11,4.88,2.28,20],[2352.04,165.36,4.84,2.73,19],[2379.86,127.41,2.41,1.44,13],
   [2386.61,124.51,3.5,1.4,16,1],[2386,146.8,4.64,2.2,20],[2395,126,2.6,1.76,10],
   [2402,125,2.01,1.38,12],[2402,144.83,2.02,1.58,14,1]
  ])bed(x,z,w,d,n,b);
  for(const [x,z,w,d] of [[2233.8,126.8,4.5,1.15],[2248,164.8,2,1.6],[2264,126.1,1.52,1.9],
   [2295.75,113.25,1.51,1.47],[2303.1,113.59,2.21,1.22],[2306.42,110.7,2,2.4],[2330,158.4,3.7,.72],
   [2339,159,2.82,.83],[2354.86,165.23,2.72,1],[2383.94,146.24,1.31,1.21],[2388.6,142.2,2.71,.87],
   [2397,127.5,3.11,1.53],[2403.1,142,1.64,1.36]])bed(x,z,w,d,12,x===2339);
  // Discontinuous runs of grit and weeds follow the actual turns.
  for(let i=1;i<main.points.length;i++){
   const [x,z]=main.points[i-1],[X,Z]=main.points[i],L=Math.hypot(X-x,Z-z);
   for(let u=2+rng();u<L;u+=1.78+1.93*rng()){
    const r=pick([-1,1])*(3.4+1.32*rng()),px=x+((X-x)*u-(Z-z)*r)/L,pz=z+((Z-z)*u+(X-x)*r)/L;
    if(px<2221||px>2404)continue;
    a.decal(pick(['pebble_a','wear_a','litter_b','moss_b']),{x:px,z:pz,rot:TAU*rng(),scale:.48+.93*rng(),alpha:.45+.4*rng(),tint:.86});
    if(clearance(px,pz)>.38)asset('grass_plains_d',px,pz,.28+.29*rng(),rng()*TAU);
   }
  }
 }
 if(!DF_ASSETS.zone(c,dress)){
  // Canvas mode keeps the same landmark silhouettes and open approaches.
  tradeCrate(2236.85,148.99,.02,1.73,.93,.86,-.28);
  tradeCask(2234.33,148.97,.02,1);
  for(let [x,z] of [[2227,126],[2238,156],[2256,155],[2273,111],[2285,103],[2304,105],[2324,166],[2348,168],[2352,114],[2357,164],[2381,120],[2400,152]])epCardTree(rng,x,z,1.25,'Yew','ba01');
  cylinder(2350.98,-.09,163.61,2.51,.66,foot,12,2.58,.83);
  cylinder(2350.98,.57,163.61,2.6,.17,cut,12,2.67,.92);
  cylinder(2350.98,.74,163.61,2.35,.025,'gardenWater',12,2.35,.76);
  cylinder(2350.98,.76,163.61,.45,1.38,pale,9,.28,.94);
  block(2350.98,163.61,4.08,4.08,.083,'basin');
 }
 // BA03. The last battery stood above the cistern. Two long flights share
 // the outdoor height sampler, so the companions can take the same stair.
 const addFirst=geometry.length,field=CASTLE_GROUNDS.ba03={places:[]};
 const mark03=(name,short,x,z)=>{
  const id='ba03-'+name;
  field.places.push({id,name:short,x,z});
  c.landmark({id,name:'Castle grounds \u00b7 '+short,short,x,z});
 };
 const part03=(from,id,x,z,w,d,h,bottom=1)=>{
  cutTag(from,'03-'+id);cover('03-'+id,x,z,w,d,h,bottom);
 };
 const aged=localRandom(781893),marble='royalKeepWornFlagSign';
 const nail=(F,u,y,v,r)=>F.round(u,y,v,r,.092,bronze,r*.74,1.18,7);
 {
  const x=2386,z=89,H=6.48,F=frame(x,z),{B,bar,P,hit}=F;
  // Slender retaining walls, broad deck and independent continuous parapets.
  B(0,-.1,0,12.28,1.13,30,foot,.8);
  const wallStart=geometry.length;
  B(0,1.03,0,12,4.9,30,stone,.84);
  B(0,5.93,0,12.26,.36,30,cut,.9);
  B(0,6.29,0,12.5,.169,30,foot,.94);
  tile(F,0,0,12.5,30,marble,H,.89,5.34);
  for(const s of [-1,1]){
   const A=frame(x+s*6.04,z,s*pi/2);
   hit(s*5.97,0,1.08,57.95,'battlement');
   B(s*5.97,H,0,1.07,.61,30.25,stone,.87);
   B(s*5.97,H+.61,0,1.1,.142,30.32,cut,.95);
   // The western fire port leaves a wide gap in the high merlons.
   for(let i=-7;i<=7;i++){
    if(s<0&&(i>=-6&&i<=-2||i===1))continue;
    const v=1.98*i,L=i===5&&s<0?.43:1.02+aged()*.1;
    B(s*5.97,H+.752,v,1.03,L,1.13,stone,.78+.15*aged());
    if(L>.8)B(s*5.97,H+.752+L,v,1.16,.16,1.24,pale,.92)
   }
   for(let i=-3;i<=3;i++){
    let u=i*4.72;
    A.hit(u,.26,1.22,1.19,'wall buttress');
    A.B(u,-.07,.34,1.56,1.12,1.37,foot,.84);
    A.B(u,1.05,.34,1.22,3.4,1.1,stone,.79+.12*aged());
    A.B(u,4.45,.32,1.38,.185,1.23,cut,.94);
    A.bar([u,4.63,.49],[u,5.91,0],.78,pale,.94,1.14);
    if(i!==3)lancet(A,u+2.36,2.3,.018,.49,1.66,i===1||i===-3);
    if(i%2===0)ivy(A,u+.06,5.96,1.04,1.76,2+aged()*2.92,.41);
    if(i===-2||i===2)banner(A,u,5.59,1.07,1.39,3.7,.78)
   }
   for(let i=0;i<28;i++){
    let v=s*(15+(i+.5)*.5),top=H*(28-i)/28;
    // Two offset flags across each worn tread, plus an unbroken kerb.
    const join=1.04*sin(i*1.18);
    for(let m of [-1,1]){
     let center=(m*5.63+join)*.5,w=5.63-m*join;
     B(center,top-.272,v,w-.012,.272,.502,i%5?marble:cut,.82+.155*aged());
    }
    for(let side of [-1,1]){
     B(5.98*side,-.06,v,.99,top+.58,.5,stone,.81);
     B(5.98*side,top+.52,v,1.14,.145,.507,pale,.88);
     if(i%7===0){
      B(5.98*side,top+.67,v,1.08,.96,1.02,stone);
      B(5.98*side,top+1.63,v,1.16,.17,1.14,cut,1.01)
     }
    }
   }
   // Deep masonry behind the stair risers. No inaccessible undercroft.
   for(let i=0;i<7;i++){
    let v=s*(16+i*2);
    B(0,-.15,v,11.4,H*(24-i*4)/28+.175,2.02,foot,.8);
   }
   for(let q of [-1,1]){
    const u=5.98*q,v=29.03*s;
    hit(u,v,1.61,1.74,'stair foot');
    masonry(F,u,-.09,v,1.73,1.42,1.76,foot,.82,.14);
    B(u,1.33,v,1.83,.22,1.88,cut,.95);
    F.round(u,1.55,v,.67,.49,bronze,.41,1,9);
    epLightLantern('ba03-step'+s+'/'+q,x+u,2.04,z+v);
    ivy(F,u,1.41,v+s*.9,1.75,1.4,.29);
   }
  }
  // A sightline from the grass can intersect the rampart from either flank.
  // Approximate each sloped end with four short sections of increasing height.
  part03(wallStart,'battery',x,z,6.36,15,8.55);
  for(let side of [-1,1])for(let i=0;i<4;i++){
   cover('03-battery',x,z+side*(16.75+3.5*i),6.34,1.75,H*(4-i)/4+.73,1)
  }
  // A pair of octagonal beacon towers. One lantern is intact, the other
  // has lost the upper stage, exposing the hearth and split iron hoops.
  for(let q of [-1,1]){
   const X=2395.45,Z=z+q*11.27,r=4.04,K=frame(X,Z),h=q===1?10.27:8.39;
   const Q=(...args)=>course(X,Z,...args);
   for(let a of [0,pi/4]){block(X,Z,7.94,5.6,a,'beacon');block(X,Z,5.6,7.94,a,'beacon')}
   Q(-.17,4.41,1.32,4.09,foot,.88,8,true);
   const k=geometry.length;
   Q(1.15,4.21,.32,4.18,cut,.92,8);
   Q(1.47,4.06,h-2.4,3.88,stone,.92,8);
   Q(h-.93,3.97,.68,4.48,foot,.86,8);
   Q(h-.25,4.48,.32,4.48,pale,.97,8,true);
   Q(h+.07,3.36,.49,3.53,iron,.79,12,true);
   Q(h+.56,3.56,.36,3.56,bronze,.94,12,true);
   Q(h+.92,3.42,.09,3.42,soot,.62,12,true);
   for(let i=0;i<8;i++){
    let a=i*pi/4,J=radial(X,Z,a,3.68);
    if(i!==6)lancet(J,0,h-4.81,0,.92,2.34,i===7||i===1);
    if(i%2===1)ivy(J,.42,h-.11,.62,1.97,3.51,.47);
    let end=q>0?5.53:.48+aged()*1.76;
    J.B(0,h+.07,0,.51,end,.59,iron,.87);
    J.B(0,h+.15,0,.65,.29,.74,bronze);
    if(q>0){
     J.B(0,h+5.05,0,.66,.46,.79,edge,.82);
     for(let s of [-1,1])J.bar([0,h+3.61,0],[1.39*s,h+5.29,-.3],.16,bronze);
    }else J.bar([0,h+end,0],[1.1,h+end+.23,-.12],.14,iron);
   }
   if(q>0){
    Q(h+5.37,4.38,.37,4.45,bronze,.98,8);
    Q(h+5.74,4.5,1.12,2.66,green,.92,8);
    Q(h+6.86,2.78,.24,2.67,edge,.96,8);
    Q(h+7.1,2.67,3.66,.32,green,.94,8);
    Q(h+10.76,.39,1.54,.041,edge,1.21,7);
    for(let i=0;i<8;i++){
     let g=radial(X,Z,(i+.5)*pi/4,0);
     g.bar([0,h+7.03,2.64],[0,h+10.8,.35],.106,bronze,1.06)
    }
   }
   for(let i=0;i<5;i++){
    let a=i*tau/5;
    K.bar([cos(a)*1.89,h+1.12,sin(a)*1.89],[cos(a+.7)*.36,h+2.43,sin(a+.7)*.36],.31,ash,.56)
   }
   epLightFire('ba03-beacon'+q,X,Z,q>0?3.86:2.42,{noRing:true,y:h+1.24});
   SKY_LAMPS.push({x:X,z:Z,y:h+2.23,wall:false});
   part03(k,'beacon'+q,X,Z,4.28,4.29,h+(q>0?10:2.53));
  }
  // The bolt thrower points toward the moat, with the oversized bow
  // permanently at rest. Its bolt has been replaced by a length of rope.
  {
   const mount=geometry.length;
   const A=frame(2384.2,81.9,-1.23),{B,bar,hit,round}=A;
   const h=H+.15;
   hit(0,-.5,5.53,5.14,'ballista carriage');
   round(0,H,0,2.9,.24,iron,2.89,.81,16);
   round(0,h+.09,0,2.7,.34,oak,2.42,.93,16);
   round(0,h+.43,0,2.42,.21,bronze,2.53,.93,16);
   for(let i=0;i<14;i++)nail(A,2.32*cos(i*tau/14),h+.64,2.32*sin(i*tau/14),.084);
   round(0,h+.64,0,.98,1.32,ash,.82,.92,10);
   for(let s of [-1,1]){
    B(s*1.41,h+.64,.09,.35,.4,3.37,ash);
    bar([s*1.41,h+.88,1.49],[s*.41,h+2.41,.66],.34,oak);
    bar([s*1.41,h+.88,-1.37],[s*.41,h+2.16,-.46],.34,oak);
   }
   let k=geometry.length;
   cutTag(mount,'03-battery');
   const Y=v=>h+2.64+.164*v;
   for(let s of [-1,1]){
    bar([.32*s,Y(-3.92),-3.92],[.32*s,Y(4.97),4.97],.39,oak,1.04,.44);
    for(let v of [-3.62,-1.11,.45,2.33,4.51])B(s*.33,Y(v)-.256,v,.48,.51,.2,iron,.95);
    const limb=i=>[s*(.46+i*.92),Y(2.32)+.053*sin(i*.76),2.32-.053*i*i];
    for(let j=0;j<6;j++){
     bar(limb(j),limb(j+1),.53-.048*j,ash,.85,.39-.034*j);
     bar(add(limb(j),[0,.21,0]),add(limb(j+1),[0,.19,0]),.09,bronze,1.07);
     let [a,b,c]=limb(j);B(a,b-.31,c,.197,.62,.62,j===3?rope:iron)
    }
    bar(limb(6),[0,Y(-2.95)+.24,-2.95],.069,rope,1.32);
    round(s*1.08,Y(2.33)-.97,2.33,.52,1.97,rope,.5,1.04,10);
    for(let d of [-1,1])round(s*1.08,Y(2.33)+d*.98-.1,2.33,.66,.2,bronze,.65,.97,10);
   }
   for(let v of [1.97,2.64])for(let offset of [-.62,.62])B(0,Y(v)+offset,v,3.52,.26,.32,ash);
   bar([0,Y(-3.18)+.14,-3.18],[0,Y(4.28)+.14,4.28],.155,rope,1.13);
   bar([-1.29,Y(-3.36),-3.36],[1.29,Y(-3.36),-3.36],.31,oak);
   for(let s of [-1,1])bar([s*1.2,Y(-3.36)-.63,-3.36],[s*1.2,Y(-3.36)+.63,-3.36],.11,bronze);
   part03(k,'bow',2382.6,82.47,4.84,5.68,H+4.8,H+1.94);
  }
  const rack=geometry.length;
  const J=frame(2389.45,98.11,-pi/2);
  J.hit(0,0,5.34,1.81,'rope rack');
  for(let f of [-1,1]){
   J.B(1.75*f,H,0,.39,1.17,1.54,ash);
   for(let s of [-1,1])J.B(1.75*f,H+.69,s*.68,.26,1.13,.25,oak);
  }
  for(let i=0;i<5;i++){
   let y=H+1.16+Math.floor(i/3)*.18,d=i<3?i*.33-.33:(i-3)*.36-.18;
   J.bar([-2.33,y,d],[2.33,y,d],.133,ash);
   J.bar([2.32,y,d],[2.64,y,d],.21,iron);
   J.bar([-2.41,y,d],[-1.79,y,d],.209,cloth)
  }
  for(let i=0;i<5;i++)F.round(2.91,H+i*.098,6.92,.72,.101,rope,.73,.78+.07*i,12);
  F.round(2.91,H+.494,6.92,.36,.012,soot,.33,.62,12);
  cutTag(rack,'03-battery');
  mark03('battery','The Last Battery',2387.74,84.36);
  mark03('lookout','Westward Lookout',2381.86,91.05);
  rubble(2378.44,93.8,15,3.56);rubble(2397.6,106.55,18,3.08);
 }
 // The high watercourse. Every bay spans its own arch, with a channel
 // above the crown and two grassed paths crossing freely beneath.
 {
  const centres=[2246.1,2255.7,2265.3,2275.5,2285.3,2295.1],z=75.3,H=10.88;
  for(let i=0;i<centres.length;i++){
   const X=centres[i],G=frame(X,z),{B,hit}=G;
   const k=geometry.length;
   pier(G,0,0,5.34,1.91);
   B(0,5.34,0,1.81,5.38,2.08,stone,.86);
   for(let s of [-1,1]){
    hit(0,1.51*s,1.14,1.02,'water pier');
    masonry(G,0,-.08,1.51*s,1.24,2.31,1.04,foot,.8,.15);
    B(0,2.23,1.5*s,1.36,.22,1.14,cut,.85);
    G.bar([0,2.44,1.54*s],[0,4.68,.88*s],.86,stone,.84,.95);
    B(0,5.31,1.13*s,1.07,4.7,.39,foot,.79);
    B(0,9.94,1.15*s,1.33,.71,.48,pale,.79);
    if((i+s)%2)ivy(G,.21,10.48,1.51*s,2.41,4.28+aged()*1.94,-.45)
   }
   if(i===0){
    B(0,8.08,0,3.82,3.13,3.85,stone,.98);
    B(0,11.21,0,4.21,.28,4.16,pale,.92);
    G.round(0,11.49,0,2.61,3.73,slate,.24,1,8);
    G.round(0,15.22,0,.32,1.25,edge,.036,1.1,7);
    lancet(G,0,8.31,1.94,.63,1.26,false);
    for(let a of [-1,1])for(let f of [-1,1]){
     hit(a*1.48,f*1.43,1.08,1.07,'intake');
     B(a*1.48,0,f*1.43,1.08,8.36,1.07,stone,.89)
    }
   }
   part03(k,'waterpost'+i,X,z,i?1.28:2.2,2.31,i?H:15.3);
   if(!i)continue;
   const W=X-centres[i-1],a=X-W*.5,L=frame(a,z),{P}=L,b=geometry.length,R=W*.5-.76;
   // Spread the stone courses above the pointed arch.
   vault(L,0,0,5.34,R,4.02,.74,2.38);
   for(let s of [-1,1]){
    function at(j,d,up){
     let t=j*pi/14;
     return P(s*R*(cos(t)-.37*sin(t)*(1-j/7)),up?10.62:5.56+4.02*(.79*sin(t)+.21*j/7),d)
    }
    for(let f of [-1,1])for(let j=0;j<7;j++){
     const v=1.056*f,p=[at(j,v,0),at(j+1,v,0),at(j+1,v,1),at(j,v,1)];
     furnQuad(...p,stone,p.map(t=>[(t[0]-a)*.48,t[1]*.51]),.74+.07*aged());
    }
    L.B(0,10.65,s*1.04,W,.84,.57,stone,.91);
    L.B(0,11.49,s*1.04,W,.14,.77,cut,.9);
    if(i%2)ivy(L,-1.37,11.47,s*1.49,2.88,2.38,-.23);
   }
   L.B(0,10.36,0,W,.49,2.88,cut,.92);
   L.B(0,10.85,0,W,.05,1.63,soot);
   tile(L,0,0,W,1.54,'gardenWater',11.03,1.14,3);
   for(let j=-2;j<=2;j++)L.B(j*1.72,10,0,.48,.41,2.58,foot,.97);
   part03(b,'waterbay'+i,a,z,W*.5,1.57,11.66,5.24)
  }
  // The Queen's Cistern. A scalloped fan and gilt shell above the weir.
  const X=2299.45,F=frame(X,z),{B,hit,P,bar}=F;
  const wall=geometry.length;
  hit(.38,0,8.63,4.28,'weir');
  B(.38,-.12,0,8.64,10.99,4.28,stone,.91);
  B(.38,10.87,0,8.94,.41,4.64,pale,.94);
  B(.38,11.28,0,8.5,.26,4.26,foot,.88);
  const shell=(i,r,d)=>P(cos(i*pi/16)*r,8.48+sin(i*pi/16)*r,d);
  for(let i=0;i<16;i++){
   const seg=(r,l,d,a,m,t)=>quad(shell(i,r,d),shell(i+1,r,d),shell(i+1,l,a),shell(i,l,a),m,.54,1.26,t);
   seg(4.38,3.94,1.97,2.41,cut,.94);
   seg(3.94,3.75,2.41,2.44,bronze,1.12);
   seg(3.75,3.46,2.44,2.3,green,.84);
   seg(3.46,.81,2.33,2.69,i%2?green:bronze,i%2?.96:1.04);
   beam(shell(i,.86,2.7),shell(i,3.47,2.4),.088,.086,edge,1.04);
  }
  for(let s of [-1,1]){
   let u=4.83*s;
   if(s>0)hit(u,0,2.17,3.64,'weir tower');
   B(u,-.07,0,2.21,11.65,3.89,stone,.91);
   B(u,11.58,0,2.57,.32,4.32,cut,.94);
   for(let r of [-1,1]){
    F.round(u,11.89,r*1.16,1.31,2.44,green,.16,1.05,7);
    F.round(u,14.32,r*1.16,.21,.71,bronze,.039,1.2,7)
   }
   for(let d of [0,1]){
    let v=s*(2.88+d*1.89);
    hit(v,2.39,1.24,1.54,'spring pier');
    masonry(F,v,-.07,2.39,1.24,1.65,1.54,foot,.84);
    B(v,1.58,2.39,1.47,.27,1.71,cut,.91);
    F.round(v,1.85,2.39,.56,6.35+d*2.04,pale,.479,.93,9);
    B(v,8.18+d*2.04,2.39,1.21,.31,1.36,cut,.91);
    B(v,8.49+d*2.04,2.39,1.39,.23,1.54,bronze,.89)
   }
   banner(F,s*4.81,10.16,3.12,1.31,4.72,.87);
   ivy(F,s*5.44,11.61,2.22,2.28,3.44,.33*s);
   ivy(F,s*2.7,8.49,3.26,1.82,2.89,-.24*s)
  }
  // Lower lip, stepped catch basin and projecting spillway.
  B(0,7.52,2.57,4.36,.51,2.23,foot,.85);
  B(0,8.03,2.75,4.56,.25,2.32,cut,.98);
  B(0,8.28,2.91,3.9,.17,2.05,bronze,.91);
  for(let j=-3;j<=3;j++){
   let u=j*.51;B(u,7.27,3.09,.31,.27,.74,cut,.91)
  }
  for(let m of [-1,1]){
   F.round(m*2.47,0,5.46,.92,3.49,foot,.74,.92,9);
   F.round(m*2.47,3.49,5.46,.83,.27,pale,.94,1.03,9);
  }
  part03(wall,'weir',X,z+1,6.17,3.18,14.85);
  // The lower walk crosses the water at a narrow, level stone causeway.
  hit(0,5.12,7.8,5.76,'cascade');
  hit(0,10.39,13.28,5.42,'cistern');
  hit(0,17.92,13.28,4.78,'cistern');
  for(let [v,d] of [[10.39,5.42],[17.92,4.78]]){
   B(0,-.14,v,13.33,.31,d,foot,.88);
   tile(F,0,v,12.93,d-.31,'gardenWater',.233,1.26,3.11);
   for(let s of [-1,1]){
    B(6.47*s,.12,v,.48,.28,d+.1,cut,.87);
    B(0,.12,v+d*.5*s,13.35,.28,.44,pale,.89);
   }
  }
  for(let i=-4;i<=4;i++)tile(F,i*1.53,14.318,1.51,2.12,marble,.087,.83+.14*aged(),1.8);
  for(let r of [-1,1]){
   for(let v of [7.9,12.94,15.64,20.29]){
    let y=v===7.9?1.24:.68;
    B(r*6.49,.14,v,.86,y,.87,foot,.93);
    B(r*6.49,y+.14,v,.98,.18,.99,cut,.99);
    F.round(r*6.49,y+.32,v,.38,.38,bronze,.51,1.02);
    if(v===7.9||v===20.29)candles(F,r*6.49,y+.7,v,'water'+r+v,4)
   }
  }
  B(0,.12,5.01,7.76,2.86,5.53,stone,.9);
  B(0,2.98,5.01,8.01,.27,5.78,cut,1.06);
  tile(F,0,5.18,7.47,5.23,'gardenWater',3.28,1.09,2.53);
  // Keep water in the upper bowl. Opening the old sluice sends it
  // through three bronze mouths and out into the lily pools.
  function pour(y,v,dx,drop,w,active){
   const n=10,k=geometry.length;
   const q=(i,j)=>{
    let u=i/12,t=j/n;
    return P((u-.5)*w*(1+.14*t)+.043*sin(u*33+t*5),y-drop*t*t+.03*sin(i*4.04),v+dx*t+.039*sin(u*45+3.5*t))
   };
   for(let i=0;i<12;i++)for(let j=0;j<n;j++){
    let A=q(i,j),D=q(i,j+1),C=q(i+1,j+1),E=q(i+1,j);
    furnQuad(A,D,C,E,'gardenWater',[[i/10,j/12],[i/10,(j+1)/12],[(i+1)/10,(j+1)/12],[(i+1)/10,j/12]],(1.22+.16*sin(i*4.2)+.052*aged())*(j===n-1?1.35:1));
    if(i%3===0||j===n-1)beam(A,D,.027+.02*aged(),.026,pale,1.15+.42*aged())
   }
   for(let i=0;i<42;i++){
    let u=(aged()-.5)*w*1.31,h=y-drop+.077,d=v+dx+aged()*.62;
    F.B(u,h,d,.12+.39*aged(),.018,.027+.055*aged(),i%2?cut:'gardenWater',1.26+.36*aged())
   }
   cutTag(k,active?'flow':'03-weir')
  }
  pour(8.54,3.79,2.06,5.29,3.73,false);
  for(let i of [-1,0,1]){
   let u=2.17*i;
   B(u,1.98,7.87,1.56,.98,.49,foot,.87);
   B(u,2.35,8.17,1.16,.54,.31,bronze,1.04);
   B(u,2.48,8.36,.86,.27,.12,soot,.57);
   if(i===0)pour(2.61,8.39,1.37,2.4,.81,true);
   else{
    let p=geometry.length;
    for(let j=0;j<7;j++)for(let q=0;q<7;q++){
     const V=(n,t)=>F.P(u+(n-3.5)*.119,2.61-2.43*(t/7)**2,8.39+1.22*t/7+.033*sin(n*2.4+t));
     quad(V(j,q),V(j+1,q),V(j+1,q+1),V(j,q+1),'gardenWater',.15,.44,1.29+.39*aged());
    }
    for(let j=0;j<20;j++)B(u+aged()-.5,.25,9.54+aged()*.43,.08+aged()*.2,.03,.038,pale,1.32);
    cutTag(p,'flow')
   }
  }
  // Flat lily pads, creased petals and a worn bronze wheel.
  for(let i=0;i<49;i++){
   let u=(aged()-.5)*10.91,v=i<12?11.29+aged()*.82:16.35+aged()*3.28;
   let g=frame(...F.at(u,v),aged()*tau),r=.11+.25*aged();
   for(let j=0;j<7;j++){
    let Q=t=>g.P(cos(t*pi/4)*r,.251+aged()*.023,sin(t*pi/4)*r);
    tri(Q(j+1),Q(j),g.P(0,.265,0),green,null,.88+.21*aged());
   }
   if(i%4===1)for(let j=0;j<6;j++){
    const a=j*pi/3,Q=k=>g.P(cos(k)*.116,.34+aged()*.12,sin(k)*.116);
    tri(Q(a),Q(a+1),g.P(0,.25,0),i%3?cloth:pale,null,1.31)
   }
  }
  const W=frame(X-5.43,81.8,.22);
  W.hit(0,0,1.68,1.04,'sluice');
  W.B(0,0,-.21,1.71,1.09,1.06,foot,.83);
  W.B(0,1.09,-.21,1.84,.19,1.17,cut,.94);
  W.B(0,1.28,-.23,.36,.76,.51,oak);
  W.bar([0,1.72,-.43],[0,1.72,.56],.21,bronze);
  for(let j=0;j<12;j++){
   let end=i=>[cos(i*pi/6)*.78,1.72+sin(i*pi/6)*.78,.45];
   W.bar(end(j),end(j+1),.126,bronze,1.17);
   if(!(j%2))W.bar([0,1.72,.45],end(j),.078,edge,1.08)
  }
  mark03('cistern','The Queen\u2019s Cistern',2292.13,82.87);
  mark03('crossing','The Lily Walk',2299.45,89.62);
  rubble(2244.73,73.87,20,3.26);
 }
 // The Winter House. A broad, iron-ribbed orangery with a collapsed
 // central bay. The crown of an oak grows through the break.
 {
  const X=2242,Z=181,F=frame(X,Z),{B,P,hit,bar}=F;
  const glass='royalGlass89',G=green;
  tile(F,0,0,18.69,30.12,marble,.048,.84,4.55);
  for(let s of [-1,1]){
   for(let d of [-1,1]){
    let v=9.3*d;
    B(s*9.21,-.13,v,1.04,1.19,11.26,stone,.85);
    B(s*9.21,1.06,v,1.17,.21,11.28,cut,.93);
    hit(s*9.21,v,1.1,11.37,'winter wall');
    B(s*6.12,-.07,d*15,6.43,1.13,1.22,foot,.83);
    B(s*6.12,1.06,d*15,6.46,.21,1.44,cut,.94);
    hit(s*6.12,d*15,6.57,1.32,'winter door');
    // Nursery beds with inlaid rims, narrow brass label stakes.
    let u=s*6.33;
    hit(u,v,2.92,7.7,'nursery bed');
    B(u,.02,v,2.92,.45,7.7,foot,.88);
    B(u,.47,v,2.92,.16,7.72,cut,.97);
    tile(F,u,v,2.65,7.37,'gardenSoil',.644,.83,2.26);
    for(let n of [-1,1]){
     B(u-s*1.19,.54,v+n*2,.075,.77,.08,ash);
     B(u-s*1.19,1.26,v+n*2,.095,.24,.68,bronze,.94);
    }
    for(let j=0;j<5;j++){
     let a=(j-2)*1.38,b=j%2?.38:-.45;
     let k=frame(...F.at(u+b,v+a),j*1.36);
     k.round(0,.64,0,.242,.48,oak,.381,.88,8);
     k.round(0,1.12,0,.414,.107,bronze,.397,.79,8);
     for(let h=0;h<4;h++){
      let V=frame(k.x,k.z,k.a+h*.86),m=1.68+aged()*.45;
      const Q=(u,v)=>V.P(u,v?m:1.15,v*.14);
      quad(Q(-.68,0),Q(.68,0),Q(.68,1),Q(-.68,1),'gardenCanopyRose'+((h+j)%3),1,1,.93+.17*aged());
     }
    }
   }
   let h=geometry.length,key=s>0?'glassE':'glassW';
   for(let j=-5;j<=5;j++){
    let v=j*3;
    if(j===0)continue;
    const A=frame(...F.at(s*9.2,v),s*pi/2);
    if(j%2&&Math.abs(j)>1){
     A.B(0,1.27,0,.72,4.72,.85,stone,.83);
     A.B(0,5.98,0,1.02,.21,1.04,cut,.97);
     A.round(0,6.19,0,.54,1.12,G,.07,.98,7);
     if(aged()<.8)ivy(A,.13,6.19,.56,1.97,2.72,.31)
    }else A.B(0,1.27,0,.15,4.62,.23,iron,.92);
    if(j< -1||j>0&&j<5){
     let G=frame(...F.at(s*9.21,v+1.5),s*pi/2);
     for(let i=0;i<2;i++){
      let a=i===0?-1.5:0,b=a+1.5;
      G.B(a,1.26,0,.089,4.54,.11,bronze);
      if((i+j+5)%7===1||j===1&&s<0)continue;
      const U=(a,h)=>G.P(a,h,0);
      furnQuad(U(a,1.27),U(b,1.27),U(b,5.73),U(a,5.73),glass,undefined,.73+.31*aged())
     }
     if(j%2===0)ivy(G,-.67,5.75,.15,2.11,1.32+aged()*2.49,.13)
    }
   }
   B(s*9.22,5.7,0,.51,.29,30.84,G,.84);
   B(s*9.22,5.95,0,.63,.17,30.88,bronze,.94);
   part03(h,key,X+9.21*s,Z,.72,15.58,6.65);
   for(let q of [-1,1]){
    let v=3.28*q;
    hit(s*9.21,v,1.31,1.09,'garden post');
    B(s*9.21,0,v,1.42,1.29,1.28,foot,.86);
    let n=geometry.length;
    B(s*9.21,1.29,v,.91,4.45,.93,stone);
    bar([s*9.21,4.19,v],[s*9.21,5.85,q*1.67],.195,G);
    cutTag(n,'03-'+key);
   }
  }
  const roof=geometry.length;
  // A curved pitched vault with different crown heights at each end.
  const rib=(s,i,v)=>P(s*(9.22*cos(pi*i/16)+.47*sin(i*pi/8)),6+7.72*sin(pi*i/16)-.61*sin(i*pi/8)+.11*cos(v),v);
  for(let s of [-1,1]){
   for(let j=-5;j<=5;j++){
    if(j===0||j===1&&s===-1)continue;
    let v=j*3;
    for(let i=0;i<8;i++){
     if((Math.abs(j)<=1||j===2&&s===1)&&i>1+Math.round(2*aged()))break;
     beam(rib(s,i,v),rib(s,i+1,v),j%2?.227:.136,j%2?.24:.16,i===0?bronze:G,.93);
     if(j===5)continue;
     if((j===-1||j===0||j===1||j===-2)&&i>1)continue;
     if(j===1&&s<0||j===2&&s===1&&i>2)continue;
     if(aged()<.79){
      let a=rib(s,i,v),b=rib(s,i,v+3),c=rib(s,i+1,v+3),d=rib(s,i+1,v);
      if(aged()<.11)tri(a,b,d,glass,null,.91);
      else furnQuad(a,b,c,d,glass,undefined,.74+.38*aged());
     }
     if(i%2===0||i===7)beam(rib(s,i,v),rib(s,i,v+3),.121,.124,bronze,.88)
    }
   }
   for(let e of [-1,1]){
    let A=frame(X,Z+15*e,e===1?0:pi);
    A.B(s*3.54,1.21,0,1.27,5.02,1.19,stone,.88);
    A.B(s*3.54,6.23,0,1.63,.29,1.49,cut);
    A.B(s*3.54,6.51,0,1.07,2.06,.98,stone,.91);
    A.round(s*3.54,8.57,0,.83,1.78,G,.088,.93,7);
    A.B(s*6.59,1.27,0,4.99,4.43,.47,stone,.79);
    for(let i=0;i<3;i++)lancet(A,s*(5.11+i*1.24),2.18,.27,.8,2.14,(i+e)%2===0);
    A.B(s*6.25,5.7,0,6.24,.43,.84,cut,.93);
    ivy(A,s*7.88,5.96,.56,2.93,1.79+aged()*2,.4*s);
    for(let i=0;i<8;i++){
     let a=rib(s,i,15*e),b=rib(s,i+1,15*e),O=P(0,8.26,e*15);
     beam(O,a,.113,.128,bronze,1.06);
     if(i>1&&i%3!==0)tri(O,a,b,glass,null,.82+.21*aged());
    }
   }
  }
  for(let e of [-1,1]){
   let A=frame(X,Z+15*e,e===1?0:pi);
   vault(A,0,0,4.22,3.01,3.11,.67,1.21);
   for(let i=0;i<12;i++){
    const Q=(j,r,d)=>A.P(cos(j*pi/6)*r,9.45+sin(j*pi/6)*r,d);
    quad(Q(i,1.84,.26),Q(i+1,1.84,.26),Q(i+1,1.62,.36),Q(i,1.62,.36),bronze,.39,.21,1.19);
    tri(Q(i,1.62,.29),Q(i+1,1.62,.29),Q(0,0,.34),i%2?green:cloth,null,1.09);
    beam(Q(i,.29,.39),Q(i,1.62,.39),.078,.078,edge);
    tri(Q(i,.41,.44),Q(i+1,.41,.44),Q(0,0,.52),'light',null,1,true)
   }
   A.round(0,13.63,0,.22,1.48,bronze,.033,1.24,7);
   A.B(0,13.52,-6.02,.34,.45,12.33,green);
  }
  part03(roof,'canopy',X,Z,9.62,15.72,14.3,4.22);
  // Surviving circular bed and weathered compass at the entrance.
  for(let i=0;i<16;i++){
   let a=i*pi/8,g=radial(X,Z,a,3.02);
   g.B(0,.049,0,1.23,.51,.67,foot,.88);
   g.B(0,.56,0,1.31,.14,.73,cut,.9+.14*aged());
   if(i%4===0)g.B(0,.701,0,1.1,.064,.51,bronze,.84);
  }
  F.round(0,.03,0,2.78,.11,'gardenSoil',2.78,.92,16);
  for(let a of [0,pi/4]){block(X,Z,6.6,3.27,a,'winter oak');block(X,Z,3.27,6.6,a,'winter oak')}
  for(let e of [-1,1]){
   tile(F,0,e*10.45,4.12,4.12,'royalKeepMarchThornSign',.064,.84);
   for(let s of [-1,1]){
    B(s*3.57,.05,e*15.65,.95,1.03,1.11,foot,.88);
    B(s*3.57,1.08,e*15.65,1.03,.22,1.17,cut,.91);
    epLightLantern('ba03-garden'+s+'/'+e,X+s*3.57,1.3,Z+e*15.65);
   }
  }
  // A small copper watering can, a long spout and an arched handle.
  F.round(0,.76,-3.12,.227,.48,green,.239,.97,10);
  F.round(0,1.24,-3.12,.262,.055,bronze,.247,1.08,10);
  bar([.129,.9,-3.12],[.547,1.35,-3.12],.093,green);
  for(let i=0;i<6;i++){
   let Q=j=>[-.2-.229*sin(j*pi/6),1.056+.188*cos(j*pi/6),-3.12];
   bar(Q(i),Q(i+1),.052,i===3?cloth:rope)
  }
  for(let i=0;i<58;i++){
   let a=tau*aged(),r=3.46+aged()*3.94;
   box(X+cos(a)*r,.053,Z+sin(a)*r,.11+aged()*.12,.015,.05+aged()*.11,i%4?cloth:pale,.84+.29*aged(),a*6)
  }
  mark03('winter','The Winter House',X,Z-4.74);
  if(!S.assets)epCardTree(aged,X,Z,1.71,'Oak','ba03');
 }
 field.faces=geometry.length-addFirst;
 if(S.assets)DF_ASSETS.zone(c,a=>{
  // Extend the existing ground painter without changing the road graph.
  a.terrain({rect:[2219,47,2403,216],feather:7,note:'BA03 \u00b7 Battery steps, cistern and Winter House'});
  const patch=(x,z,w,d,layer='earth',turn=0)=>{
   const G=frame(x,z,turn);
   a.ground({layer,poly:Array.from({length:14},(_,i)=>G.at(w*cos(i*tau/14),d*sin(i*tau/14)))});
  };
  function put(key,x,z,s,tint=[.82,.85,.8],collide=false){
   a.place(key,{x,z,rot:aged()*tau,scale:s,exact:true,collide,contact:collide,wear:.64,seed:903,tint});
   S.assets++;
  }
  function tuft(x,z,w,d,count,flower=false){
   a.decal('moss_b',{x,z,rot:aged()*tau,scale:1.92,alpha:.73,tint:.83});
   for(let i=0;i<count;i++){
    let a=aged()*tau,r=Math.sqrt(aged()),X=x+cos(a)*w*r,Z=z+sin(a)*d*r;
    if(clearance(X,Z)<.43)continue;
    let k=flower&&i%3===0?'rose_a':i%3===1?'fern_a':i%5===0?'bramble_a':i%2?'grass_plains_d':'tuft_wild_a';
    put(k,X,Z,.37+aged()*.62,flower?[1,.86,.79]:[.79,.87,.78])
   }
  }
  for(let [x,z,w,d] of [[2386,117.7,8.7,6.7],[2386,60,8.4,6.6],[2299,86,13.4,15.9],[2242,181,13.06,20.41],[2242,165,6.24,5.76],[2242,197,5.72,5.7]])patch(x,z,w,d,'cobble');
  put('oak_wildwood_b',2242,181,.89,[1.29,.83,.53],false);
  for(let [x,z,s,k] of [
   [2230,165,.71,'s'],[2226,170,.59,'h'],[2226,189,.79,'s'],[2229,200,.72,'o'],[2236,202,.74,'t'],
   [2254,164,.62,'h'],[2256,171,.72,'o'],[2257,193,.69,'d'],[2261,201,.75,'s'],[2261,203,.61,'t'],
   [2254,187,.41,'h'],[2253,199,.52,'h'],[2274,196,.94,'o'],[2285,190,.63,'h'],
   [2237,74,.8,'s'],[2242,80,.7,'h'],[2252,68,.68,'t'],[2257,79,.66,'h'],[2259,67,.6,'s'],
   [2270,87,.64,'h'],[2288,68,.65,'d'],[2288,80,.47,'h'],[2288,85,.68,'s'],[2284,96,.58,'h'],
   [2298,68,.77,'t'],[2306,69,.91,'s'],[2311,73,.74,'o'],[2309,81,.59,'t'],[2309,94,.54,'h'],
   [2372,56,.66,'s'],[2376.47,64.28,.69,'t'],[2377.34,81.51,.58,'h'],[2372.9,102.3,.77,'s'],[2377,100,.69,'t'],
   [2376,105,.61,'h'],[2394,61,.73,'d'],[2398,69,.92,'t'],[2404,81,.67,'o'],[2402,92,.72,'s'],
   [2404.23,106.73,.69,'h'],[2399,109,.61,'s'],[2376,114,.43,'h']
  ]){
   if(clearance(x,z)<1.5||solids.slice(start).some(q=>Math.abs(q.x-x)<q.w+1.25&&Math.abs(q.z-z)<q.d+1.25))continue;
   put(({s:'spruce_wildwood_a',t:'spruce_wildwood_b',h:'hawthorn_plains_b',d:'snag_wildwood_b',o:'oak_wildwood_b'})[k],x,z,s,[.86,.86,.82],true);S.trees++;
   tuft(x,z,2.18,1.41,4)
  }
  for(let [x,z,w,d,n,f] of [[2242,181,2.72,2.72,23,1],[2232.5,172,1.64,5.8,16,1],[2232,190,1.52,5.63,11],[2252,188,1.41,5.1,17,1],[2252,171,1.67,4.31,13],
    [2236,166,3.46,1.77,17,1],[2248,166,2.83,1.65,19,1],[2248,196,2.91,1.46,13],[2236,196,3.55,1.82,14,1],
    [2292.1,92.9,1.37,3.56,16,1],[2306.91,94,1.3,3.52,16,1],[2292.2,83.7,1.47,4.3,16],[2307,83,1.25,6.23,24,1],
    [2293,77.4,2.64,2.37,19],[2304.7,77.6,3.81,2.42,19],[2295.1,95.97,3.78,1.56,12,1],[2303.3,96.1,3.12,1.43,15],
    [2379.7,80,1.55,7.2,17],[2379.6,91.7,1.57,7.59,22],[2379.4,103.38,1.81,5.43,14],[2379.7,114.1,1.86,3.15,14],
    [2393.2,110.3,1.58,5.18,12],[2399.1,100,2.13,4.05,14],[2398.2,78.7,1.97,3.36,14],[2379,66.6,1.67,4.39,12]
  ])tuft(x,z,w,d,n,!!f);
  for(let x of [2246.1,2255.7,2265.3,2275.5,2285.3])tuft(x,75.3,3.65,3.4,17);
 });

 const start4=geometry.length;
 // Cast iron spikes, riveted chains and copper lanterns. These use the same
 // section keys as the masonry behind them when the view swings round.
 function point4(F,u,h,v,k=1,lean=0){
  const base=F.P(u,h,v),tip=F.P(u+lean,h+.82*k,v);
  const at=i=>F.P(u+.125*k*sin(i*pi/2),h+.26*k,v+.125*k*cos(i*pi/2));
  for(let i=0;i<4;i++){
   tri(base,at(i+1),at(i),bronze,null,.81);
   tri(at(i),at(i+1),tip,iron,null,i%2?1.21:.89)
  }
 }
 function chain4(F,A,B,sag,n=18,w=.082){
  const v=t=>A.map((q,i)=>q*(1-t)+B[i]*t-(i===1?sag*4*t*(1-t):0));
  for(let i=0;i<n;i++){
   const a=v(i/n),b=v((i+1)/n);
   F.bar(a,b,w,i%3===0?bronze:iron,.94,w*1.15);
   if(i%2)F.bar(v((i-.04)/n),v((i+.34)/n),w*1.71,bronze,.83,w*1.42)
  }
 }
 // BA17. Keep the real light positions local to this castle build.
 // World faces store the light index in the packed tint byte. This lets
 // fire, reflected light, mist and coals share the same culling and draw.
 let ba17Count=0;
 function fire4(F,u,h,v,k=1,bound=false,bowl=false){
  const s=geometry.length;
  for(let i=0;i<27;i++)scar();
  const a=wind()*pi,w=.94+wind()*.18,l=.96+wind()*.33;
  if(typeof DF_NEXT!=='undefined'&&DF_NEXT.wanted){
   const [x,y,z]=F.P(u,h,v),slot=ba17Count++,tint=2*(slot+1)/127;
   const table=DF_NEXT.ba17Fires??=new Float32Array(32*4);
   table.set([x,y,z,k],4*slot);
   // Follow existing surfaces within the light radius. Ignore previous
   // cutaways, vegetation and transparent material. Do this once at build.
   const uv17=m=>[[m*4,0],[m*4,0],[m*4,0]],metal17=uv17(1),stone17=uv17(2);
   const radius=(bound?1.31:2.11)*k;
   for(let i=Math.max(first,s-(bound?12000:920));i<s;i++){
    const t=geometry[i];
    const paired=(bound&&t.roofId==='ba02-cryptwall')||(!bowl&&t.roofId==='ba02-13-skip');
    if((t.roofId&&!paired)||t.unlit||t.dfBurn||t.gpuSkip||t.mat===pyre)continue;
    const metal=t.mat===iron||t.mat===bronze||t.mat===edge||t.mat===green||t.mat==='royalKeepForgedSteel';
    if(!metal&&t.mat!==tomb&&t.mat!==stone&&t.mat!==cut&&t.mat!==foot&&t.mat!==pale&&t.mat!==soot&&t.mat!==vaultArt)continue;
    const [A,B,C]=t.v;
    if(Math.min(A[1],B[1],C[1])>y+radius||Math.max(A[1],B[1],C[1])<y-radius)continue;
    const dx=Math.max(0,Math.min(A[0],B[0],C[0])-x,x-Math.max(A[0],B[0],C[0]));
    const dz=Math.max(0,Math.min(A[2],B[2],C[2])-z,z-Math.max(A[2],B[2],C[2]));
    if(dx*dx+dz*dz>radius*radius)continue;
    tri(A,B,C,pyre,metal?metal17:stone17,tint,true)
   }
   const P=(r,ang,up)=>[x+k*r*cos(ang),y+k*up,z+k*r*sin(ang)];
   if(bowl){
    // Split a disk into uneven convex pieces. Inset each rim a little
    // to reveal the hot seams under the broken, pitched clinker.
    const charcoal=localRandom(41701+slot*661),rim=uv17(4),bed=uv17(3);
    const edge17=[],grains17=[];
    for(let i=0;i<18;i++){
     const d=2*pi/18;
     tri(P(0,0,.014),P(.47,(i+1)*d,.014),P(.47,i*d,.014),pyre,bed,tint,true);
     edge17.push([.471*cos(i*d),.471*sin(i*d)]);
     const r=.43*Math.sqrt((i+.22)/18),theta=i*2.4+a+charcoal()*.47;
     grains17.push([r*cos(theta),r*sin(theta)])
    }
    for(const A of grains17){
     let cell=edge17;
     for(const B of grains17){
      if(A===B)continue;
      const dx=B[0]-A[0],dz=B[1]-A[1],plane=((A[0]+B[0])*dx+(A[1]+B[1])*dz)*.5;
      const dist=p=>p[0]*dx+p[1]*dz-plane,next=[];
      let p=cell[cell.length-1],dp=dist(p);
      for(const q of cell){
       const dq=dist(q);
       if((dp>0)!==(dq>0)){
        const a=dp/(dp-dq);
        next.push([p[0]+(q[0]-p[0])*a,p[1]+(q[1]-p[1])*a])
       }
       if(dq<=0)next.push(q);
       p=q;dp=dq
      }
      cell=next
     }
     const inset=.026+.062*charcoal();
     const lip=cell.map(p=>[x+k*(p[0]+inset*(A[0]-p[0])),y+k*(.016+.015*charcoal()),z+k*(p[1]+inset*(A[1]-p[1]))]);
     const peak=[x+k*A[0],y+k*(.044+.083*charcoal()),z+k*A[1]];
     for(let j=0;j<lip.length;j++)tri(lip[(j+1)%lip.length],lip[j],peak,pyre,rim,tint,true)
    }
   }
   // Keep the bounds of every orbiting tongue and spark in the packer.
   function card(m,r,lo,hi){
    const p=(u,v)=>[x+u*k,y+k*v,z];
    furnQuad(p(-r,lo),p(r,lo),p(r,hi),p(-r,hi),pyre,
      [[4*m-1,-1],[4*m+1,-1],[4*m+1,1],[4*m-1,1]],tint,true)
   }
   card(5,1.04,-.36,1.64);
   card(6,.53,-.07,1.36);
   card(7,.67,-.045,1.61);
   card(8,.54,-.07,1.36);
   card(9,.77,.29,1.98);
   for(let i=0;i<6;i++)card(10+i,.62,.12,1.85);
   // Preserve the nine original random draws for the next prop.
   for(let i=0;i<9;i++)wind()
  }else{
   for(let j=0;j<2;j++){
    const rot=a+j*1.53;
    const q=(x,y)=>F.P(u+k*(w*x*cos(rot)+.123*y),h+k*(y*l*(j?.81:1)-.034),v+k*(w*x*sin(rot)-y*y*.11));
    const bl=q(-.58,0),br=q(.58,0),tr=q(.58,1),tl=q(-.58,1);
    furnQuad(bl,br,tr,tl,pyre,j?[[1,1],[0,1],[0,0],[1,0]]:undefined,1,true)
   }
   F.round(u,h-.008*k,v,.24*k,.046*k,soul,.194*k,.98,7);
   for(let i=0;i<3;i++){
    const x=u+(.38*wind()-.12)*k,z=v+(.36*wind()-.21)*k,y=h+k*l*(.58+.62*wind());
    tri(F.P(x-.019*k,y,z),F.P(x+.013*k,y-.006,z+.019*k),F.P(x+.035*k,y+.085*k,z),i?core:soul,null,.96,true)
   }
  }
  if(bound)cutTag(s,'cold')
 }
 function censer(F,u,y,v,k,bound=false){
  const part=(h,w,l,t,m)=>F.round(u,y+h*k,v,w*k,l*k,m,t*k,.97,8);
  part(-.32,.17,.33,.54,iron);part(.01,.55,.13,.56,bronze);
  part(.14,.49,.04,.49,soot);
  for(let i=0;i<6;i++){
   let a=i*pi/3;F.bar([u+.42*k*sin(a),y+.1*k,v+.42*k*cos(a)],[u+.59*k*sin(a),y+.43*k,v+.59*k*cos(a)],.061*k,iron)
  }
  fire4(F,u,y+.174*k,v,k,bound,true)
 }
 function wheel4(F,u,h,v,r,n,spines=10){
  const Q=(i,f,d)=>F.P(u+sin(i*pi/12)*r*f,h+cos(i*pi/12)*r*f,v+d);
  for(let i=0;i<24;i++){
   const uv=t=>uv4(n,.5+.5*sin(t*pi/12),.5-.5*cos(t*pi/12));
   tri(Q(i,1,.07),Q(0,0,.07),Q(i+1,1,.07),vaultArt,[uv(i),uv4(n,.5,.5),uv(i+1)],1.28);
   beam(Q(i,1.024,.061),Q(i+1,1.024,.061),.083*r,.116*r,bronze,.87);
   if(i%2===0)beam(Q(i,1.024,.1),Q(i,1.024,.1+.12*r),.074*r,.07*r,edge,1.03)
  }
  for(let i=0;i<spines;i++){
   let t=i*24/spines,top=Q(t,i%2===0?1.59:1.32,.09);
   tri(Q(t-.74,1,.02),Q(t,1,.17),top,bronze,null,.99);
   tri(Q(t,1,.17),Q(t+.74,1,.02),top,iron,null,1.2)
  }
 }
 function fence4(F,u,v,w,count,loss=0){
  for(let i=0;i<count;i++){
   if(i===loss)continue;
   const x=u+w*(i/(count-1)-.5),h=(i%4===0?1.76:1.47)+.145*scar(),b=.026*(scar()-.5)+(i===loss+1?.26:0);
   F.bar([x,.16,v],[x+b,h,v],.055,iron,.91);
   point4(F,x+b,h-.036,v,i%4===0?.71:.51,b*.24)
  }
  for(let h of [.55,1.25])F.bar([u-w*.5,h,v],[u+w*.5,h-.08,v],.077,iron,1.11)
 }
 function fin4(F,u,y,v,k){
  F.round(u,y,v,.42*k,.26*k,tomb,.43*k,.96,6);
  F.round(u,y+.26*k,v,.48*k,.112*k,bronze,.48*k,.96,6);
  F.round(u,y+.372*k,v,.42*k,1.7*k,'ba04Roof',.054*k,.88,6);
  point4(F,u,y+2*k,v,.63*k);
 }
 // The old royal shutters have been riveted shut with the new lord's seal.
 // The lanterns hang high enough for both the wagons and the walkers.
 {
  for(const dir of [-1,1]){
   const G=frame(2268,135.35,dir*pi/2),{bar,B}=G;
   const p=geometry.length;
   for(let f of [-1,1]){
    chain4(G,[f*9.83,13.61,3.66],[f*1.33,12.4,3.98],2.45,25,.116);
    chain4(G,[f*4.85,10.56,3.84],[f*4.85,6.29,3.73],0,10,.073);
    for(let j of [-1,1])bar([f*4.85,6.57,3.73],[f*4.85+j*.53,5.61,3.73],.055,iron);
    censer(G,f*4.85,5.41,3.73,1.04);
    B(f*9.83,12.29,3.21,.68,.53,1.49,foot,.91);
    B(f*9.83,12.59,3.36,.62,1.41,.76,tomb,.88);
    fin4(G,f*9.83,13.98,3.36,.85);
    B(f*3.7,13.41,2.97,3.7,.19,.53,iron,.81);
    for(let j=0;j<3;j++)point4(G,f*(2.58+1.04*j),13.54,2.97,2.8-.53*j,.11*f);
    const a=geometry.length;
    const I=frame(...G.at(f*9.86,3.33),G.a);
    I.B(0,3.12,0,2.35,6.89,.61,foot,.96);
    relief(I,0,3.21,.32,2.29,6.7,10,1.17);
    for(let r of [-1,1]){
     I.round(1.22*r,3.08,.15,.163,6.91,iron,.141,1.3,6);
     I.bar([r*1.42,9.95,.29],[0,11.62,.29],.19,cut,.9,.29)
    }
    I.B(0,2.84,0,2.94,.33,.98,cut,.93);
    I.B(0,2.64,0,2.6,.21,.79,tomb,.86);
    relief(I,0,.91,.05,2.14,1.71,3,.88);
    cutTag(a,f*dir>0?'spire':'battlement');
   }
   B(0,10.68,3.61,3.05,3.87,.54,tomb,.95);
   B(0,14.44,3.61,3.58,.27,.71,cut,.82);
   wheel4(G,0,12.64,3.91,1.93,2,12);
   for(let f of [-1,1])G.B(f*.42,12.59,4.015,.27,.075,.046,soul,1.16);
   for(let i=p;i<geometry.length;i++)if(!geometry[i].roofId)geometry[i].roofId='ba02-arch'
  }
  for(let f of [-1,1]){
   const h=f===1?13.14:15.14,z=135.35+14.45*f;
   const p=geometry.length;
   for(let j=0;j<12;j++){
    const U=radial(2268,z,j*pi/6,4.31);
    if(j!==9&&j!==3&&j%3!==0){
     U.B(0,2.07,-.2,.68,4.76,.62,tomb,.85);
     U.B(0,6.83,-.06,.88,.23,.81,cut,.84);
     U.bar([0,6.96,.12],[0,7.97,-.39],.53,tomb,.92,.47);
     if(j%2===0)relief(U,0,4.92,.123,.61,.81,2,1.13)
    }
    if(f<0&&j%3===1)fin4(U,0,15.26,.21,1.39);
    if(f>0&&j>=7&&j<=9)U.bar([0,12.74,-.7],[.28,14.29+1.2*scar(),.56],.19,ash,.75);
   }
   if(f>0){
    const G=frame(2268,z);
    for(let s of [-1,1])G.bar([s*1.32,h,-.4],[s*.52,h+2.67,0],.27,iron);
    G.B(0,h+2.64,0,3.77,.27,.26,bronze);
    G.round(0,h+2.76,0,.38,.36,iron,.32,.93,8);
    censer(G,0,h+3.21,0,1.71)
   }
   cutTag(p,f<0?'spire':'battlement')
  }
  tag4('seal','The Empty Crown',2262.8,136.18);
 }
 // The Charnel Court, west of the old south walk. Single open front faces
 // the old guard route. Coffin bays on either side of a three-dimensional
 // hooded mourner, with a broken chapel vault behind the figure.
 {
  const X=2279.85,Z=156.51,F=frame(X,Z,pi/2),{P,B,bar,hit,round}=F;
  const span=9.66;
  for(let j=-4;j<=4;j++)for(let i=0;i<5;i++){
   if(i===4&&scar()<.54)continue;
   let G=frame(...F.at(2.14*j,1.22+2.13*i),F.a+(i>=3?.071:.017)*(scar()-.5));
   slab(G,0,0,2.12,2.11,.026+.007*scar(),scar()<.41?13:5,.79+scar()*.21)
  }
  const wall=geometry.length;
  // Two wall wings are increasingly ruined towards the south.
  for(let f of [-1,1]){
   for(let i=0;i<3;i++){
    let u=f*(3.91+i*2.37),h=i===2&&f<0?2.21:f>0?5.11-.25*i:4.22-.12*i;
    hit(u,0,2.44,2.35,'burial niche');
    B(u,-.12,0,2.35,.96,2.41,foot,.88);
    B(u,.84,-.28,2.34,h-.84,1.39,tomb,.94);
    B(u,.73,.54,2.37,.26,1.45,cut,.86);
    relief(F,u,1,.431,1.92,Math.min(2.68,h-1),3,.85+.14*scar());
    if(h>3.2){
     for(let s of [-1,1]){
      bar([u+s*1.08,3.12,.92],[u,4.14,.92],.17,pale,.81,.37);
      B(u+s*.81,1,.89,.058,2.28,.076,iron,.92);
      B(u+s*.29,1,.89,.062,2.77,.076,iron,1.16)
     }
     B(u,1.81,.921,1.9,.063,.073,bronze,.77);
     B(u,2.9,.921,1.9,.068,.069,bronze,.86);
     B(u,h-.12,-.01,2.44,.22,1.83,cut,.96);
     for(let k=0;k<3;k++){
      let a=u+.7*(k-1);
      if(scar()<.44)continue;
      masonry(F,a,h+.09,.03,.69,.2+.69*scar(),1.55,tomb,.93,.13,.07)
     }
     ivy(F,u+.13,h+.21,1.12,1.81,1.06+scar()*2.74,-.3*f)
    }
   }
   for(let i=0;i<4;i++){
    let u=f*(2.75+i*2.37),h=f>0?5.37-i*.28:i<2?4.61:3.13-(i-2)*1.32;
    masonry(F,u,0,.78,.68,h,1.33,tomb,1,.083);
    B(u,h,.78,.91,.15,1.56,cut,.96);
    if((i+f+1)%2===0&&h>3.5)fin4(F,u,h+.14,.87,1.06);
    B(u,.44,1.19,.84,.69,1.04,foot,.93);
    bar([u,1.1,1.35],[u,2.14,1.09],.48,tomb,1,.48)
   }
  }
  hit(0,-.12,5.74,2.74,'charnel');
  B(0,-.17,-.46,5.46,7.51,1.58,tomb,.77);
  for(let f of [-1,1]){
   B(2.38*f,0,.14,.77,8.55,1.82,foot,.94);
   B(2.38*f,5.01,.46,.94,.24,1.83,cut,.97);
   B(2.38*f,7.39,.25,.97,.41,2.16,cut,.87);
   B(2.38*f,8.55,.13,1.03,.25,2.28,cut,.97);
   fin4(F,2.38*f,8.8,0,1.43);
   banner(F,2.38*f,7.33,1.47,1.22,f===1?3.68:2.84,.95);
   let a=2.09*f;
   round(a,.33,1.08,.58,5.12,cut,.41,.94,8);
   round(a,5.45,1.08,.58,.31,bronze,.59,.88,8);
   round(a,5.76,1.08,.62,.33,tomb,.64,.96,8);
   bar([2.71*f,7.46,-.56],[.06*f,10.17,-.56],.66,tomb,.82,1.41);
   for(let i=0;i<4;i++)B(f*(2.09-i*.6),7.1,-.44,.67,.68+.62*i,1.11,tomb,.92)
  }
  vault(F,0,1.0,6.09,2.09,2.75,.43,.86);
  B(0,9.73,-.47,.85,.48,1.39,cut);
  fin4(F,0,10.21,-.47,1.29);
  // A weathered effigy. Pull the left shoulder lower than the sword arm.
  // A continuous hood lip casts its own shadow over the inset death mask.
  wheel4(F,0,6.65,.66,1.43,11,16);
  B(0,0,1.59,3.71,.79,2.36,foot,.96);
  B(0,.79,1.59,3.93,.23,2.63,pale,1.02);
  hit(0,1.82,3.84,2.32,'mourner');
  const fabric=[
   [1.02,1.65,1.09,1.69,-.02],[1.19,1.67,1.03,1.71,-.03],[1.52,1.51,1.01,1.62,-.08],
   [2.91,1.21,.84,1.61,-.11],[3.87,1.09,.72,1.53,-.01],[4.41,1.19,.68,1.56,.04],
   [5.07,1.57,.82,1.58,0],[5.38,1.29,.78,1.56,-.05],[5.74,.65,.57,1.54,-.02]
  ];
  function fold5(i,j){
   const [h,x,z,v,c]=fabric[i],a=(j%32)*tau/32+.024*sin(i*.93+j%32);
   const b=1+(j%2?-.076:.056)+.038*cos(3*a+.36*i);
   return P(c+x*sin(a)*b,h+(i?.074*sin(a*3-.43*i):0),v+cos(a)*z*b)
  }
  for(let i=0;i<8;i++)for(let j=0;j<32;j++){
   const uv=(a,b)=>[a/20,fabric[b][0]*.31];
   furnQuad(fold5(i,j),fold5(i,j+1),fold5(i+1,j+1),fold5(i+1,j),i===0?bronze:i<3?foot:cut,[uv(j,i),uv(j+1,i),uv(j+1,i+1),uv(j,i+1)],(j%2?.82:1.16)+wind()*.131)
  }
  // A lining of deep stone and a domed face carved from the weathered
  // skull medallion. Keep the cheek bones behind the hood's turned edge.
  round(0,5.26,1.533,.63,1.24,soot,.59,.64,11);
  round(0,6.5,1.72,.641,.76,soot,.056,.43,11);
  const mask5=(x,y)=>P(x*.535-.044*y,6.236-y*.67,2.468-.159*x*x-.188*y*y-.044*y);
  const tex5=(x,y)=>uv4(2,.50+.288*x,.459+.379*y);
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
   const x=i/3-1,y=j/3-1,r=x+1/3,b=y+1/3;
   furnQuad(mask5(x,y),mask5(r,y),mask5(r,b),mask5(x,b),vaultArt,[tex5(x,y),tex5(r,y),tex5(r,b),tex5(x,b)],1.06-.29*Math.abs(x+.1)-.24*Math.abs(y))
  }
  const hem5=[
   [-1.19,5.16,2.31],[-.84,5.52,2.49],[-.73,6.05,2.62],[-.57,6.56,2.69],[-.4,6.84,2.71],[-.15,7.06,2.62],[.09,7.13,2.55],[.36,6.96,2.55],[.56,6.62,2.63],[.66,6.15,2.58],[.82,5.56,2.44],[1.29,5.13,2.31]
  ];
  for(let i=0;i<11;i++){
   const turn=(j,s)=>{
    const [x,h,z]=hem5[j],t=s/5;
    return P(x*(1+.22*sin(pi*t)-.22*t*t)+.12*t,h+.373*sin(pi*t)+.051*t+.044*sin(j+s),z-1.55*t)
   };
   const inside=(j,v)=>{let [x,h,z]=hem5[j];return P(x*.854,h-.14,z-v)};
   for(let j=0;j<5;j++){
    let tint=[1.12,.98,.67,.81,.82][j];
    quad(turn(i,j),turn(i+1,j),turn(i+1,j+1),turn(i,j+1),j===0?cut:tomb,.24,.17,tint)
   }
   quad(turn(i,0),turn(i+1,0),inside(i+1,0),inside(i,0),cut,.19,.083,1.19);
   quad(inside(i,0),inside(i+1,0),inside(i+1,.54),inside(i,.54),foot,.24,.23,.58);
   beam(inside(i,0),inside(i+1,0),.041,.061,bronze,1.21)
  }
  for(let s of [-1,1]){
   const sleeve=[[1.09*s,5.12,1.78,.546],[1.38*s,4.68,2.01,.461],[1.34*s,4.06+s*.096,2.34,.442],[.91*s,4.04+s*.095,2.55,.392],[.52*s,4.13+s*.102,2.75,.359]];
   knot(F,sleeve,9,cut,1.1);
   for(let r=0;r<2;r++){
    let a=.54+r*.17;
    knot(F,[[a*s,4.13+s*.102,2.75-r*.1,.385],[(a+.074)*s,4.11+s*.101,2.71-r*.1,.389]],8,r?foot:bronze,1.12)
   }
   const hand=4.135+.109*s;
   knot(F,[[.5*s,hand,2.77,.234],[.254*s,hand+.034,2.918,.208],[.053*s,hand+.035,2.932,.129]],7,pale,1.12);
   for(let i=0;i<4;i++){
    const y=hand+.135-i*.073;
    bar([.34*s,y,3.014],[.14*s,y+.019,3.117],.066,pale,1.14,.088);
    bar([.14*s,y+.019,3.117],[-.057*s,y-.021,3.056],.067,cut,1.21,.094)
   }
   chain4(F,[s*.57,4.01+s*.116,2.978],[s*2.08,5.42,1.61],.94,12,.069);
   for(let j=0;j<3;j++){
    const a=s*(1.24+.119*j),b=2.26-.081*j;
    knot(F,[[.53*s,5.74,b,.133],[a,5.26,b,.125],[a+.081*s,4.89,b,.076],[1.51*s,4.27,b,.014]],5,cut,1.13-.13*j)
   }
   // Narrow stole, creased against the relief and worn through on the left.
   const q=(j,x)=>P(s*(.19+.11*j+x*.345),3.89-.48*j+(s<0&&j===5?.196*x:0),2.48+.025*j+.013*j*j-.03*x);
   for(let j=0;j<5;j++){
    const u=(k,t)=>uv4(1,.04+k*.44,t/5);
    furnQuad(q(j,0),q(j,1),q(j+1,1),q(j+1,0),vaultArt,[u(0,j),u(1,j),u(1,j+1),u(0,j+1)],1.34);
    beam(q(j,0),q(j+1,0),.048,.048,bronze,1.18)
   }
   ivy(F,s*1.58,2.54,2.51,1.12,1.79,-.34*s)
  }
  // Exposed steel catches a thin line of light down the fuller.
  const S5=(x,y,z)=>P(x,y,2.93+z);
  for(let f of [-1,1]){
   const A=S5(.218*f,3.69,0),T=S5(.139*f,1.61,0),B=S5(0,1.61,.088);
   quad(A,T,B,S5(0,3.69,.116),'royalKeepForgedSteel',.31,1.35,f<0?.92:.59);
   tri(T,B,S5(0,1.14,0),'royalKeepForgedSteel',null,.81);
   knot(F,[[0,3.71,2.95,.119],[.39*f,3.65,2.97,.092],[.84*f,3.51,2.94,.072],[1.02*f,3.61,2.95,.114]],6,bronze,1.29)
  }
  bar([0,3.65,2.91],[0,4.57,2.91],.135,iron,1.19);
  round(0,4.49,2.91,.09,.17,bronze,.24,1.15,7);
  round(0,4.66,2.91,.24,.146,bronze,.18,1.13,7);
  for(let i=0;i<184;i++)scar();
  // The south wall split around this old thorn. Its roots run along the
  // course of the missing bay. The low wood stays inside the existing wall.
  const limbs=[
   [[-7.48,-.17,1.02,1.11],[-7.46,.94,1.11,.87],[-7.72,1.87,.89,.68],[-7.71,2.65,.95,.58],[-7.09,3.71,.78,.51],[-6.97,4.51,.71,.46],[-7.32,5.37,.65,.45],[-7.82,5.91,.67,.38],[-8.11,6.87,.71,.31],[-7.88,7.61,.66,.24],[-8.19,8.41,.49,.2],[-8.1,9.21,.4,.11],[-8.36,9.79,.23,.018]],
   [[-7.26,5.19,.63,.36],[-6.16,5.75,.83,.29],[-5.06,5.82,1.03,.23],[-4.31,6.23,1.09,.19],[-4.06,7.01,.93,.13],[-3.52,7.47,.7,.1],[-3.12,8.22,.57,.024]],
   [[-5.11,5.83,1.03,.17],[-4.38,5.72,1.51,.136],[-3.74,5.95,1.77,.087],[-3.12,5.88,1.63,.021]],
   [[-6.2,5.71,.87,.22],[-5.71,6.29,.78,.16],[-5.63,7.2,.49,.105],[-4.81,7.97,.62,.056],[-4.47,8.72,.61,.012]],
   [[-8.11,6.81,.72,.29],[-9.24,7.04,.77,.23],[-9.88,7.62,.72,.18],[-10.51,7.77,.77,.12],[-11.37,8.66,.46,.019]],
   [[-9.87,7.63,.72,.137],[-9.98,8.54,.86,.105],[-9.62,8.93,1.01,.062],[-9.73,9.7,.88,.016]],
   [[-7.88,7.61,.66,.193],[-7.06,8.3,.51,.132],[-6.24,8.68,.76,.076],[-6.1,9.52,.92,.031],[-5.87,9.81,.92,.009]],
   [[-7.09,8.27,.52,.11],[-6.91,9.23,.25,.077],[-7.28,9.95,.46,.013]],
   [[-7.09,3.71,.78,.28],[-7.8,4.39,1.34,.22],[-8.94,4.68,1.57,.18],[-9.51,5.07,1.66,.127],[-10.01,6.09,1.92,.06],[-10.51,6.29,2.03,.014]],
   [[-8.94,4.68,1.57,.116],[-9.8,4.61,2.15,.096],[-10.29,4.71,2.5,.076],[-11.26,4.42,2.69,.016]],
   [[-7.48,.84,1.24,.47],[-7.02,.34,1.69,.29],[-6.07,.19,1.92,.22],[-5.42,.09,2.3,.093],[-4.41,-.02,2.35,.022]],
   [[-7.51,1.51,1.27,.37],[-7.71,.61,1.51,.32],[-8.18,.21,2.04,.26],[-8.18,.11,2.91,.18],[-8.76,.065,3.71,.077],[-8.48,.001,4.39,.016]],
   [[-7.62,1.6,1.21,.34],[-8.24,.79,1.37,.24],[-8.99,.29,1.54,.17],[-9.43,-.03,1.94,.052]],
   [[-7.63,.73,1.55,.31],[-7.32,.32,2.18,.17],[-6.67,.17,2.83,.14],[-6.67,.07,3.44,.07],[-6.24,.016,3.98,.012]]
  ];
  limbs.forEach((a,i)=>knot(F,a,i===0?9:i===1?6:5,bark,.74+.14*wind()));
  for(let b=1;b<=9;b++){
   const row=limbs[b],N=row.length;
   for(let j=N-3;j<N;j++){
    const [u,h,v]=row[j],k=(j+b)%2?1:-1,y=.39+.68*wind();
    let tip=[u+k*(.54+.55*wind()),h+y,v+wind()-.4,.011];
    knot(F,[[u,h,v,.069],[u+k*.39,h+y*.32,v-.13,.043],[tip[0]-.22*k,h+y*.57,v-.04,.033],tip],4,bark,.68);
    if(j!==N-2)thorn(F,u,h-.09,v,.88+wind()*.92,.64+1.02*wind(),1)
   }
  }
  thorn(F,-7.31,.03,1.72,3.9,1.79);thorn(F,-5.94,.04,1.69,2.32,1.11);
  trail(F,-5.29,5.88,1.22,2.34,2.17,.21);
  trail(F,-9.39,4.83,1.86,2.48,1.69,-.33);
  for(let [u,h,v,d] of [[-9.15,4.8,1.67,1.08],[-6.27,5.71,.98,1.44],[-8.64,6.98,.89,1.88],[-3.96,5.87,1.72,1.13]]){
   bar([u,h,v],[u+.051,h-d,v+.051],.032,rope);
   round(u+.051,h-d-.28,v+.051,.18,.31,bronze,.086,1.12,7);
   round(u+.051,h-d-.31,v+.051,.21,.067,edge,.2,.78,7);
   round(u+.051,h-d-.39,v+.051,.057,.13,iron,.061,1.1,6)
  }
  ribbon(F,-8.64,5.31,1.01,.93,-1);
  ribbon(F,-3.91,4.91,1.81,.65,-1);
  for(let [u,v,w,d] of [[-7,2.24,4.53,2.71],[-3.77,2.34,3.85,1.83],[4.52,2.14,4.44,2.37],[8.12,4.16,2.87,4.38],[8.14,8.53,4.06,2.49]]){
   leaves(F,u,.066,v,w,d,1.03)
  }
  const firstW=geometry.length;
  for(let i=wall;i<firstW;i++){
   const t=geometry[i];if(!t.roofId&&t.v.some(q=>q[1]>1.31))t.roofId='ba02-cryptwall'
  }
  cover('cryptwall',X+.31,Z,2.55,10.21,13.3,1.15);
  // A brass shackle pins one name to the sword. Free just this soldier.
  const jaw=geometry.length;
  for(let s of [-1,1]){
   const x=.273*s;
   const soulEye=(x,y)=>P(x,6.27+y,2.459-.257*x*x);
   quad(soulEye(x-.058,.026),soulEye(x+.05,.041),soulEye(x+.036,-.036),soulEye(x-.044,-.024),soul,.5,.5,.94,true)
  }
  fire4(F,0,4.789,2.91,.893,true);
  cutTag(jaw,'cold');
  // The old hinge stubs still follow the footprints of the doors.
  for(let f of [-1,1]){
   const a=geometry.length;
   for(let j=0;j<3;j++){
    const v=1.28+j*3.74,u=9.74*f,h=f===1?3.1-j*.46:j===0?2.59:1.36;
    const G=frame(...F.at(u,v),F.a+pi/2);
    if(j>0)hit(u,v,1.28,1.33,'chapel fence');
    masonry(F,u,0,v,1.26,h,1.26,tomb,.89,.17);
    B(u,h,v,1.48,.22,1.48,pale,.91);
    if(j===2){
     B(u,h+.21,v,1.12,.31,1.13,bronze,.97);
     censer(F,u,h+.81,v,1.14);
     relief(F,u,.31,v+.638,1,1,2,1.08)
    }else if(j===0||f>0)fin4(F,u,h+.22,v,.78);
    if(j!==2&&!(j===1&&f<0)){
     const W=frame(...F.at(u,v+1.87),F.a+pi/2);
     W.hit(0,0,3.74,.46,'chapel fence');
     W.B(0,-.02,0,3.74,.52,.56,foot,.95);
     fence4(W,0,0,2.67,10,j?2:-1)
    }
   }
   cutTag(a,'aisle'+f);cover('aisle'+f,X+5.04,Z-f*9.74,4.62,.83,4.89,1);
   rubble(...F.at(f*8.67,6.26),13,1.78)
  }
  // The apse opens on to a round inlaid floor with a broad centre lane.
  const L=frame(...F.at(0,6.55),F.a);
  for(let i=0;i<28;i++){
   const V=(j,r,h)=>L.P(sin(tau*j/28)*r,h,cos(tau*j/28)*r);
   const uv=j=>uv4(8,.5+.5*sin(tau*j/28),.5+.5*cos(tau*j/28));
   tri(V(i,3.23,.072),[L.x,.072,L.z],V(i+1,3.23,.072),vaultArt,[uv(i),uv4(8,.5,.5),uv(i+1)],1.19);
   const g=i===15||i===21?.17:0;
   quad(V(i,3.25,.068),V(i+1,3.25,.068),V(i+1,3.76-g,.069),V(i,3.76-g,.069),i%4===2?bronze:cut,.4,.26,.82+scar()*.21)
  }
  const name=geometry.length;
  for(let f of [-1,1])chain4(F,[0,1.34,2.87],[f*1.97,.119,6.68],.3,19,.069);
  for(let i=0;i<6;i++)round(0,.082+i*.014,6.55,.41-i*.049,.018,i%2?bronze:soul,.41-i*.049,1,9);
  cutTag(name,'cold');
  // Leave the fastenings and the weight of the fallen chains on the seal.
  const slack=geometry.length;
  for(let f of [-1,1]){
   const end=f<0?1.32:1.85;
   for(let i=0;i<23;i++){
    const q=j=>[f*(.121+j*.071+.39*sin(j*.38)+.053*cos(j*1.51)),.125+.016*sin(j*1.23),6.64-j*end*.066+.26*cos(j*.63)];
    bar(q(i),q(i+1),.069,i%3?iron:bronze,1.07,i%2?.086:.058)
   }
  }
  round(0,.078,6.55,.391,.031,bronze,.384,1.13,10);
  B(.018,.112,6.57,.073,.012,.69,iron,.83);
  cutTag(slack,'return');

  tag4('court','The Charnel Court',2286.44,156.51);
 }
 // The stone tombs were levered open from within. The oldest has a
 // carving on its displaced lid. Others stand empty with the boards split.
 function tomb4(x,z,a,kind=0){
  const G=frame(x,z,a),{B,P,hit,bar}=G;
  hit(0,0,1.85,3.57,'tomb');
  masonry(G,0,-.16,0,1.91,.41,3.66,foot,.81,.13);
  B(0,.25,0,1.79,.17,3.51,cut,.81);
  B(0,.413,0,1.49,.081,3.24,soot,.6);
  slab(G,0,0,1.42,3.12,.501,kind===1?3:kind===2?6:12,1.02);
  for(let d of [-1,1]){
   B(.798*d,.41,0,.166,.57,3.39,tomb,1.09);
   B(0,.41,d*1.61,1.5,.57,.177,tomb,.93);
   B(.803*d,.974,0,.22,.083,3.4,pale,.91);
   B(0,.973,d*1.61,1.41,.084,.194,pale,.96);
   for(let x of [-.67,0,.67])B(x,.41,d*1.704,.087,.53,.04,cut,.89);
   for(let t of [-1,0,1])B(.878*d,.43,t*1.15,.055,.49,.18,cut,.94);
   if(kind===1||kind===0&&d<0)ivy(G,.37*d,1.12,d*1.83,1.19,.99,-.21*d);
  }
  const H=frame(x,z,a+(kind===1?-.22:kind===2?.31:.022));
  if(kind!==3){
   const L=(s,t,h)=>H.P(s*(kind===2?.75:.914)+(kind===1?.49:0),1.056+h+(kind===2?.072*(1+s):0),1.693*t+(kind===1?-.72:kind===2?-.52:0));
   const side=(i,h)=>L(i>1?1:-1,i===0||i===3?1:-1,h);
   for(let i=0;i<4;i++){
    let j=(i+1)%4;
    quad(side(i,0),side(j,0),side(j,.184),side(i,.184),foot,.96,.099,.94)
   }
   skin(kind===2?10:9,L(-1,1,.184),L(1,1,.184),L(1,-1,.184),L(-1,-1,.184),1.13)
  }else{
   for(let j=0;j<5;j++){
    let i=j*.62-1.28;
    bar([-.89,1.09,i],[j%2===0?.97:.24,j%2===0?1.11:.81,i+scar()*.29],.109,ash,.84,.34)
   }
  }
  if(kind===2){
   // Wedges of splintered wood bear the weight of the shifted lid.
   B(.516,1.047,.94,.56,.161,.247,ash,.81);
   B(.493,1.047,-1.44,.59,.163,.19,ash,.76)
  }
  if(kind!==3&&kind!==2){
   const L=frame(...H.at(kind===1?.43:.11,kind===1?-.58:0),H.a);
   leaves(L,0,1.249,.11,1.46,2.77,.83)
  }
  if(kind===1||kind===3)thorn(G,-.88,.048,1.18,2.05,1.07);
  trail(G,.24,1.06,1.814,1.37,.78,.17);
  rubble(x,z,6,2.34)
 }
 function earth4(x,z,a,open,tall=0,eda=false){
  const F=frame(x,z,a),{B,bar,hit}=F;
  let h=tall?1.61:.82+.43*scar(),lean=scar()*.36-.18;
  hit(0,-1.43,1.03,.53,'grave');
  masonry(F,0,-.14,-1.43,1.13,.41,.68,foot,.81,.12);
  // Fix the footing to the original collision. Above it each marker is
  // built to a different commission. The named one is a watchman's cross.
  // The broken ring and red wool follow the named grave.
  const style=eda?4:x<2290?(z>152?2:tall?1:0):z<149?(x<2308?1:x<2311?3:x<2314?0:2):z<155?(x<2310?2:1):(x<2312?3:x<2316?2:0);
  const base5=-1.43,stick=style===2||eda,rock5=style===3?foot:tomb;
  const R=frame(...F.at(0,base5),a+(trace()-.5)*.16);
  const H=eda?2.43:style===3?.72:style===2?1.38+trace()*.68:style===1?h+.31:h+.05;
  lean=eda?.094:lean*1.94;
  // One beveled block is used even for the timber memorials, as a socket.
  masonry(R,0,.26,0,stick?.67:style===1?.93:.85,stick?.25:H,.39,rock5,.91,.092,stick?.021:lean);
  if(stick){
   const m=eda?cut:ash;
   const armH=H-.31;
   R.bar([0,.48,0],[lean,H+.25,0],eda?.312:.178,m,1.08,eda?.26:.17);
   let mid=lean*(armH-.48)/(H-.23);
   R.bar([mid-.73,armH+lean*.38,0],[mid+.73,armH-lean*.38,0],eda?.241:.151,m,1.02,eda?.238:.133);
   if(eda){
    for(let f of [-1,1]){
     R.B(mid,armH-.19,.091*f,.39,.39,.14,bronze,1.12);
     R.B(.034,.89,.147*f,.59,.149,.041,bronze,1.22);
     R.B(.034,.921,.17*f,.51,.087,.016,edge,.96);
     for(let j=0;j<8;j++)R.B(-.181+j*.06,.929,.181*f,.018,.04+.031*wind(),.012,iron,.73)
    }
    ribbon(R,mid-.49,armH+.05,.149,1.09,-1);
    const halo=j=>R.P(mid+.546*sin(j*pi/8),armH+.546*cos(j*pi/8),-.096);
    for(let j=0;j<16;j++)if(j!==10)beam(halo(j),halo(j+1),.067,.091,bronze,1.14)
   }else{
    for(let j=-1;j<=1;j++)R.bar([mid-.14,armH+.055*j-.063,.116],[mid+.13,armH+.056*j+.051,.115],.041,rope,.76);
    if(lean>.07)ribbon(R,mid+.23,armH+.066,.071,.66)
   }
  }else if(style===1){
   // Arched stones are solid in profile, even when seen from the back.
   const q=(j,f)=>R.P(lean+.445*cos(pi*j/8),H+.242+.421*sin(pi*j/8),.189*f);
   for(let j=0;j<8;j++){
    quad(q(j,-1),q(j+1,-1),q(j+1,1),q(j,1),cut,.19,.23,.96);
    for(let f of [-1,1])tri(q(j,f),q(j+1,f),R.P(lean,H+.24,.19*f),tomb,null,.92)
   }
   for(let s of [-1,1]){
    const G=frame(R.x,R.z,R.a+(s<0?pi:0));
    relief(G,s*lean*.87,H-.19,.21,.646,.652,tall?2:11,1.19)
   }
   if(open)R.B(lean*.85,H+.093,.22,.092,.048,.028,soul,1.16)
  }else if(style===0){
   R.B(lean,H+.227,0,.96,.136,.53,cut,1.02);
   if(tall)for(let s of [-1,1])R.bar([lean+.535*s,H+.36,0],[lean-.031*s,H+.86,0],.179,tomb,1,.39);
   relief(R,lean*.69,.47,.209,.662,H-.29,11,1.07)
  }else{
   R.bar([lean-.374,H+.25,.01],[lean+.169,H+.46,0],.165,tomb,.82,.32);
   R.bar([-.47,.15,.38],[.47,.079,.66],.184,cut,.93,.43)
  }
  slab(F,0,.11,1.31,2.52,.061,open?12:9,open?1.21:.95);
  if(open){
   for(let s of [-1,1]){
    for(let i=0;i<5;i++){
     let u=(.69+scar()*.23)*s,v=-.9+i*.52+scar()*.2;
     const A=frame(...F.at(u,v),a+scar()*.71);
     masonryChip(A,.31+scar()*.41)
    }
    bar([s*.61,.094,-.97],[s*.64,.121,.2+scar()],.097,ash,.83,.12)
   }
   bar([-.57,.11,.19],[.31,.21,.76],.086,ash,.76,.25);
   bar([.03,.11,.948],[.61,.15,1.11],.114,ash,.84,.28)
  }else B(0,-.062,.11,1.37,.118,2.56,foot,.94);
  // A torn lip of earth and a handful of leaning splinters soften each pit.
  if(open){
   for(const f of [-1,1]){
    const rim=(j,side)=>{
     const m=trace();
     return F.P(f*(side===0?.49+.19*m:side===1?.71+.12*m:.88+.17*m),side===0?.064:side===1?.122+.143*m:.019,-1.139+j*.361)
    };
    let prev;
    for(let j=0;j<8;j++){
     const row=[0,1,2].map(k=>rim(j,k));
     if(prev)for(let k of [0,1])quad(prev[k],prev[k+1],row[k+1],row[k],'gardenSoil',.49,.46,.78+trace()*.28);
     prev=row
    }
   }
   if(style===1||style===3)for(let i=0;i<3;i++){
    let v=-.83+.55*i+trace()*.19;
    bar([-.86,.204,v],[.77,.17,v+.44*trace()],.079,i===1?oak:ash,.88,.24+trace()*.13)
   }
   if(eda||style===0){
    const s=eda?1:-1;
    for(let j=0;j<3;j++){
     let v=-.63+j*.21;
     bar([s*.68,.115,v],[s*(.72+.18*trace()),.33+.53*trace(),v+.131],.109,ash,.94,.162)
    }
   }
  }
  leaves(F,.03,.081,.32,2.03,2.72,.89);
  if(!eda||trace()>.4)thorn(F,lean*.32,.221,-1.14,.93+trace()*.98,.39+trace()*.64);
  if(eda){
   // The details revealed here share the existing story flag. A sword
   // set down flat, point to the grave, and the final pair of footprints.
   const b=geometry.length;
   const L=frame(...F.at(.025,.18),F.a-.301),steel='royalKeepForgedSteel';
   L.bar([0,.211,-.52],[0,.21,.75],.064,steel,1.26,.134);
   tri(L.P(-.066,.242,-.51),L.P(.066,.242,-.51),L.P(0,.235,-.841),steel,null,1.24);
   L.bar([-.309,.232,.746],[.309,.232,.746],.072,bronze,1.27,.082);
   L.bar([0,.212,.75],[0,.211,1.15],.097,ash,1.04,.087);
   L.round(0,.16,1.15,.081,.104,edge,.061,1.12,7);
   // The dropped sword rests across the exposed boards.
   L.B(0,.234,.094,.118,.018,1.23,steel,1.26);
   for(let j=0;j<5;j++)print5(...F.at(j%2?.14:-.14,1.74+j*.62),a+pi+(j%2?.13:-.17),1.22,.62);
   cutTag(b,'return')
  }
  shade(x,z,1.33,2.11,.41);
 }
 tomb4(2284.74,151.21,1.36,1);
 tomb4(2286.74,162.23,1.76,0);
 tomb4(2283.42,163.44,1.42,3);
 earth4(2283.22,149.06,1.26,true);
 earth4(2286.18,148.85,1.84,false,true);
 earth4(2284.21,153.41,1.66,true);
 // Low steps, chips and terraced moss along the base of the altar.
 for(let f of [-1,1]){
  const K=frame(2279.85,156.51,pi/2);
  for(let i=1;i<=2;i++){
   let u=f*(i*2.74+.59);
   masonry(K,u,0,1.41,2.65,.21,.81,foot,.79,.18);
   ivy(K,u,1.09,1.68,2.15,.96,f*.3)
  }
  for(let j=0;j<9;j++){
   const Q=frame(...K.at(f*(2.14+scar()*6.81),1.48+scar()*1.1),scar()*tau);
   masonryChip(Q,.13+.38*scar())
  }
 }
 // The old register has three incomplete rows. Its closest graves
 // face the strip of surviving paving from the morgue to the hall.
 for(const [x,z,a,open,tall,named] of [
  [2307.21,145.68,3.13,1,1],[2310.24,145.39,3.26,0,0],[2313.01,145.64,3.09,1,1],[2316.1,145.11,2.97,1,0],
  [2309.52,151.42,.09,0,1],[2311.94,151.67,-.16,1,0],[2314.24,151.51,.06,1,1,true],
  [2307.81,160.48,3.1,1,1],[2310.31,160.04,3.33,1,0],[2312.58,160.32,3.05,1,0]
 ])earth4(x,z,a,open,tall,named);
 tomb4(2315.22,160.48,-.17,2);
 tomb4(2318.28,160.65,.075,1);
 for(let [x,z,a] of [[2306.85,149.08,-.068],[2309.87,163.77,.024],[2318.67,163.68,.032],[2318.03,148.07,.08]]){
  const G=frame(x,z,a);
  G.hit(0,0,4.14,.58,'grave fence');
  G.B(0,-.09,0,4.27,.51,.59,tomb,.86);
  for(let q of [-1,1]){
   G.B(q*2.04,.39,0,.56,1.36,.57,tomb,.99);
   G.B(q*2.04,1.74,0,.74,.13,.78,pale,.89);
   point4(G,2.04*q,1.87,0,.95)
  }
  fence4(G,0,0,3.53,11,4);rubble(x,z,11,2.12);
  if(x<2307){
   // The fence has grown into the trunk at the western end. The wood
   // takes the space of the original pier. One branch has taken the rail.
   const trunk=[
    [[-2.09,-.11,.02,.55],[-2.07,1.49,.016,.334],[-2.16,2.12,0,.306],[-1.91,2.78,-.17,.27],[-2.06,3.44,-.33,.24],[-1.94,4.36,-.24,.207],[-1.53,4.78,.02,.139],[-1.23,5.69,.32,.094],[-1.47,6.27,.45,.041],[-1.22,6.92,.43,.009]],
    [[-2.03,3.39,-.33,.186],[-2.76,3.81,-.14,.175],[-2.97,4.32,-.21,.127],[-3.71,4.74,-.37,.088],[-4.29,4.63,-.42,.021]],
    [[-2.96,4.31,-.21,.108],[-2.94,5.12,-.18,.073],[-3.19,5.54,-.05,.025]],
    [[-1.92,2.77,-.19,.226],[-1.28,3.34,-.44,.16],[-.89,3.31,-.36,.15],[.12,3.76,-.34,.113],[.89,3.96,-.41,.085],[1.42,4.62,-.52,.047],[1.76,4.71,-.59,.011]],
    [[.126,3.74,-.34,.091],[.18,4.38,-.038,.062],[.71,4.94,.06,.017]],
    [[-1.29,5.61,.26,.077],[-.53,5.77,.48,.055],[-.21,6.25,.74,.019]],
    [[-2.04,1.47,.02,.173],[-1.7,.93,.238,.161],[-1.07,.57,.32,.112],[-.47,.177,.42,.09],[.41,.046,.45,.016]],
    [[-2.25,1.06,.19,.192],[-2.56,.35,.25,.151],[-2.74,.21,.88,.109],[-3.29,.041,1.47,.013]]
   ];
   for(let [i,row] of trunk.entries()){
    knot(G,row,i===0?7:4,bark,.68+.21*wind());
    if(i>5)continue;
    for(let j=2;j<row.length;j++){
     const [u,h,v]=row[j];
     if(j>2||i!==0)thorn(G,u,h-.109,v,1.05+wind()*1.31,.52+1.02*wind(),1)
    }
   }
   ribbon(G,-.56,3.53,-.34,1.07,1);
   G.bar([-.55,3.52,-.34],[-.52,2.39,-.37],.033,rope);
   G.round(-.52,2.21,-.37,.147,.21,bronze,.047,1.16,7)
  }
  const end=(x>2317?1:-1);
  for(let j=0;j<2;j++){
   const L=frame(G.x,G.z,G.a+pi*j);
   const f=end*(j?-1:1);
   thorn(L,f*1.36,0,.38,1.56+wind()*1.32,.67+wind()*1.23,1);
   trail(L,-f*1.78,1.71,.38,1.08+wind()*.68,.76+.64*wind(),f*.09);
   leaves(L,-f*1.17,.049,.74,3.17,1.51,.93)
  }

 }
 tag4('ranks','The Broken Ranks',2314.71,154.44);
 // Wind strips the crown of the road. Dense leaf drifts bank up against
 // the verges, in corners behind tombs and under the western arch.
 for(const [j,road] of roads.entries()){
  if(j===3)continue;
  for(let i=1;i<road.points.length;i++){
   const [x,z]=road.points[i-1],[X,Z]=road.points[i],L=Math.hypot(X-x,Z-z),C=(X-x)/L,D=(Z-z)/L;
   for(let t=.5;t<L;t+=(j?4.5:2.73)+scar()*3.1){
    const a=Math.atan2(C,D),q=frame(x+C*t,z+D*t,a);
    if(q.x>2407||q.x<2215)continue;
    for(let k=0;k<(j?1:2);k++){
     const m=(scar()-.5)*2,d=k===0?(m>0?1:-1)*(.46+.59*scar())*road.width*.5:m*2.6;
     const [X,Z]=q.at(d,k*1.13),G=frame(X,Z,a+.91*m),w=.48+scar()*.93,l=.78+scar()*.99;
     const h=.024+scar()*.007,tone=.75+.26*scar();
     for(let i=0;i<16;i++)scar();
     if(!k||trace()<.23)leaves(G,0,h,0,w*(1.14+trace()),l*1.67,tone);
     if(!k)for(let p=0;p<3;p++){
      let [x,z]=q.at(d+scar()-.5,p*.54);
      const s=.16+.29*scar(),depth=.14+.14*scar(),yaw=a+.5*scar();
      if(trace()<.54){
       const R=frame(x,z,yaw),tip=R.P(-s*.1,.044+trace()*.041,0);
       const corner=i=>R.P(s*.67*sin(1.57*i),.018,depth*cos(1.57*i));
       for(let r=0;r<4;r++)tri(corner(r),corner((r+1)%4),tip,r===1?pale:foot,null,.89)
      }
     }
    }
   }
  }
 }
 // Soles and heels are separate. Only one company leaves prints facing
 // back towards the cemetery. They disappear briefly on clean stone.
 function print5(x,z,a,k,t){
  const F=frame(x,z,a),h=.041+trace()*.004;
  const p=(i,j)=>F.P(i*k,h,j*k);
  const sole=[[-.072,-.045],[-.087,.092],[-.061,.174],[.043,.182],[.089,.126],[.072,-.054]];
  for(let j=1;j<5;j++)tri(p(...sole[0]),p(...sole[j]),p(...sole[j+1]),'gardenSoil',null,t);
  quad(p(-.058,-.17),p(.058,-.17),p(.065,-.084),p(-.06,-.087),'gardenSoil',.36,.29,t*.91)
 }
 for(const [x,z,a] of [[2222.4,134.7,1.86],[2234.1,138.8,1.23],[2265.1,136.7,1.9],[2274.2,129.7,2.05],[2288.13,151.7,.21],[2291.5,158.9,.34],[2309.28,156.52,1.66],[2323,143.3,1.09],[2355,141.5,1.87],[2381.6,135.4,1.49],[2396.1,133.9,1.73]]){
  for(let i=0;i<51;i++)scar();
  const R=frame(x,z,a);
  for(let i=-4;i<=5;i++){
   const s=i%2?1:-1;
   if(trace()<.26)continue;
   print5(...R.at(.137*s+.07*trace(),.67*i+.08*trace()),a+s*.11+.081*trace(),1.1,.59+.52*trace())
  }
 }
 for(let [x,z,w,d,n] of [[2286,156.6,6.1,10.86,39],[2313,153,10,10.6,46],[2329.88,160.4,9,4.33,16],[2268,135.3,4.65,7.6,14],[2397,135,3.9,8.6,18],[2243.5,146,7.45,2.78,9],[2239,166,9.1,3.84,14],[2340,172,9,4,15],[2297,92,11.1,7.61,14],[2386,118.52,7.24,2.9,11]]){
  for(let i=0;i<n;i++){
   let a=i*2.399,r=.49+.64*scar(),X=x+w*cos(a)*r,Z=z+d*sin(a)*r;
   let W=.56+.97*scar(),D=.54+1.18*scar(),h=.032+.014*scar(),t=.73+.31*scar();
   for(let i=0;i<16;i++)scar();
   if(trace()<.76)leaves(frame(X,Z,a),0,h,0,1.87*W,2.12*D,t)
  }
 }
 if(S.assets)DF_ASSETS.zone(c,a=>{
  function stain(x,z,w,d){
   a.ground({layer:'earth',poly:Array.from({length:16},(_,i)=>[x+w*cos(tau*i/16),z+d*sin(tau*i/16)])})
  }
  stain(2285,156.4,11.52,12.83);stain(2312.86,152,12.13,12.84);stain(2330.91,161.26,8.5,3.6);
  stain(2396.7,135.2,7.02,10.56);stain(2268,135.3,6.09,13.91);
  const put=(key,x,z,scale,tint=[.76,.68,.58])=>{
   a.place(key,{x,z,scale,rot:tau*scar(),collide:false,exact:true,tint,wear:1,seed:820});S.assets++
  };
  const beds=[[2278,152,2.12,5,18],[2279,162,2,5,14],[2285,146.51,5.91,1.86,27],[2285,165.87,5.69,2.55,32],[2287,151,3.3,2.19,21],
   [2293.68,165.67,3.7,1.75,21],[2309,145.78,5.6,2.41,31],[2315.74,151.48,6.1,2.06,31],[2317,160.92,6.2,3.42,39],
   [2310,162.4,4.84,1.68,26],[2329.4,162.6,7.23,3,24],[2262,124.4,2.4,3,17],[2263,147.2,2.6,3.62,17],
   [2395,126.9,4.03,2.14,23],[2394,143.4,4.63,2.16,27],[2245.5,145.8,3.5,1.62,11],[2225,141.72,3.76,2.11,14]];
  for(const [x,z,w,d,n] of beds){
   a.decal('litter_b',{x,z,scale:3.7,rot:scar()*tau,tint:.84,alpha:.86});
   for(let i=0;i<n;i++){
    const t=i*2.399,r=Math.sqrt(scar()),X=x+w*r*cos(t),Z=z+d*r*sin(t);
    if(clearance(X,Z)<.28)continue;
    put(i%6===0?'bramble_a':i%5===0?'fern_a':i%2?'tuft_wild_a':'grass_plains_d',X,Z,.44+scar()*.66,[.76,.674,.57])
   }
  }
 });
 // The Bone Writ. A ring of fractured stone under the castle's last
 // standards, far enough west of the inner door for the Lich encounter.
 {
  const F=frame(BA15_SEAL.x,BA15_SEAL.z,-pi/2),{B,P,hit,bar}=F;
  const sigil=i=>[.25+.244*sin(i*tau/34),.25+.244*cos(i*tau/34)];
  const pos=(i,r,h)=>P(r*sin(i*tau/34),h,r*cos(i*tau/34));
  for(let i=0;i<34;i++){
   const r=3.5;
   tri(P(0,.053,0),pos(i,r,.053),pos(i+1,r,.053),'ba15Cast',[[.25,.25],sigil(i),sigil(i+1)],1.19);
   if(i%9===2)continue;
   // Worn wedge stones key the seal into the road. Narrow incisions
   // catch the glow along the outer ring.
   const ri=3.478,ro=4.22+.118*sin(i*7.32),h=.065+.012*cos(i*2.79);
   const edge=(j,r,y=h)=>pos(i+j,r,y);
   const lo=.014,b=.987;
   const A=edge(lo,ri),B=edge(b,ri),C=edge(b,ro-.036),D=edge(lo,ro);
   const tone=.84+.11*scar();
   quad(A,B,C,D,i%5?tomb:foot,.334,.372,tone);
   quad(D,C,edge(b,ro-.036,.016),edge(lo,ro,.016),foot,.367,.121,tone*.83);
   quad(edge(lo,ri+.028,h+.002),edge(b,ri+.028,h+.002),edge(b,ri+.083,h+.002),edge(lo,ri+.083,h+.002),bronze,.45,.069,1.16);
   if(i%4===0){
    const p=(k,r)=>edge(k,r,h+.007);
    quad(p(.5,3.566),p(.591,3.847),p(.5,ro-.051),p(.409,3.847),bronze,.27,.48,1.29);
    for(let d of [-1,1]){
     const j=.5+d*.29;
     quad(p(.5,3.653),p(j,3.935),p(j,4.003),p(.5,3.736),soul,.51,.56,.77);
     tri(p(j,3.953),p(.5+d*.126,3.977),p(.5+d*.239,4.08),bronze,null,1.19)
    }
    tri(edge(.456,3.798,h+.009),edge(.55,3.798,h+.009),edge(.5,4.077,h+.009),soul,null,1.03)
   }
  }
  for(let s of [-1,1]){
   const u=6.72*s;
   hit(u,0,2.14,2.23,'writ');
   const A=frame(...F.at(u,0),F.a),b=geometry.length;
   const h=s>0?6.87:5.47;
   masonry(A,0,-.1,0,2.26,.66,2.33,foot,.84,.19);
   A.B(0,.56,0,2.01,.22,2.13,cut,.99);
   A.B(0,.78,0,1.63,h-1,1.46,tomb,1.14);
   for(let i of [-1,1]){
    const W=frame(A.x,A.z,A.a+(i>0?0:pi));
    relief(W,0,1.13,.744,1.44,h-2.49,10,1.16);
    relief(W,0,h-1.31,.75,1.19,1.06,2,1.11);
    W.B(0,1.02,.79,1.71,.14,.25,bronze,.88);
    for(let s of [-1,1])W.B(s*.81,.82,.71,.15,h-.77,.19,cut,.81)
   }
   A.B(0,h-.22,0,1.91,.33,1.92,cut,1.02);
   A.B(0,h+.11,0,2.11,.21,2.14,bronze,.93);
   A.round(0,h+.32,0,.83,.59,tomb,.53,.98);
   censer(A,0,h+1.22,0,1.66);
   for(let l of [-1,1]){
    fin4(A,l*.82,h+.31,.81,.72);
    chain4(A,[l*.71,h-.11,.97],[l*.75,2.19,1.31],.44,18,.093)
   }
   ivy(A,.52,h+.13,1.12,1.43,2.71,.22*s);
   // The old gate watch stacked their weapons here. Two poles survive.
   // Brambles curl from the plinth into the chain and across one face.
   for(let f of [-1,1]){
    thorn(A,f*.93,.07,.42,1.48,1.29+.72*wind());
    leaves(A,.98*f,.064,.73,2.43,2.41,1.07)
   }
   if(s>0){
    const pikes=[[-1.61,-.66,4.74,1.28],[-1.16,-.98,3.37,1.24],[.51,1.13,4.17,1.21]];
    for(let [j,[base,top,H,z]] of pikes.entries()){
     A.bar([base,.04,z+.34],[top,H,z],.094,ash,.87);
     A.bar([top,H,z],[top-.096,H+.22,z],.121,bronze,1.31);
     const U=A.P(top-.096,H+.18,z),T=A.P(top+(top-base)*.14,H+.944,z-.07);
     for(let f of [-1,1]){
      const mid=A.P(top+.148*f,H+.511,z);
      tri(U,mid,T,'royalKeepForgedSteel',null,f===1?.99:.61)
     }
     if(j===0)ribbon(A,top,H-.11,z,1.37,-1)
    }
    const Q=(x,y)=>A.P(-.92+x-y*.23,.903+y,1.94-y*.27-x*x*.451);
    const shield=[[-.78,.54],[-.52,.78],[.13,.88],[.77,.61],[.73,-.16],[.41,-.54],[.22,-.884],[-.31,-.656],[-.67,-.33]];
    const uv=([x,y])=>uv4(0,.5+x*.62,.5-y*.56);
    for(let [i,v] of shield.entries()){
     const w=shield[(i+1)%shield.length];
     tri(Q(...v),Q(...w),Q(0,.11),vaultArt,[uv(v),uv(w),uv([0,.11])],1.19);
     beam(Q(...v),Q(...w),.084,.094,bronze,1.21)
    }
   }else{
    const roots=[
     [[-.53,.035,1.68,.066],[-.91,.36,1.42,.203],[-.98,1.04,1.07,.177],[-.69,1.68,.96,.157],[-.83,2.24,1.06,.144],[-.56,3.04,1.17,.089],[-.59,3.78,1.38,.031],[-.42,4.12,1.28,.011]],
     [[-.71,1.68,.96,.133],[-.27,1.74,1.06,.108],[.31,2.26,1.14,.092],[.48,2.88,1.14,.058],[1.11,3.31,1.06,.015]],
     [[-.9,.371,1.35,.163],[-.28,.111,1.55,.12],[.53,.094,1.38,.091],[1.25,.012,1.83,.017]],
     [[-.84,2.2,1.06,.091],[-1.34,2.47,1.03,.07],[-1.68,3.03,1.1,.021]]
    ];
    for(let row of roots)knot(A,row,5,bark,.76);
    for(let [x,y] of [[-1.34,2.46],[-.78,1.72],[.47,2.86],[-.56,3.05]])thorn(A,x,y,1.14,1.36,1.1,1);
    trail(A,-.69,h+.16,1.05,2.44,3.51,.37);
    ribbon(A,.75,2.27,1.32,.94)
   }
   cutTag(b,'writ'+s);cover('writ'+s,A.x,A.z,1.39,1.44,h+3.8,.93);
   rubble(A.x,A.z,17,2.39)
  }
  tag4('writ','The Bone Writ',F.x,F.z)
 }
 // Watch poles along the way in. Dim bronze at the bridge gives way to
 // corpse lights. The snapped staves are lashed to their surviving twins.
 // A lamp at each decision on the route, with a gap where the gate burns.
 for(const [x,z,k,a] of [[2224.91,141.47,.91,-1.49],[2240.69,129.95,1.14,-1.33],
  [2251.97,152.27,.91,-1.94],[2289.44,143.91,.83,-2.29],[2315.41,112.36,1.03,-.19],
  [2330.06,119.91,1.14,-.28],[2345.83,155.02,.82,3.22],[2371.87,120.43,1.12,-.72]]){
  const G=frame(x,z,a),{B,bar,hit}=G,h=k*3.41;
  hit(0,0,.83,.83,'watch pole');
  masonry(G,0,-.1,0,.921,1.1,.92,foot,.8,.16,.04);
  B(0,.99,0,1.02,.18,1.02,cut,.99);
  B(0,1.17,0,.213,h-.76,.245,ash,.89);
  relief(G,0,.22,.472,.69,.69,2,1.26);
  bar([-.68,h-.54,0],[1.21,h-.39,0],.151,ash);
  bar([0,h-1.15,0],[.71,h-.46,0],.101,iron);
  point4(G,0,h+.39,0,.96);
  for(let j=0;j<3;j++)B(0,h-.69+.161*j,0,.28,.077,.31,bronze);
  const L=frame(...G.at(1,0),a);
  L.bar([0,h-.4,0],[0,h-1.19,0],.046,iron);
  L.round(0,h-1.32,0,.31,.22,iron,.056,.96,5);
  L.round(0,h-1.75,0,.182,.44,soul,.186,1,5);
  L.round(0,h-1.91,0,.18,.165,bronze,.31,1,5);
  for(let j=0;j<4;j++)L.B(.21*cos(pi*j/2),h-1.74,.21*sin(pi*j/2),.038,.44,.042,iron);
  rubble(x,z,7,1.1)
 }

 // BA07. Walls die away into foundations at the breaches. Heights are
 // given in courses from the attached end. Leave both old patrol cuts open.
 {
  const start7=geometry.length,edges=[],lime=localRandom(70884);
  function returnWall(key,x,z,X,Z,course,d){
   const l=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x),F=frame(x,z,a);
   const n=course.length,k=l/n,r=.59;
   const h=.38+r*Math.max(...course),j=geometry.length;
   F.hit(l/2,0,l,d+.08,'return '+key);
   F.B(l*.5,-.15,0,l+.04,.54,d+.16,foot,.73);
   for(let i=0;i<n;i++){
    const u=(i+.5)*k,y=.38+course[i]*r;
    const depth=d+.047*lime();
    masonry(F,u,.37,0,k-.016,r*course[i],depth,i%3?tomb:stone,.77+.16*lime(),.074);
    if(i+1<n&&course[i]===course[i+1]&&i>0){
     F.B(u,y+.025,0,k-.022,.115,d+.16,cut,.84)
    }else{
     masonry(F,u-k*.149,y,0,k*.66,.14+lime()*.15,depth+.04,foot,.86,.112,.08);
     if(course[i]>=3)masonry(F,u+k*.25,y-.013,.08,k*.31,.10+lime()*.15,d*.74,tomb,.71,.07)
    }
    if(i===0||course[i]>=4&&i%3===0){
     masonry(F,u,-.09,0,.85,y+.22,d+.71,foot,.81,.117);
     F.B(u,y+.118,0,1.02,.173,d+.83,pale,.77);
     if(y>2.6)F.B(u,y-.63,0,.99,.15,d+.76,cut,.85);
     trail(F,u,y+.23,d*.5+.43,1.13,Math.min(y,1.81),.12)
    }
    if(i===n-1||lime()<.43){
     const v=(i%2?-1:1)*(d*.5+.197);
     thorn(F,u,.03,v,1.86,.71+.52*lime(),1);
     leaves(F,u,.031,v*1.8,2.92,1.52,.81);
     if(i%2)trail(F,u,y+.12,d*.5+.068,1.51,Math.min(y,1.76),-.24)
    }
   }
   cutTag(j,key);
   cover(key,(x+X)*.5,(z+Z)*.5,Math.abs(x-X)*.5+d*.63,Math.abs(z-Z)*.5+d*.63,h+.36,.29);
   edges.push([F,l,d]);
  }
  returnWall('north-break',2267.89,116.01,2267.49,105.13,[8,8,7,5,4,4,2,1],1.48);
  returnWall('turn',2267.57,105.34,2273.38,102.11,[2,3,2,1],1.16);
  returnWall('court-back',2268.75,154.65,2279.31,156.41,[6,5,3,1,1,2,3,4],1.29);
  returnWall('watch-back',2227.46,124.05,2237.42,126.81,[1,2,2,1,1,2,1],.76);
  returnWall('cart-back',2231.52,150.21,2239.52,152.17,[2,2,1,1,2,1],.64);
  returnWall('winter-bed',2250.22,165.69,2259.71,165.71,[2,1,1,2,1,1,1],.73);
  returnWall('north-joint',2293.26,110.85,2295.87,110.12,[1,2],.9);
  returnWall('east-joint',2302.98,109.98,2304.88,110.01,[2,1],.88);
  returnWall('south-joint',2288.69,166.43,2290.2,167.72,[2,1],.58);
  returnWall('grave-sill',2311.91,163.74,2316.73,163.69,[1,1,1,1],.45);
  returnWall('writ-left',2380.24,127.57,2383.94,125.51,[2,1,1],.94);
  returnWall('writ-right',2380.68,143.28,2383.33,145.83,[1,1,2],.94);
  // Patches of the old sill are still visible through the grass.
  // These stay below the sole of a low step, with no collision.
  function breakLine(x,z,angle,segments){
   const F=frame(x,z,angle);
   for(const [u,w,k] of segments){
    const G=frame(...F.at(u,(lime()-.5)*.14),angle+(lime()-.5)*.057);
    masonry(G,0,-.07,0,w,.081+k,.79,tomb,.74+lime()*.18,.14);
    if(lime()>.36)masonry(G,w*.18,-.028,.48,w*.53,.097,.24,foot,.8,.07);
    leaves(G,-w*.16,.043,-.51,w*1.39,1.04,.75);
    if(w>1.62)thorn(G,-w*.26,0,-.49,.81,.31+lime()*.45,1)
   }
  }
  breakLine(2274.25,119.73,.433,[[1.92,2.46,.13],[4.12,1.18,.07],[9.15,1.54,.16],[11.89,1.39,.09],[16.89,1.34,.13],[18.4,1.59,.091]]);
  breakLine(2304.94,110.04,.246,[[1.42,1.46,.13],[6.92,2.12,.085],[9.15,1.76,.14],[12.26,1.84,.1],[14.35,1.09,.06]]);
  breakLine(2290.38,167.86,-.084,[[1.67,1.92,.105],[4.03,.99,.08],[6.47,1.14,.12],[7.85,1.41,.073],[9.56,.84,.14]]);
  breakLine(2307.69,163.65,.018,[[.07,1.09,.07],[13.73,1.35,.122],[15.31,1.41,.072]]);
  breakLine(2239.39,152.22,-.24,[[.83,1.46,.13],[2.46,.97,.06]]);
  // The slabs are remnants of the pavement. The long seams follow the
  // route to the hall, with missing edges where the handcarts cut across.
  function sill(x,z,X,Z,wide,patterns){
   const a=Math.atan2(z-Z,X-x),G=frame(x,z,a);
   for(const [s,t,b] of patterns){
    for(let d=s;d<t;){
     const k=Math.min(t-d,.64+lime()*.98),w=wide*(.68+.42*lime());
     if(k>.29){
      const F=frame(...G.at(d+k*.5,b+.168*(lime()-.5)),a+.167*(lime()-.5));
      const y=.033+.025*lime(),tone=.73+lime()*.16;
      const Q=(u,v)=>F.P(u*k,y,v*w);
      const A=Q(-.47,.43),B=Q(.21+lime()*.21,.49),C=Q(.45,.21),D=Q(.44,-.43),E=Q(-.44,-.49);
      quad(A,B,D,E,stone,.64,.39,tone+.28);
      tri(B,C,D,stone,[[.51,.39],[.64,.31],[.64,0]],tone+.21);
      if(lime()<.32)leaves(F,0,y+.009,.23,k*1.61,.87,.81);
      if(lime()<.19)leaves(F,0,y+.006,0,k*1.3,.75,tone)
     }
     d+=k
    }
   }
  }
  sill(2290.12,156.5,2304.16,156.25,.61,[[.3,4,-1.83],[5.93,8.1,-1.77],[.51,2.33,1.8],[3.5,7.9,1.73],[13.42,15.03,1.62]]);
  sill(2304.35,156.25,2322.5,156.22,.54,[[1.12,4.23,-1.67],[6.7,8.68,-1.66],[12.9,15.72,-1.62],[.34,7.7,1.66],[10,14.44,1.63]]);
  sill(2322.5,156.22,2330.77,157.55,.48,[[1.85,5.22,-1.57],[4,8.33,1.59],[1.12,2.66,1.57]]);
  sill(2299.46,114.3,2299.45,96,.45,[[0,3.08,-1.92],[5,9.45,-1.98],[12.65,17.42,-1.83],[1,7.17,1.96],[11,14.19,1.78]]);

  sill(2231.33,143.21,2241.16,145.8,.42,[[.55,3,.82],[6.93,10.02,.89]]);
  sill(2341.22,158.61,2341,170.62,.52,[[0,2.34,2.07],[5.79,10.87,2.16],[.1,3.68,-2.34],[8.22,11.67,-2.28]]);
  if(S.assets)DF_ASSETS.zone(c,a=>{
   // The old funeral road is later than the earth wash of the new graves.
   const flags=[[2286.87,156.51,2.24],[2291.39,156.45,2.31],[2297.5,156.76,1.9],
     [2303.91,156.23,2.17],[2310.32,156.16,1.63],[2315.04,156.18,1.98],
     [2322.51,156.24,1.78],[2330.71,157.6,2.14],[2336.63,157.21,1.69],[2342.54,157.51,2.34]];
   for(let i=1;i<flags.length;i++){
    const [x,z,w]=flags[i-1],[X,Z,W]=flags[i];
    a.ground({layer:'cobble',poly:[[x,z-w],[X,Z-W],[X,Z+W],[x,z+w]]})
   }
   // A narrower strip of crown paving survives beneath the arch.
   a.ground({layer:'paver',poly:[[2261.56,137.18],[2272.67,128.74],[2275.62,132.35],[2263.9,140.64]]});
   a.ground({layer:'cobble',poly:[[2388.31,131.46],[2399,131.84],[2403.3,138.45],[2388.99,139.07]]});
   for(const [x,z,w,d,angle] of [[2281.55,116.41,7.86,1.08,.433],[2290.97,111.69,3.23,1.14,.433],
    [2309.49,108.95,5.72,1.05,.246],[2317.19,106.98,3.61,1.38,.246],[2296.3,168.34,6.32,1.15,-.084],
    [2309.42,164.32,3.18,1.21,.04],[2318.12,163.92,5.16,1.35,.016],[2283.23,146.21,5.3,1.38,.08],
    [2234.11,149.69,4.86,.84,-.28],[2248.88,165.34,3.28,1.34,.05],[2353.76,165.46,2.23,1.18,.18]]){
    const R=frame(x,z,angle);
    for(let i=0;i<Math.ceil(w*3.1);i++){
     const [X,Z]=R.at(w*(2*lime()-1),d*(2*lime()-1));
     if(clearance(X,Z)<.4)continue;
     if(i%7===0)a.decal('moss_a',{x:X,z:Z,rot:R.a,scale:1.42+lime(),alpha:.68,tint:.74});
     a.place(i%5===0?'fern_a':i%9===0?'bramble_a':i%2?'tuft_wild_a':'grass_plains_d',
       {x:X,z:Z,rot:tau*lime(),scale:.29+.62*lime(),exact:true,contact:false,collide:false,tint:[.73,.77,.67],seed:902,wear:.68});S.assets++
    }
   }
   for(const [F,len,depth] of edges){
    const r=depth*.5+.56;
    a.ground({layer:'earth',poly:[F.at(-.21,-r),F.at(len+.23,-r),F.at(len+.14,r),F.at(-.27,r)]});
    for(let b=.17;b<len;b+=.87+lime()*1.38){
     const v=(lime()>.46?-1:1)*r;
     const [x,z]=F.at(b,v);
     a.decal('moss_b',{x,z,rot:F.a+.38*lime(),scale:1.32+.59*lime(),alpha:.77,tint:.74});
     for(let j=0;j<3;j++){
      const [X,Z]=F.at(b+.49*lime(),v+lime()*.62-.33);
      if(clearance(X,Z)<.16)continue;
      a.place(j===0?'bramble_a':j===1?'tuft_wild_a':'fern_a',{x:X,z:Z,rot:tau*lime(),scale:.36+.39*lime(),exact:true,
       contact:false,collide:false,tint:[.78,.79,.71],seed:904,wear:.74});S.assets++
     }
    }
   }
  });
  CASTLE_GROUNDS.ba07={returns:edges.length,faces:geometry.length-start7};
 }


 {
 const first8=geometry.length,solid8=solids.length,leaf=localRandom(28037),moss=localRandom(77839);
 const X=2428,Z=54,turn=pi/8,sec=1/cos(turn*.5),yew='ba08Yew',briar='ba08Briar';
 const M=CASTLE_GROUNDS.ba08={name:'The Widow\u2019s Maze',x:X,z:Z,places:[],covers:[],runs:0,length:0};
 const at=(r,i)=>[X+r*cos(i*turn),Z+r*sin(i*turn)];
 const offset=(p,a,d)=>[p[0]-sin(a)*d,p[1]+cos(a)*d];
 function landmark8(key,name,x,z){
  const id='ba08-'+key;M.places.push({id,name,x,z});c.landmark({id,name:'Castle grounds \u00b7 '+name,short:name,x,z})
 }
 function spray(F,slot,x,h,z,w,d,lean=.2,a=0,k=1){
  const Q=(f,t)=>F.P(x+f*w*cos(a)+lean*t*sin(a),h+d*t,z+f*w*sin(a)-lean*t*cos(a));
  const flip=leaf()<.5,uv=(s,t)=>[((slot&1)+.012+(flip?1-s:s)*.976)*.5,((slot>>1)+.012+t*.976)*.5];
  furnQuad(Q(-.5,0),Q(.5,0),Q(.5,1),Q(-.5,1),briar,[uv(0,1),uv(1,1),uv(1,0),uv(0,0)],k)
 }
 function rose(x,z,a,size=1){
  const F=frame(x,z,a);
  spray(F,2,-.18,.03,0,1.15*size,1.53*size,.22,.21,1.28);
  spray(F,2,.34,.03,.18,1.09*size,.96*size,-.18,-1.08,1.16);shade(x,z,.87,.65,.38)
 }
 const banks=[],mouths=[];
 function hedge(A,B,height,width=.95,tipA=false,tipB=false){
  const x=(A[0]+B[0])/2,z=(A[1]+B[1])/2,dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz),a=Math.atan2(-dz,dx);
  const F=frame(x,z,a),n=Math.max(2,Math.ceil(len/1.61)),k=leaf()*6.28,U=leaf(),V=leaf();
  const slices=[],low=height<1.65,brown=leaf()<.145,light=.98+leaf()*.24;
  M.runs++;M.length+=len;
  solids.push({x,z,w:len*.5+.12,d:width+.02,angle:a,ba01:'yew'});
  banks.push({F,len,width});
  if(tipA)mouths.push(F.at(-len/2,0));
  if(tipB)mouths.push(F.at(len/2,0));
  for(let i=0;i<=n;i++){
   let u=(i/n-.5)*len,tip=i===0?tipA:i===n?tipB:false;
   let h=height+.19*sin(1.61*u+k)+.22*(leaf()-.5)-(tip?.29:0);
   let r=width*(.95+.12*leaf())*(tip?.72:1),v=(leaf()-.5)*.23,e=i===0?-.37:i===n?.37:0;
   const P=(f,y)=>F.P(u+e,y,v+r*f);
   const R=[P(-.82,-.14),P(.82,-.14),P(1.02,.49),P(-1.02,.49),P(-1.08,h*.69),P(-.78,h-.09),P(-.09,h+.09*leaf()),P(.76,h-.08),P(1.08,h*.68)];
   slices.push({u,h,v,r,R});
   if(i<n)shade(...F.at(u+len/n*.5,0),1.74,1.67,low?.18:.26)
  }
  function wrap(i,b,c,s,t,g){
   const L=slices[i],R=slices[i+1],p=L.R,q=R.R,tex=(r,f)=>[U+(r.u+len*.5)/3.76,V+f];
   furnQuad(p[b],q[b],q[c],p[c],yew,[tex(L,s),tex(R,s),tex(R,t),tex(L,t)],g*light)
  }
  function cap(i,q,top){
   const P=slices[i].R,face=(a,b,c,d,t)=>{
    const v=[P[a],P[b],P[c],P[d]];if(q<0)v.reverse();
    furnQuad(...v,yew,[[U,.87],[U+.52,.87],[U+.5,.32],[U,.32]],t*light)
   };
   if(!top)face(1,0,3,2,.65);
   else{
    face(2,3,4,8,.86);face(8,4,5,7,1);
    tri(P[5],P[6],P[7],yew,[[.14,.41],[.41,.27],[.67,.4]],1.17)
   }
  }
  for(let i=0;i<n;i++){wrap(i,3,0,.85,1,.56);wrap(i,1,2,1,.85,.61);wrap(i,2,3,.25,.78,.77)}
  cap(0,-1,false);cap(n,1,false);
  const count=low?1:Math.ceil(len/5.85);
  for(let b=0;b<count;b++){
   const from=Math.round(n*b/count),to=Math.round(n*(b+1)/count),j=geometry.length;
   if(!from)cap(0,-1,true);if(to===n)cap(n,1,true);
   for(let i=from;i<to;i++){
    const L=slices[i],R=slices[i+1],u=(L.u+R.u)/2,h=.5*(L.h+R.h),r=L.r;
    wrap(i,4,3,.54,.85,.88);wrap(i,5,4,.35,.54,1.03);
    wrap(i,6,5,.16,.35,1.22);wrap(i,7,6,-.03,.16,1.26);
    wrap(i,8,7,-.22,-.03,1.04);wrap(i,2,8,-.54,-.22,.91);
    for(const side of [-1,1]){
     const f=side*r*.87,sh=leaf();
     spray(F,brown&&sh<.63?3:sh<.32?1:0,u+.3*(leaf()-.5),h*.32,f,1.7+leaf()*.88,h*(.57+leaf()*.34),-side*(.25+.31*leaf()),leaf()*.42-.21,.84+.26*leaf())
    }
    const side=leaf()<.5?1:-1;
    spray(F,brown||leaf()<.21?1:0,u,h-.55,.43*side,1.46+leaf(),.72+leaf()*.46,side*(.42+.58*leaf()),.8*leaf()-.4,1.13);
    if(leaf()<.48)spray(F,leaf()<.71?0:3,u,h-.57,-.39*side,1.53,.62+leaf()*.71,-.36*side,1.02+leaf(),1.07)
   }
   if(!low){
    const [x,z]=F.at((slices[from].u+slices[to].u)/2,0),key='08-yew'+M.covers.length;
    cutTag(j,key);M.covers.push({key:'ba02-'+key,x,z,w:(slices[to].u-slices[from].u)*.5+.22,d:width,h:height+.54,c:cos(a),s:sin(a)})
   }
  }
 }
 const radii=[8.4,15.3,22.2,29.1],gaps=[[12],[3,8,15],[1,6,10,13],[4,8]];
 const apron=[3.76,3.06,3.45,4.22],barriers=[[1.5,6.5],[.5,4.5,7.5,11.5],[5.5,11.5]];
 for(let j=0;j<4;j++){
  let r=radii[j],doors=gaps[j],half=r*Math.tan(turn*.5);
  for(let i=0;i<16;i++){
   if(doors.includes(i))continue;
   const p=at(r,i),l=doors.includes((i+15)%16),h=doors.includes((i+1)%16);
   const dl=l?Math.max(0,apron[j]-half):0,dr=h?Math.max(0,apron[j]-half):0;
   hedge(offset(p,i*turn,-half+dl),offset(p,i*turn,half-dr),2.37+.11*j+.15*sin(i*3.6+j),.91+.04*j,l,h)
  }
  for(let i of barriers[j]||[])hedge(at(r*sec,i),at(radii[j+1]*sec,i),2.31+.22*leaf(),.9);
  for(let i of doors)if(half>apron[j]+.25)for(let s of [-1,1]){
   const p=at(r,i);hedge(offset(p,i*turn,s*half),offset(p,i*turn,s*apron[j]),2.43+.21*j,.95,false,true)
  }
 }
 for(const [j,P] of [
  [[2354,46],[2354,32],[2364,22],[2370,22],[2370,30.63],[2365,36.42],[2362,37]],
  [[2360,48],[2368,48],[2370,46],[2370,42.41]],
  [[2377,47],[2387,47],[2393,41],[2393,30],[2385,22],[2377,22],[2377,32],[2383,38],[2387,38]]
 ].entries())for(let k=1;k<P.length;k++)hedge(P[k-1],P[k],j===0&&k===1?1.79:1.22+.14*leaf(),.77,k===1,k===P.length-1);

 function tracery(F,u,h,v,r){
  const end=(i,k=1)=>[u+r*cos(i*pi/8)*k,h+r*sin(i*pi/8)*k,v];
  for(let i=0;i<16;i++){
   F.bar(end(i),end(i+1),.079,bronze,1.17);
   if(i%2)continue;
   const p=[end(i,.16),end(i-.94,.54),end(i),end(i+.94,.54)];
   for(let j=0;j<4;j++)F.bar(p[j],p[(j+1)%4],.062,j===0||j===3?edge:green)
  }
 }
 function door(x,z,a,large){
  const F=frame(x,z,a),H=large?4.78:3.58;
  for(let s of [-1,1]){
   const u=s*3.74;
   pier(F,u,0,H,1.11,!large&&s===1);
   if(large){
    F.round(u,H,0,.78,.27,foot,.74,.81,8);
    F.round(u,H+.27,0,.72,1.58,slate,.12,1.06,8);
    point4(F,u,H+1.81,0,.89)
   }
   const L=frame(...F.at(u,1.03),a);
   L.B(0,1.68,-.23,.39,.28,1.02,cut,.94);
   censer(L,0,2.14,0,.68);
   if(large){
    knot(F,[[u-.14*s,0,.65,.18],[u+.12*s,.96,.67,.117],[u+.59*s,2.38,.44,.085],[u+.41*s,3.44,.64,.081],[u-.07*s,4.63,.65,.042],[u-.48*s,5.18,.48,.02]]);
    for(let i=0;i<6;i++)spray(F,i===1||i===4?2:3,u+.45*s*sin(i*.65),.53+i*.76,.71,1.7,1.32,-.19,.11,1.21)
   }
   const [xx,zz]=F.at(u,.12);rose(xx,zz,a,1.17);leaves(F,u-.45*s,.047,1.28,2.96,2.26);shade(xx,zz,2.1,1.9,.46)
  }
  if(large){
   const start=geometry.length;
   vault(F,0,0,H,3.23,2.83,.58,1.05);
   tracery(F,0,H+1.69,.04,1.05);F.bar([-2.21,H+.27,0],[2.21,H+.27,0],.128,iron);
   for(let s of [-1,1]){
    F.bar([.87*s,H+.44,0],[1.94*s,H+1.37,0],.108,bronze);
    F.bar([1.28*s,H+.27,0],[1.28*s,H+1.32,0],.091,iron);
    point4(F,1.63*s,H+.34,0,.83);
    for(let j=0;j<4;j++)spray(F,j===2?2:3,s*(.86+j*.74),H+2.26-j*.64,.59,1.83,1.74,-.22,-.075,1.05)
   }
   F.B(0,H+2.87,0,.61,.5,1.25,cut,.97);point4(F,0,H+3.36,0,1.32);
   cutTag(start,'08-arch');cover('08-arch',x,z,.75,3.55,9.4,H)
  }else for(let s of [-1,1]){
   F.bar([s*3.63,2.62,0],[s*2.93,3.64,0],.22,cut);
   for(let k=0;k<3;k++)point4(F,s*(2.89+k*.24),3.17-.24*k,0,.79)
  }
  for(let j=0;j<4;j++)for(let s of [-1,1]){
   const G=frame(...F.at(s*(1.39+.13*moss()),(j-2)*1.36),a+.026*moss());
   tile(G,0,0,2.62+moss()*.11,1.21,marble,.044+.003*j,.76+.21*moss(),2.1)
  }
 }
 door(X-29.1,Z,-pi/2,true);door(X,Z+29.1,0,false);
 {
  const F=frame(X,Z),{round}=F;
  block(X,Z,3.94,3.94,pi/8,'rose well');shade(X,Z,3.22,3.25,.45);
  for(let i=0;i<24;i++){
   const D=radial(X,Z,i*pi/12,3.78);
   tile(D,0,0,.91+.057*moss(),2.41+moss()*.29,marble,.047,.84+.17*moss(),2.44);
   tile(D,0,.94,.89,.14,bronze,.056,1.17);
   if(i%3===0){
    const p=(r,u)=>D.P(u,.06,r);
    tri(p(-1,0),p(.68,.22),p(.68,-.22),green,null,1.19);
    tri(p(.14,0),p(.61,.091),p(.61,-.091),edge,null,1.24)
   }
  }
  round(0,-.09,0,2.45,.28,foot,2.4,.89,16);
  round(0,.19,0,2.19,.17,cut,2.12,.98,16);
  round(0,.36,0,1.91,.53,tomb,2.04,.96,16);
  round(0,.89,0,2.16,.13,pale,2.16,1.13,16);
  round(0,1.02,0,1.96,.038,'gardenWater',1.96,.98,16);
  round(0,1.06,0,.79,.19,bronze,.61,1.1,10);
  round(0,1.25,0,.47,1.57,green,.22,1.19,10);
  for(let i=0;i<8;i++){
   const D=radial(X,Z,i*pi/4+.11,0);
   knot(D,[[0,1.08,1.41,.17],[.21,1.18,.66,.24],[-.11,1.77,.41,.18],[-.39,2.15,.57,.09],[-.46,2.38,.99,.05],[-.36,2.84,1.14,.016]],5,bronze,1.1);
   let t=D.P(-.96,2.96,1.2),l=D.P(-.66,2.43,.92),b=D.P(-.41,2.18,.66),o=D.P(-.41,2.68,1.33);
   tri(t,l,b,green,null,1.06);tri(b,o,t,green,null,1.37);
   D.bar([-.41,2.18,.66],[-.96,2.96,1.2],.046,edge,1.26);
   D.B(0,.36,1.94,.34,.54,.21,cut,.94)
  }
  for(let shut of [true,false]){
   const j=geometry.length;
   for(let ring=0;ring<3;ring++)for(let i=0;i<8;i++){
    const D=radial(X,Z,pi*(i+.45*ring)/4,0),m=shut?green:ring===0?edge:pale;
    const q=(t,u)=>{
     const flare=shut?.81*sin(t*2.44)+.23:1.53*t+.29*sin(t*pi)+.22;
     const r=(1-.19*ring)*(flare-.17*t*u*u);
     return D.P((.14+sin(t*pi*.87)*.4)*u*r,2.63+.12*ring+t*(shut?1.83:.42+.34*ring)+.37*sin(t*pi)-.22*t*u*u,r)
    };
    for(let v=0;v<3;v++)for(let u=-1;u<1;u++){
     const a=q(v/3,u),b=q(v/3,u+1),c=q((v+1)/3,u+1),d=q((v+1)/3,u);
     quad(a,b,c,d,m,.27,.29,(shut?.9:1.18)+v*.076-.12*ring);
     if(v===2)beam(c,d,.049,.047,edge,1.3)
    }
   }
   if(shut){
    fire4(F,0,4.46,0,1.17);
    for(let i=0;i<4;i++)chain4(radial(X,Z,(i+.5)*pi/2,0),[0,4.33,.5],[0,1.01,2.07],.32,10,.092)
   }else{
    round(0,3.41,0,.55,.57,edge,.23,1.43,12);
    for(let i=0;i<13;i++){
     const D=radial(X,Z,i*tau/13,0),h=3.9+.24*sin(i*1.4);
     D.bar([0,3.32,.17],[0,h,.64],.046,bronze,1.48);
     D.round(0,h,.64,.107,.13,'light',.09,1.2,5)
    }
    for(let i=0;i<12;i++)spray(radial(X,Z,i*pi/6,2.02),2,0,.08,.17,1.47,1.37,.21,0,1.33)
   }
   cutTag(j,shut?'08-shut':'08-bloom')
  }
  for(let i of [1,3,5,7,9,15]){
   const D=radial(X,Z,pi/2-i*turn,6.9),t=i===1||i===3;
   pier(D,0,0,t?4.31:2.43+(i%4)*.43,1.02,!t);
   if(t)point4(D,0,4.31,0,1.68);
   if(i===5||i===15)rose(D.x,D.z,D.a+pi,1.42)
  }
  const D=radial(X,Z,pi/4,6.9*cos(turn));
  vault(D,0,0,4.31,6.9*sin(turn)-.45,2.32,.47,.86);
  chain4(D,[-2.12,4.48,0],[2.12,4.48,0],.83,12,.076);
  censer(D,0,3.28,0,.83)
 }
 function hoop(D,u,h,v,r,m,k=1){
  const p=i=>[u+r*cos(tau*i/10),h+r*sin(tau*i/10),v];
  for(let i=0;i<10;i++)D.bar(p(i),p(i+1),.033,m,k,.041)
 }
 {
  const D=frame(2398.27,56.83,-.85);
  for(let s of [-1,1]){
   hoop(D,s*.17,2.16,0,.135,bronze,1.16);
   D.bar([s*.17,2.04,0],[s*.033,1.69,0],.069,iron);
   tri(D.P(0,1.79,.022*s),D.P(s*.088,1.56,.022*s),D.P(s*.028,1.02,.022*s),pale,null,1.08)
  }
  D.B(0,1.66,.034,.11,.12,.07,edge);D.B(0,1.48,0,.22,.13,.1,cloth,1.46);
  ribbon(D,0,1.55,.05,.46,-1);D.B(-.22,1.27,.054,.35,.24,.03,'royalKeepLinenFoldSign',1.04)
 }
 for(let i=0;i<10;i++){
  const D=radial(X,Z,i*tau/10,0);hoop(D,0,1.19,1.47,.144,edge,1.25);
  if(i%2)hoop(D,.25,1.17,1.34,.119,bronze,1.18)
 }
 {
  const D=frame(X,Z,pi);hoop(D,0,1.89,1.09,.21,edge,1.29);
  D.bar([0,1.89,1.08],[0,1.89,.42],.09,edge,1.23);D.B(0,1.75,.63,.1,.15,.15,bronze)
 }
 landmark8('gate','The Widow\u2019s Maze',2394.62,54);
 landmark8('rose','The Brass Rose',2428,50.1);
 for(let [r,i,s] of [[29.1,8,1],[22.2,10,-1],[15.3,8,-1],[8.4,12,-1],[15.3,15,1],[22.2,13,1],[29.1,4,-1]]){
  const p=offset(at(r,i),i*turn,(r===8.4?3.3:r===15.3?2.95:3.69)*s);
  rose(...p,pi*.5-i*turn,1.31);
  spray(frame(...p,pi*.5-i*turn),2,.23,.94,0,1.44,1.52,.26,-.68,1.25)
 }

 const old=frame(2373.5,36.5);
 for(let [x,z,a] of [[2355.27,39,pi/2],[2391.63,35.3,-pi/2]]){
  const D=frame(x,z,a);D.hit(0,0,3.34,.92,'garden seat');
  for(let s of [-1,1])D.B(s*1.26,0,0,.52,.53,.78,foot,.92);
  masonry(D,0,.53,0,3.68,.28,1.01,pale,.92,.19);leaves(D,.54,.825,-.17,1.72,.61)
 }
 for(let s of [-1,1]){
  const D=frame(2373.5+s*3.15,47.3);
  pier(D,0,0,s===1?2.52:1.89,.81,s===-1);
  if(s===1)censer(D,0,2.77,0,.61);
  rose(D.x-.33,D.z+.59,.17,.93)
 }
 old.hit(0,0,2.94,2.94,'lily font');
 old.round(0,0,0,1.8,.22,foot,1.68,.78,10);
 old.round(0,.22,0,.92,.76,cut,.56,.86,8);
 old.round(0,.98,0,.72,.48,pale,1.53,1.01,10);
 old.round(0,1.46,0,1.57,.19,bronze,1.57,1.09,10);
 old.round(0,1.65,0,1.39,.04,'gardenWater',1.39,1.04,10);
 old.round(0,1.69,0,.49,.14,bronze,.33,1,8);
 for(let i=0;i<6;i++)spray(frame(old.x,old.z,i*pi/3),2,0,.13,1.24,1.81,1.39,.26,.25,1.2);
 const chip8=localRandom(3674);
 for(let i of [1,3,5,6,9,11,12,14]){
  const D=radial(X,Z,pi/2-turn*i,30.38);
  for(let j=-3;j<4;j++){
   if(chip8()<.23)continue;
   const F=frame(...D.at(j*1.46,chip8()*.24),D.a+.12*chip8()-.06);
   masonry(F,0,-.12,0,1.32+chip8()*.1,.18+chip8()*.18,.62,foot,.74+.19*chip8(),.083);
   if(chip8()<.43)thorn(F,.38,.017,.11,1.11,.59,1)
  }
 }
 for(let [x,z,a,k] of [[2360,31,.62,1],[2388,29,-.47,-1],[2354.27,44,.03,1],[2392.51,35,.31,-1]]){
  const D=frame(x,z,a);
  for(let j=0;j<3;j++){
   let t=k*j*.66,rt=1.06+.59*chip8();
   spray(D,!j?2:3,t,.04,.19*j,1.6,rt,.15,.41*j,1.13);
   spray(D,0,t,.03,-.12,1.82,rt*.74,.52,.71*j,1.01)
  }
 }
 if(S.assets)DF_ASSETS.zone(c,a=>{
  a.terrain({rect:[2341,14,2463,115],feather:5,note:'BA08 \u00b7 The Widow\u2019s Maze'});
  const disk=(x,z,r,d,layer='earth')=>a.ground({layer,poly:Array.from({length:14},(_,i)=>[x+r*cos(i*tau/14),z+d*sin(i*tau/14)])});
  function track(points,w=1.51,layer='earth'){
   for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],dx=u-x,dz=v-z,d=Math.hypot(dx,dz),F=frame(x,z,Math.atan2(-dz,dx));
    let b=w*(.82+.32*moss()),f=w*(.79+.29*moss());
    a.ground({layer,poly:[F.at(-.31,-b),F.at(d+.27,-f),F.at(d+.23,f),F.at(-.26,b)]})
   }
  }
  function plant(name,x,z,s,solid=false){
   a.place(name,{x,z,rot:moss()*tau,scale:s,exact:true,contact:solid,collide:solid,seed:817,wear:.65,tint:[.84,.89,.79]});
   S.assets++;if(solid)S.trees++
  }
  for(let [x,z,k,s] of [[2351,25,'spruce_wildwood_a',.98],[2352,29,'spruce_wildwood_b',.62],[2367.2,13.68,'oak_wildwood_b',.75],[2378.4,13.1,'hawthorn_plains_b',.63],[2395,26,'snag_wildwood_b',.91],[2388,31,'yew_wildwood_a',.68],[2361,32,'spruce_wildwood_b',.54],[2403,30,'spruce_wildwood_a',.8],[2406,24,'oak_wildwood_b',.89],[2440,19,'snag_wildwood_b',.93],[2455,32,'spruce_wildwood_b',.91],[2452,29,'yew_wildwood_a',.6],[2456,78,'yew_wildwood_a',.82],[2452,82,'snag_wildwood_a',.63],[2417,89,'spruce_wildwood_a',.87],[2435,90,'hawthorn_plains_b',.74]])plant(k,x,z,s,true);
  track([[2342,64],[2356,59],[2366,54],[2374,53.2],[2386,54],[2398.9,54],[2403,54]],2.04,'cobble');
  track([[2374,54],[2373.72,45],[2373.24,37],[2374.1,28],[2373.7,20]],1.5);
  track([[2428,78],[2428,85],[2426,90],[2416,93],[2407,94],[2403,96],[2402.62,102.14],[2400.03,105.72],[2396.21,108.22],[2394.6,120.8],[2389,122]],1.71,'cobble');
  disk(2386,55,7,4.28,'cobble');disk(2373.5,36.5,5.76,4.61,'cobble');
  disk(2396,54,4.4,4.48,'cobble');disk(X,Z,7.6,7.54,'cobble');
  for(let j=0;j<3;j++){
   let r=(radii[j]+radii[j+1])*.5;
   for(let i=0;i<16;i++){
    const start=barriers[j].includes(i-.5),end=barriers[j].includes(i+.5);
    const p=at(r+.27*(moss()-.5),i),d=r*Math.tan(turn*.5);
    track([offset(p,i*turn,-d+(start?1.18:0)),offset(p,i*turn,d-(end?1.18:0))],1.57)
   }
  }
  for(let j=0;j<4;j++)for(let i of gaps[j])track([at(radii[j]-3.63,i),at(radii[j]+3.51,i)],1.69);
  for(let {F,len,width} of banks)for(let i=-len*.5+.44;i<len*.5;i+=1.82+moss()*1.91){
   const v=(moss()>.5?1:-1)*(width+.29),[x,z]=F.at(i,v);
   if(moss()>.47)a.decal('moss_a',{x,z,rot:F.a+moss(),scale:1.41+moss(),alpha:.66,tint:.73});
   const u=moss();
   plant(u<.27?'fern_a':u<.44?'bramble_a':u<.88?'tuft_wild_a':'grass_plains_d',x,z,.46+.56*moss());
   if(u<.34)leaves(F,i,.042,v*1.25,2.19,1.48,.98)
  }
  for(let [x,z] of mouths){
   const F=frame(x,z,moss()*tau);
   if(moss()>.39)thorn(F,0,.03,.21,1.53,1.29);
   leaves(F,0,.036,0,2.64,2.21,.93)
  }
 });
 M.faces=geometry.length-first8;M.solids=solids.length-solid8;

 // BA09 \u00b7 Nell\u2019s garden. The font, the unroofed north walk and the rose
 // over its centre share an axis. Leave room to walk behind the ruins.
 {
 const first9=geometry.length,blocks9=solids.length,ac9=S.assets||0,draw9=localRandom(98615);
 const G=frame(2373.5,17.15),J=frame(2420.85,97.71,pi);
 const detail=CASTLE_GROUNDS.ba09={name:'The Rose Gallery',places:[],covers:0};
 function spot9(key,name,x,z){
  const id='ba09-'+key;
  detail.places.push({id,name,x,z});c.landmark({id,name:'Castle grounds \u00b7 '+name,short:name,x,z})
 }
 spot9('gallery','The Rose Gallery',2373.5,19.86);
 spot9('bench','Nell\u2019s Bench',2421.82,96.02);
 function piece(key,F,x,z,w,d,h,draw,y=.86){
  let first=geometry.length;
  draw();cutTag(first,'09-'+key);cover('09-'+key,...F.at(x,z),w,d,h,y);detail.covers++
 }
 // The thorn canes stay where they were when the key turns. Only the
 // white flowers change. All new growth stays low, clear of cutaways.
 function briarBed(F,x,z,w,h,angle=0,n=4){
  let nodes=[];
  for(let i=0;i<n;i++){
   const p=(i/(n-1)-.5)*w,j=(draw9()-.5)*.61;
   let u=x+p*cos(angle)-j*sin(angle),v=z+p*sin(angle)+j*cos(angle),H=h*(.48+draw9()*.64);
   let b=.69+draw9()*.54;
   spray(F,i%3===0?1:0,u,.025,v,b*1.76,H,.34*b,angle-.53,.99);
   spray(F,3,u,.036,v+.11,1.92*b,H*1.3,-.24,angle+.42,.89);
   if(i%2===0)nodes.push([u,.017,v+.27,b*1.96,H*1.27,-.26,angle+.11,1.39]);
   shade(...F.at(u,v),1.11,.82,.34)
  }
  let k=geometry.length;
  for(let a of nodes)spray(F,2,...a);
  cutTag(k,'08-bloom')
 }
 function flags(F,u,v,n,m,w,d){
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   if(draw9()<(i===0||i===n-1||j===0||j===m-1?.34:.13))continue;
   const pos=F.at(u+(i-(n-1)*.5)*w+.14*(j%2),v+(j-(m-1)*.5)*d);
   const Q=frame(...pos,F.a+draw9()*.107-.059);
   tile(Q,0,0,w*(.81+.15*draw9()),d*.95,draw9()>.57?pale:foot,.028+draw9()*.009,.63+draw9()*.27,2.1)
  }
 }
 const bays=[-14.55,-9.25,-3.54,3.54,9.25,14.55];
 for(let i=0;i<6;i++){
  const u=bays[i],s=Math.sign(u),big=i===2||i===3,w=big?1.34:1.09,h=big?5.71:i===5?2.14:4.54;
  piece('pier'+i,G,u,0,w*.74,1.04,i===5?h+.3:h+(big?3.35:1.4),()=>{
   pier(G,u,0,h,w,i===5);
   if(i!==5){
    G.round(u,h,0,w*.63,.34,foot,w*.58,.94,8);
    G.round(u,h+.34,0,w*.59,big?2.36:.71,slate,.13,.95,8);
    point4(G,u,h+(big?2.62:.98),0,big?.92:.46);
    if(big){
     for(let side of [-1,1]){
      G.round(u+.45*side,.57,.651,.148,h-.99,pale,.125,.82,7);
      G.round(u+.45*side,h-.68,.651,.144,.23,cut,.215,.95,7)
     }
     G.B(u,1.97,.97,.58,.29,.91,cut);
     censer(G,u,2.46,1.19,.71)
    }
    knot(G,[[u-.65*s,.01,.79,.21],[u+.19*s,1.36,.71,.147],[u+.74*s,2.27,.39,.103],[u+.43*s,3.45,.66,.088],[u+.23*s,4.41,.72,.045],[u-.46*s,h+.24,.66,.023]]);
    for(let a=0;a<4;a++)spray(G,a===3&&i%2?2:3,u+s*.42*sin(a*1.74),.9+a*.87,.73,1.81,1.57,-.16,.15,1.14);
    if(i===2){
      ribbon(G,u+.35,3.41,.89,.91,-1);
      for(let side of [-1,1])for(let j=0;j<5;j++){
       const h=1.04+.137*j+.036*side;
       G.bar([u+.09*side,h,.692],[u+.24*side,h+.016,.694],.022,j===4?edge:soot,.86)
      }
      G.B(u,1.67,.69,.62,.039,.026,cloth,1.24);
      ribbon(G,u+.13,1.682,.67,.31)
     }
   }
  });
  briarBed(G,u+.53*s,.86,1.84,1.44,.27*s,3);
  leaves(G,u,.052,1.48,3.26,2.08,.94)
 }
 for(let i=0;i<4;i++){
  const u=(bays[i]+bays[i+1])/2,big=i===2,R=(bays[i+1]-bays[i])*.5-(big?.43:.36),H=big?5.71:4.54,rise=big?4.15:2.89;
  piece('bay'+i,G,u,0,R+.44,.86,H+rise+1.34,()=>{
   vault(G,u,0,H,R,rise,big?.72:.56,1.07);
   G.B(u,H+rise+.14,0,big?.87:.5,.59,1.36,cut,.94);
   point4(G,u,H+rise+.68,0,big?1.19:.74);
   if(big){
    // A wheel of eight old brass petals held between paired cusps.
    tracery(G,0,6.87,.07,1.83);
    for(let s of [-1,1]){
     for(let j=0;j<8;j++){
      let end=t=>[s*(2.99-2.99*sin(pi*t/16)),4.04+1.07*(1-cos(pi*t/16)),.055];
      G.bar(end(j),end(j+1),.143,green,1.14)
     }
     G.bar([s*2.26,4.07,.03],[s*2.26,6.81,.03],.12,bronze,1.09);
     G.bar([s*1.82,6.87,.055],[s*2.51,6.87,.055],.116,green);
     G.bar([s*1.29,8.16,.04],[s*1.61,8.66,.04],.098,bronze);
     point4(G,s*1.81,4.11,.04,1.06)
    }
    G.bar([0,8.69,0],[0,9.85,0],.16,bronze);
    G.bar([0,5.19,0],[0,4.67,0],.139,bronze);
    G.round(0,4.32,0,.026,.42,edge,.17,1.09,6)
   }else{
    G.bar([u-R,H,.02],[u+R,H,.02],.121,green);
    for(let j=-2;j<=2;j++){
     const dy=rise*(1-.31*Math.abs(j));
     G.bar([u+j*.72,H,.02],[u+j*.72,H+dy,.02],.089,iron);
     if(!j)ribbon(G,u,H,.02,.84,i?-1:1)
    }
   }
   for(let s of [-1,1])for(let j=0;j<4;j++){
    const t=(j+.12)/4.2;
    let x=u+s*(R+.21)*t,y=H+rise*(1-.56*t-.34*t*t);
    spray(G,j===2&&i%2===0?1:3,x,y-.18,.58,2.02,1.29+draw9()*.5,-.15,.08*s,1);
    if(draw9()>.29)ivy(G,x,y+.34,.73,1.81,.6+2.27*draw9(),.16*s)
   }
  },big?4.05:3.53)
 }
 // The fallen east bay still has its springing. Its missing stone lies
 // in the bed below. The opposite wing steps down to the old nursery.
 for(let s of [-1,1]){
  for(let i=0;i<5;i++){
   const u=s*(15.89+1.56*i),v=.05+i*i*.089;
   const h=(s<0?[2.77,2.11,1.53,1.08,.67]:[1.25,.89,.54,.39,.31])[i];
   const Q=frame(...G.at(u,v),-.144*i*s);
   piece('wall'+s+'/'+i,Q,0,0,.9,.68,h+.32,()=>{
    Q.hit(0,0,1.63,1.04,'rose wall');
    let N=Math.ceil(h/.76);
    for(let j=0;j<N;j++)masonry(Q,.039*j,h*j/N,0,1.68,h/N+.007,1.07,j?stone:foot,.86,.145);
    masonry(Q,0,h,0,1.77,.19,1.26,cut,.91,.18);
    ivy(Q,.1,h+.17,.69,1.52,h*.92)
   });
   if(i%2===0)briarBed(Q,0,.91,1.59,.94,0,3)
  }
 }
 const remnant=geometry.length;
 for(let j=0;j<4;j++){
  const u=9.68+j*.29,y=4.48+j*.41;
  masonry(G,u,y,0,1.03,.46,.89,foot,.82,.12,.17)
 }
 cutTag(remnant,'09-pier4');
 for(let i=0;i<6;i++){
  const Q=frame(...G.at(10.61+i*.62,1.26+draw9()*.63),draw9()*2.18);
  masonry(Q,0,-.07,0,.73,.19+draw9()*.53,.59,pale,.68+draw9()*.27,.14,.14);
  if(i%2===0)thorn(Q,0,.024,.17,1.58,1.11,1)
 }
 G.hit(12.14,1.61,3.56,1.09,'fallen arch');
 flags(G,0,1.32,6,6,1.19,.96);flags(G,-8.25,.15,7,3,1.26,.94);
 flags(G,6.73,0,4,4,1.07,.91);flags(G,.04,10.53,3,7,.96,1.06);
 for(let s of [-1,1]){
  briarBed(G,s*5.88,4.07,4.11,.88,.05*s,6);
  briarBed(G,s*3.96,10.41,4.71,.69,pi*.5,7)
 }

 // A lean-to facing the worn way back to the battery. A missing run of
 // shingles leaves the potting frame open to the rain on the east end.
 function pot(F,x,y,z,k,plant=false){
  const ring=(b,r,h,t,m,g)=>F.round(x,y+b*k,z,r*k,h*k,m,t*k,g,8);
  ring(0,.22,.52,.36,cloth,.69);ring(.48,.384,.107,.381,cloth,1.06);
  ring(.574,.312,.02,.299,soot,.49);
  if(plant){
   spray(F,1,x,y+.55*k,z,k*1.28,.97*k,.24,.23,1.19);
   spray(F,2,x,y+.56*k,z,k*1.32,1.51*k,-.11,-.72,1.34)
  }
 }
 const roof=(v)=>5.04-v*.36;
 for(let i=0;i<3;i++){
  const u=[-5.69,.82,5.48][i];
  piece('shed-post'+i,J,u,-.14,.45,2.24,5.87,()=>{
   for(let v of [-1.64,1.72]){
    let h=roof(v)-.22;
    J.hit(u,v,.61,.61,'potting post');
    masonry(J,u,-.08,v,.77,.69,.77,foot,.86,.15);
    J.B(u,.59,v,.34,h-.59,.35,ash,.71);
    for(let j of [.64,h-.26])J.B(u,j,v,.378,.137,.389,iron,.92);
    J.bar([u,h-1.08,v],[u,h-.16+.31*Math.sign(v),v-Math.sign(v)*1.21],.19,oak,.72);
    if(v>0)for(let s of [-1,1])if((i||s>0)&&(i<2||s<0))J.bar([u,h-.98,v],[u+s*1.03,h-.14,v],.17,ash);
    if(v>0&&i!==1){
     for(let j=0;j<3;j++)spray(J,j===1?0:3,u,.05+1.13*j,v+.24,1.98,1.61,-.25,.17,.93);
     ivy(J,u,h,v+.29,1.5,1.92,-.33)
    }
   }
  })
 }
 piece('shed',J,0,0,6.59,2.58,6.21,()=>{
  for(let z of [-1.64,1.72])J.B(-.21,roof(z)-.41,z,12.87,.29,.28,oak,.89);
  for(let i=0;i<=10;i++){
   const x=-6.17+i*1.23;
   let e=i===2?.04:i===1?1.03:2.53;
   J.bar([x,roof(-2.16)-.1,-2.16],[x,roof(e)-.1,e],.213,ash,.83,.25)
  }
  for(let t=0;t<7;t++){
   let z=-2.22+t*.683;
   for(let j=0;j<13;j++){
    if(j<4&&t>2&&(j===2||j===1||draw9()>.68))continue;
    const x=-6.64+j*1.014+.19*(t%2),w=1.008,z2=z+.718+.086*draw9();
    const p=(u,v,y)=>J.P(x+u,roof(v)+y,v);
    quad(p(0,z,.07),p(w,z,.07),p(w,z2,.139),p(0,z2,.139),slate,.61,.54,.64+draw9()*.38);
    quad(p(0,z2,.139),p(w,z2,.139),p(w,z2,.043),p(0,z2,.043),foot,.64,.15,.61)
   }
  }
  for(let x of [-5.88,-2.12,1.03,1.74,2.81,4.88,5.64]){
   ivy(J,x,4.22,2.66,2.32,.66+draw9()*1.61,.26);
   spray(J,3,x,4.15,2.48,2.21,1.52,.94,-.08,1.07)
  }
  J.bar([-5.67,4.51,-.63],[.87,4.51,-.63],.138,oak,.9);
  for(let x of [-5.57,.78])J.bar([x,4.51,-.63],[x,5.13,-.63],.133,iron);
  for(let u of [-4.36,-3.07,-1.71,-.82]){
   let k=draw9()*.49+.71;
   J.bar([u,4.51,-.63],[u,3.51,-.63],.034,rope,.92);
   for(let s of [-1,1])spray(J,s===1?1:3,u,3.53,-.63,k*1.06,-1.22*k,.14,s*.57,1.15);
   ribbon(J,u,3.62,-.65,.41)
  }
 },3.32);
 piece('rack',J,-.19,-1.52,5.92,.33,4.91,()=>{
  for(let h of [.81,2.12,3.91])J.B(-.11,h,-1.62,11.36,.17,.16,ash,.77);
  for(let j=0;j<22;j++){
   if(j===7||j===9||j===8||j===13)continue;
   const x=-5.38+.511*j;
   J.bar([x,.38,-1.6],[x+.13*draw9(),j===6?2.88:4.34+.42*draw9(),-1.59],.39,oak,.56+.3*draw9(),.085)
  }
  J.hit(-.11,-1.62,11.36,.25,'slat wall');
  J.bar([1.04,.69,-1.42],[5.51,3.91,-1.42],.21,ash,.79);
  for(let j=0;j<5;j++)spray(J,j%2?3:1,1.6+.78*j,.16,-1.19,1.89,1.82+draw9()*1.74,-.15,.11,.87)
 });
 J.hit(-2.42,-.45,5.36,1.33,'Nell\u2019s bench');
 for(let u of [-4.68,-.14])for(let z of [-.86,.027])J.B(u,0,z,.25,1.13,.25,ash,.73);
 J.B(-2.42,.35,-.45,4.84,.12,1.03,oak,.63);
 J.B(-2.42,.89,-.45,4.93,.19,1.17,ash,.83);
 for(let j=0;j<3;j++)J.B(-2.42,1.08+.008*j,-.91+.458*j,5.32,.14,.44,oak,.97-.12*j);
 for(let [x,y,z,k,p] of [[-4.48,1.23,-.44,1.13,1],[-3.59,1.23,-.76,.84],[-3.02,1.23,-.23,.7],[-.61,1.23,-.69,.93,1],[.01,1.23,-.12,.66],[-3.64,.47,-.23,.69],[-4.34,.47,-.31,.63],[4.19,.03,.58,1.81,1],[3.15,.03,1.15,1.04],[4.63,.03,1.46,1.18]])pot(J,x,y,z,k,p);
 J.hit(4.04,.91,2.14,1.71,'clay pots');
 J.B(-2.06,1.244,.07,1.21,.019,.49,'royalKeepLinenFoldSign',1.03);
 J.B(-2.06,1.261,.18,.77,.021,.08,cloth,1.32);
 ribbon(J,-1.97,1.266,.321,.61,-1);
 for(let x of [1.91,2.37]){
  J.bar([x,.08,.13],[x+.31,2.76,-1.49],.081,oak,1.12);
  J.B(x,.06,.17,.43,.58,.087,iron,.86)
 }
 const hanger=geometry.length;
 J.B(.82,3.67,2,.117,.121,.94,iron);
 J.bar([.82,3.72,2.33],[.82,3.11,2.33],.042,bronze);
 epLightLantern('ba09-work',...J.P(.82,2.84,2.33));cutTag(hanger,'09-shed-post1');
 flags(J,-1.23,2.39,9,4,1.16,.88);
 briarBed(J,5.73,1.88,1.51,1.05,.31,4);
 briarBed(J,-7.49,.91,3.78,1.37,-.19,6);
 briarBed(J,8.74,.01,4.16,1.31,-.17,7);
 flags(frame(2428,87),0,0,3,5,1.21,1.06);
 flags(frame(2401.94,101.8,-.22),0,0,3,5,1.06,1.37);
 flags(frame(2359,56.9,.42),0,0,6,3,1.11,1.13);
 for(let [x,z,a,w] of [[2359,51.1,.33,8],[2374.71,58.21,.17,5.17],[2387,50.11,-.11,5.8],[2395,59,.07,3.4],[2409.71,89.23,-.27,7.4],[2423,85.96,.37,3.25],[2433,87,-.14,3.6],[2404.98,100.18,pi*.52,5.24]]){
  const Q=frame(x,z,a);
  briarBed(Q,0,0,w,.89,.01,Math.ceil(w*1.31));
  for(let j=0;j<w/1.57;j++){
   if(draw9()<.26)continue;
   masonry(Q,-w*.5+j*1.57,-.08,.47+.32*draw9(),1.46,.16+.32*draw9(),.51,foot,.76,.12)
  }
 }

 // A nursery lost to the wood on the west side. A few espalier rails
 // and stone beds remain, buried further as the path leaves the court.
 for(let [i,x,z,a] of [[0,2332.1,28.73,-1.21],[1,2346.8,31.8,-1.31],[2,2330.2,18,-.24],[3,2341,19,-.07]]){
  const P=frame(x,z,a),d=i===1?4.6:3.61;
  P.hit(0,0,2*d,2.04,'nursery bed');
  tile(P,0,0,d*2,1.95,foot,.048,.52,2.14);
  for(let s of [-1,1]){
   const n= Math.ceil(2*d/1.73);
   for(let j=0;j<n;j++){
    let t=(2*j+1)/n-1;
    masonry(P,t*d,-.11,s*.99,2*d/n-.033,.39+.28*draw9(),.41,foot,.71+.18*draw9(),.123)
   }
   masonry(P,d*s,-.09,0,.42,.52,1.62,cut,.84,.148);
   if(i<2){
    P.bar([s*(d-.66),.1,0],[s*(d-.56),i===1&&s>0?1.94:3.65,.19],.189,ash,.91);
    P.bar([-d+.49,2.93-.5*s,0],[d-.43,i?1.57-.32*s:2.88-.5*s,.12],.122,oak,.71)
   }
  }
  if(i<2)for(let k=0;k<4;k++){
   let x=(k-1.5)*d*.42,t=i?-.18:.07;
   knot(P,[[x,.034,.12,.16],[x+.42,.92,-.08,.11],[x-.23,1.84,.21,.091],[x+.13,2.66+t*x,.21,.043],[x+.84,2.87+t*x,.24,.018]],4);
   spray(P,k%2?0:3,x,1.24,.22,2.36,1.86+t*x,-.11,.13,.91)
  }
  briarBed(P,0,.41,d*1.9,i>1?1.77:2.01,-.03,8);
  briarBed(P,.39,-.61,d*1.71,1.14,.09,5);
  leaves(P,d-.37,.052,-1.41,3.81,2.71)
 }
 if(S.assets)DF_ASSETS.zone(c,a=>{
  a.terrain({rect:[2317,11,2459,112],feather:4,note:'BA09 \u00b7 The Rose Gallery'});
  const tree=(name,x,z,s,angle=draw9()*tau,solid=true)=>{
   a.place(name,{x,z,rot:angle,scale:s,exact:true,contact:solid,collide:solid,seed:918,wear:.71,tint:[.83,.87,.79]});
   S.assets++;if(solid)S.trees++
  };
  const trees=['spruce_wildwood_a','yew_wildwood_a','hawthorn_plains_b','oak_wildwood_b','snag_wildwood_b','spruce_wildwood_b','holly_wildwood_a'];
  for(let [n,x,z,h] of [
   [0,2323,18,1.07],[5,2327,22,.75],[3,2325,33,1.16],[6,2328,36,.74],[4,2337,40,.9],[2,2345.89,37.36,.82],[1,2347,16,.92],
   [5,2357,13,.96],[0,2361,13.9,1.28],[6,2364,13,.67],[1,2382,13.7,.94],[4,2387,14,1.26],[5,2394,16,.91],[2,2399,21,.69],
   [3,2348.4,46.36,.85],[1,2352,52.52,.7],[6,2355,49.1,.72],[4,2344.73,66.31,.94],[5,2357.71,61.48,.71],[2,2395.7,45,.82],
   [0,2439.2,92.1,1.02],[6,2436.8,94.2,.8],[4,2431.8,96.3,.98],[5,2411,88,.72],[1,2407,85,.65],[2,2407,97.41,.82]
  ])tree(trees[n],x,z,h);
  tree('handcart_a',2411.9,97.36,1.17,.38);
  tree('barrel_a',2428.31,97.45,1.07);
  tree('barrel_a',2429.48,97.84,.79);
  const border=(path,w,layer,plantOnly=false)=>{
   for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],l=Math.hypot(u-x,v-z),F=frame(x,z,Math.atan2(z-v,u-x));
    if(!plantOnly)a.ground({layer,poly:[F.at(-.35,-w),F.at(l+.35,-w*.87),F.at(l+.33,w),F.at(-.32,w*.93)]});
    for(let s of [-1,1])for(let j=draw9()*1.43;j<l;j+=1.44+draw9()*2.54){
     const t=(w+.39+draw9()*.99)*s,[a1,b1]=F.at(j,t);
     a.decal('moss_a',{x:a1,z:b1,rot:F.a+draw9(),scale:1.21+draw9()*1.84,alpha:.61,tint:.74});
     let n=draw9();
     tree(n<.18?'fern_a':n<.42?'grass_plains_d':n<.59?'bramble_a':'tuft_wild_a',a1,b1,.47+.64*draw9(),draw9()*tau,false);
     if(n<.37)leaves(F,j,.041,t*.87,2.41+draw9(),1.79,.88)
    }
   }
  };
  border([[2358,18.1],[2367,17.14],[2374.4,17.1],[2382.8,17.38],[2389.9,19.3]],2.48,'cobble');
  border([[2361.0,19.93],[2355.36,20.47],[2349.8,21.4],[2339.8,23.58],[2338.14,31.03],[2342.31,38.45],[2348.73,42.05],[2351.72,46.65],[2354.15,49.01],[2356.72,49.21],[2358.3,56.65]],1.49,'earth');
  border([[2411.8,97.23],[2416.87,94.51],[2421.42,94.41],[2425.76,95.22],[2427.1,89.14]],1.68,'earth');
  border([[2342,64],[2356,59],[2366,54],[2374,53.2],[2386,54],[2398.9,54]],2.06,'cobble',true);
  border([[2428,85],[2426,90],[2416,93],[2407,94],[2403,96],[2402.62,102.14],[2400.03,105.72],[2396.21,108.22],[2394.6,120.8],[2389,122]],1.72,'cobble',true);
  for(let [x,z,s] of [[2352,49,4],[2338,40,4],[2359.27,61.89,3.2],[2393,24,3.9],[2397,45,2.1],[2384,14.8,2.1],[2429,97,2.1],[2438,94,4.2],[2407,87.4,4.2],[2418,89,1.91]]){
   for(let i=0;i<8;i++){
    const t=i*2.47,r=s*(.33+draw9()*.68),xx=x+r*cos(t),zz=z+r*.71*sin(t);
    tree(['fern_a','bramble_a','tuft_wild_a','grass_plains_b'][i%4],xx,zz,.63+.52*draw9(),draw9()*tau,false);
    if(i%2===0)a.decal('moss_a',{x:xx,z:zz,rot:t,scale:1.86+draw9(),alpha:.75,tint:.78})
   }
  }
 });
 detail.faces=geometry.length-first9;detail.solids=solids.length-blocks9;detail.assets=(S.assets||0)-ac9;

 // BA11 \u00b7 The Caretaker\u2019s Shed. All dimensions in metres. The long
 // work walls run south. Both the porch and the cart doors are open.
 {
 const start10=geometry.length,solid10=solids.length,asset10=S.assets||0,roll=localRandom(760012);
 const x=2364.4,z=81.64,F=frame(x,z,pi),W=10.8,D=16,H=5.78;
 const {P,B,at,hit,bar}=F;
 const west=frame(...at(W,0),pi*1.5),east=frame(...at(-W,0),pi*.5),back=frame(...at(0,-D)),front=frame(...at(0,D),pi);
 const A=CASTLE_GROUNDS.ba10={name:'The Caretaker\u2019s Shed',x,z,places:[],covers:[]};
 const id='ba10-shed',name=A.name;
 // BA12. The wardens hung the name from the door before they took a body in.
 // The same punched brass strips survive on the biers and beside the book.
 const patina=localRandom(487322),candles=A.votives=[],lamps=A.lamps=[];
 function nameplate(Q,u,y,v,k,lean){
  const p=(a,b,c=0)=>[u+k*(a*cos(lean)+b*sin(lean)),y+k*(b*cos(lean)-a*sin(lean)),v+k*c];
  const pts=[[-.067,0],[.067,0],[.127,-.078],[.12,-.378],[-.117,-.369],[-.129,-.084]];
  for(let j=2;j<6;j++)tri(...[pts[0],pts[j-1],pts[j]].map(a=>Q.P(...p(...a))),bronze,null,1.28);
  function etch(a,b,y,t,mat,k){
   quad(Q.P(...p(a,y,.018)),Q.P(...p(b,y,.018)),Q.P(...p(b,y+t,.018)),Q.P(...p(a,y+t,.018)),mat,.16,.02,k)
  }
  etch(-.112,.109,-.339,.021,edge,.911);
  Q.bar(p(0,.084,.012),p(0,-.066,.012),.036*k,iron,.73);
  for(let j=0;j<3;j++){
   const b=-.156-j*.049;
   etch(-.072,.066-patina()*.053,b,.016,soot,.79)
  }
 }
 function tally(Q,a,b,y,v,n,sag){
  const drop=t=>y-sag*4*t*(1-t);
  const point=t=>[a+t*(b-a),drop(t),v];
  for(let j=0;j<12;j++)Q.bar(point(j/12),point((j+1)/12),.039,rope,.82);
  for(let i=0;i<n;i++){
   const t=(i+.31+patina()*.38)/n;
   const [u,h]=point(t);
   if(i===2||i===n-1)ribbon(Q,u,h,v,.45+patina()*.24,i%2?1:-1);
   else nameplate(Q,u,h-.044,v+.018,.73+patina()*.38,.29-patina()*.52)
  }
 }
 function votive(Q,u,y,v,h,k=1){
  const r=.084*k,b=.02*k;
  // One low-poly body per taper. Two flat wax runs follow the lit side.
  Q.round(u,y,v,r,h+b,rope,.92*r,1.29,7);
  const top=y+h+b;
  for(let j=0;j<2;j++){
   const a=patina()*tau,d=.028+patina()*h*.63;
   const facet=(angle,l)=>Q.P(u+r*1.06*cos(angle),top-l,v+r*1.06*sin(angle));
   tri(facet(a-.24,0),facet(a+.24,0),facet(a,d),pale,null,1.18)
  }
  const tip=top+.032;
  for(let j=0;j<2;j++){
   const p=(a,b)=>Q.P(u+(j?0:a)*k,tip+b*k,v+(j?a:0)*k);
   tri(p(-.027,0),p(.027,0),p(.006,.114),'light',null,1.17,true)
  }
  candles.push([...Q.P(u,tip+.043,v),k])
 }
 function wax(Q,u,v,k=1){
  for(const [a,b,h,r] of [[0,0,.43,1],[-.25,.132,.22,.92],[.18,.196,.11,.71],[.282,-.098,.32,.88]])
   votive(Q,u+a*k,.048,v+b*k,h*k,r*k);
  shade(...Q.at(u,v),.91*k,.54*k,.46);
  leaves(Q,u+.32,.056,v-.18,1.76*k,1.07*k,.78)
 }
 // A folded piece of stamped tin, with an open vent and four iron ribs.
 function cage(Q,u,y,v,id){
  const ring=(b,r,d,t,m,k)=>Q.round(u,y+b,v,r,d,m,t,k,8);
  ring(-.088,.159,.072,.242,iron,.93);
  ring(-.026,.241,.051,.218,bronze,1.06);
  // The original lamp supplies the lit glass.
  ring(.302,.248,.062,.242,bronze,1.11);
  ring(.36,.248,.14,.115,green,.9);
  ring(.5,.117,.057,.097,iron,.71);
  for(let i=0;i<5;i++){
   const a=i*tau/5;
   Q.bar([u+cos(a)*.188,y,v+sin(a)*.188],[u+cos(a)*.195,y+.33,v+sin(a)*.195],.034,iron,.71)
  }
  lamps.push([...Q.P(u,y+.156,v),id])
 }

 A.places.push({id,name,x:2364.4,z:62.9});
 c.landmark({id,name:'Castle grounds \u00b7 '+name,short:name,x:2364.4,z:62.9});
 function room(key,u,v,w,d,h,body,y=.81){
  let start=geometry.length;
  body();cutTag(start,'10-'+key);cover('10-'+key,...at(u,v),w,d,h,y);A.covers.push('ba02-10-'+key)
 }
 function wood(Q,u,y,v,w,h,d,k=1,m=ash){
  Q.B(u,y,v,w,h,d,m,k);
  if(d>.2&&h>1.2)Q.B(u,y+.13,v,w+.034,.088,d+.034,iron,.87)
 }
 function lantern(Q,u,y,v,id){
  Q.bar([u,y+.54,v],[u,y+.89,v],.049,iron);
  epLightLantern('ba10-'+id,...Q.P(u,y,v));cage(Q,u,y,v,id)
 }
 function copper(Q,u,y,v,k=1){
  Q.round(u,y,v,.32*k,.72*k,green,.43*k,.87,9);
  Q.round(u,y+.71*k,v,.47*k,.11*k,bronze,.46*k,1.04,9);
  Q.round(u,y+.82*k,v,.39*k,.013*k,soot,.39*k,.68,9)
 }
 // The split between boards and their lower sill lines up through the passage.
 const wing=(19.72*15.62*2.5-4*W*D)/7,near=D-1.31,far=near-wing,V=(near+far)*.5;
 Object.assign(A,{hall:[W*2,D*2],annex:[7,wing],floorArea:4*W*D+7*wing,near,far});
 function paint11(n,a,b,c,d,k=1,l=0,t=0,r=1,h=1){
  const uv=(u,v)=>[((n&1)+.012+.976*u)*.5,((n>>1)+.012+.976*v)*.5];
  furnQuad(a,b,c,d,'ba11Oak',[uv(l,h),uv(r,h),uv(r,t),uv(l,t)],k)
 }
 function plank(Q,lo,hi,y,v,top,k,n=1,t=0,b=1){
  const a=roll()*.12,f=roll()<.5;
  paint11(n,Q.P(lo,y,v),Q.P(hi,y,v),Q.P(hi,top,v),Q.P(lo,top,v),k,f?1-a:a,t,f?.02:.98,b)
 }
 function wall(Q,lo,hi,win,seed,h=H){
  let len=hi-lo,u=(lo+hi)/2;
  Q.hit(u,0,len,.49,'shed wall');
  const count=Math.ceil(len/1.66);
  for(let k=0;k<count;k++){
   const a=lo+len*(k+.5)/count;
   masonry(Q,a,-.12,0,len/count+.008,.91,.63,foot,.74+.16*roll(),.16);
   masonry(Q,a,.79,0,len/count+.005,.19,.68,cut,.69,.071)
  }
  Q.B(u,.98,0,len,.22,.55,ash,.63);
  const bottom=1.94,head=h-1.25;
  function panel(a,b,y,top){
   Q.B((a+b)*.5,y,0,b-a,top-y,.238,ash,.53);
   const m=Math.ceil((b-a)/4.7);
   for(let j=0;j<m;j++){
    const l=a+(b-a)*j/m,r=a+(b-a)*(j+1)/m,k=.93+roll()*.17;
    for(let sign of [-1,1])plank(Q,l,r,y,.123*sign,top,k,1,(h-top)/(h-1.17),(h-y)/(h-1.17));
    if(top-y>2.6){
     const q=l+.54+roll()*(r-l-.9);
     Q.bar([q,1.2,.157],[q+.068,top-.29,.157],.062,ash,.66,.105)
    }
   }
  }
  if(win){
   panel(lo,u-1.28,1.17,h);panel(u+1.28,hi,1.17,h);
   panel(u-1.28,u+1.28,1.17,bottom);panel(u-1.28,u+1.28,head,h);
   for(let i=-2;i<=2;i++)if(i!==seed)Q.bar([u+.417*i,bottom,0],[u+.417*i+roll()*.09,head,0],.071,iron);
   for(let s of [-1,1])Q.B(u+s*1.31,bottom-.1,0,.143,head-bottom+.26,.43,oak,.83);
   Q.bar([u-1.47,2.11,.24],[u+1.33,head-.34,.25],.172,ash,.78,.238);
   if(len>6&&seed>0){
    Q.B(u-1.96,bottom,.233,1.18,head-bottom,.16,ash,.78);
    plank(Q,u-2.55,u-1.37,bottom,.319,head,1.1);
    for(let y of [2.13,head-.31])Q.B(u-1.82,y,.352,1.23,.106,.087,iron,.88)
   }
  }else panel(lo,hi,1.17,h);
  for(let s of [-1,1]){
   Q.B(u,h-.47,.15*s,len,.35,.26,oak,.71);
   plank(Q,lo,hi,h-.47,.286*s,h-.12,1.08,2,.024,.21);
   if(win){
    Q.B(u,bottom-.09,.22*s,3.12,.21,.42,ash,.73);
    Q.B(u,head-.14,.22*s,3.03,.21,.28,oak,.79)
   }
   const j=s<0?lo+.21:hi-.21;
   wood(Q,j,.42,0,.38,h-.42,.59,.77);
   Q.B(j,h-.81,0,.424,.16,.63,iron,.94);
   Q.bar([j,h-1.95,.263],[j-s*1.57,h-.4,.263],.23,ash,.79);
   for(let y of [1.31,h-1.15])Q.B(j,y,.315,.097,.086,.081,bronze,.93)
  }
  if(!win)Q.bar([lo+.54,1.32,.21],[hi-.52,h-.51,.21],.26,ash,.74);
  for(let j=0;j<2;j++)ivy(Q,lo+.49+roll()*(len-.98),h-.22,.369,1.38+roll(),.85+roll()*(h-2.35),.29*roll());
 }
 // Independent cuts keep the far wall and furnace visible from the gallery.
 for(let s of [-1,1]){
  const Q=s>0?west:east;
  const spans=s>0?[[-D,-8],[-8,0],[0,6.24],[12.66,D]]:[[-D,-8],[-8,0],[0,8],[8,D]];
  spans.forEach(([l,r],i)=>room('side'+s+'/'+i,s*W,(l+r)/2,.42,(r-l)/2,H,()=>wall(Q,s>0?-r:l,s>0?-l:r,r-l>5&&!(s<0&&i===1),s)));
  room('front'+s,s*(W+3.92)/2,D,(W-3.92)/2,.48,H,()=>wall(front,s>0?3.92:-W,s>0?W:-3.92,false,s));
  room('rear'+s,s*(W+2.43)/2,-D,(W-2.43)/2,.48,H,()=>wall(back,s>0?-W:2.43,s>0?-2.43:W,true,-s))
 }
 room('passage',W,9.45,.48,3.27,H,()=>{
  B(W,4.07,9.45,.58,1.72,6.44,ash,.71);
  for(let v of [6.41,12.49]){
   bar([W,3.16,v],[W,4.17,v+(v<8?1:-1)],.228,oak,.89);
   B(W,3.73,v,.69,.19,.66,iron)
  }
 },3.04);
 const outer=frame(...at(W+7,V),pi*1.5);
 room('shop',W+7,V,.41,wing/2,4.37,()=>wall(outer,-wing/2,wing/2,true,1,4.36));
 for(let s of [-1,1]){
  const v=s>0?near:far,Q=frame(...at(W+3.5,v),s>0?pi:0);
  room('end'+s,W+3.5,v,3.53,.49,H,()=>{
   wall(Q,-3.5,3.5,true,-s,4.36);
   for(let i=0;i<2;i++){
    const a=W+3.5*i,b=a+3.5;
    paint11(1,P(a,4.27,v),P(b,4.27,v),P(b,5.98-(b-W)*.225,v),P(a,5.98-(a-W)*.225,v),.88,0,.18,1,.51)
   }
   bar([W,5.78,v+s*.2],[W+7,4.23,v+s*.2],.236,oak,.84)
  })
 }
 // Bands, rivets and diagonal ledges on two doors left swung out
 // against the front. Each leaf has its own collision and camera test.
 for(let s of [-1,1]){
  const a=pi-s*(s===1?.61:.43),Q=frame(...at(s*4.02,D+.29),a);
  const [X,Z]=Q.at(s*1.9,0);
  room('door'+s,x-X,z-Z,1.93,1.19,5.17,()=>{
   Q.hit(s*1.9,0,3.83,.24,'shed door');
   for(let j=0;j<8;j++)Q.B(s*(.239+j*.474),.07,0,.466,4.89-.12*roll(),.21,oak,.63+roll()*.32);
   for(let t of [-1,1])plank(Q,s*.021,s*3.773,.14,t*.116,4.77,1.16);
   for(let h of [.67,3.96]){
    Q.B(1.77*s,h,0,3.61,.18,.326,iron,1.06);
    for(let i of [.31,1.26,2.81,3.42])Q.B(s*i,h+.051,.176,.079,.083,.072,bronze,1.34)
   }
   Q.bar([s*.23,.83,.175],[s*3.55,3.91,.175],.21,ash,.95);
   hoop(Q,s*3.35,2.06,.213,.205,bronze,1.11);
   Q.B(s*3.35,2.24,.209,.141,.137,.119,iron);
   if(s<0)ribbon(Q,s*3.35,1.9,.217,.82,-1);
   ivy(Q,s*.95,4.93,.23,2.28,1.97,.42*s)
  })
 }
 // The ridge has settled over the central bent. A slipped patch on the
 // west slope exposes battens, with creeper spilling over the broken edge.
 const cap=u=>10.72-Math.abs(u)*.894;
 const roofY=(u,v)=>12.62-.622*Math.abs(u)-(.67-.032*Math.abs(u))*cos(v*.094)+.115*sin(v*.43+u*.21);
 room('roof',0,.62,W+1.43,D+2.64,13.3,()=>{
  for(let d of [-D,D]){
   const m=Math.sign(d);
   B(0,H-.57,d,W*2+.43,.48,.75,ash,.74);
   for(let j=-4;j<4;j++){
    let a=j*2.7,b=a+2.7;
    for(let s of [-1,1]){
     const p=(u,y)=>P(u,y,d+.118*s);
     paint11(1,p(a,H-.24),p(b,H-.24),p(b,roofY(b,d)),p(a,roofY(a,d)),.84+roll()*.16,j%2?.92:0,.02,j%2?.1:1,.97)
    }
    B(a,5.52,d,.2,roofY(a,d)-5.52,.397,ash,.72)
   }
   for(let s of [-1,1]){
    bar([0,12.29,d+m*.22],[s*10.72,5.64,d+m*.22],.28,oak,.85,.41);
    bar([s*3.62,5.57,d+m*.23],[s*7.14,7.78,d+m*.23],.22,ash,.92);
    for(let j=0;j<3;j++)ivy(F,s*(6.48+j*1.63),roofY(6.48+j*1.63,d)-.4,d+.52*m,1.64,1.32+roll()*2.36,s*.43)
   }
   B(0,8.85,d+.17*m,2.18,2.15,.086,soot,.54);
   for(let j=0;j<6;j++)B(0,8.83+j*.37,d+.24*m,2.35,.146,.17,oak,.87)
  }
  for(let s of [-1,1]){
   const f=(a,v,l=.08)=>P(s*a,roofY(s*a,v)+l,v);
   const p=(a,v,l=.08)=>[s*a,roofY(s*a,v)+l,v];
   for(let j=0;j<19;j++){
    const v=-16.86+1.872*j;
    bar(p(0,v,-.23),p(11.89,v,-.23),.189,ash,.69,.26);
    if(j%4===1){
     bar([s*W,5.54,v],[0,5.54,v],.31,oak,.81,.39);
     bar([s*6.31,5.6,v],[s*3.11,9.97,v],.243,ash,.76)
    }
   }
   for(let j=0;j<6;j++){
    const a=-17.07+j*5.69,b=a+5.69;
    for(let k=0;k<3;k++){
     const r=k*4,t=r+4,worn=s>0&&j===2&&k===1;
     const slate11=(x,y,e,g,l,h,c,d)=>paint11(0,f(y,e),f(y,g),f(x,g),f(x,e),.88+roll()*.12,l,h,c,d);
     const l=roll()*.23,r1=.79+roll()*.21,t1=roll()*.22;
     if(!worn){
      const e=a+(b-a)*(.24+roll()*.52),flip=roll()<.5;
      const phase=.18+roll()*.54;
      slate11(r,t,a,e,flip?l:r1,t1,flip?phase:1-phase,.94);
      slate11(r,t,e,b,flip?.99:.01,t1,flip?phase:1-phase,.94)
     }
     else{
      for(let m=0;m<5;m++)for(let n=0;n<5;n++){
       if(m===2&&(n>0&&n<4)||m===1&&n===2||m===3&&n===1)continue;
       slate11(r+.8*m,r+.8*(m+1),a+n*1.138,a+(n+1)*1.138,n/5,m/5,(n+1)/5,(m+1)/5)
      }
      for(let i=0;i<5;i++)bar(p(4.56+i*.63,a,-.11),p(4.56+i*.63,b,-.11),.126,oak,.79)
     }
    }
    bar(p(12,a,-.084),p(12,b,-.084),.28,ash,.79,.36);
    if(s===1)bar(p(0,a),p(0,b),.41,slate,.91,.38)
   }
   for(let v of [-17.08,17.08])bar(p(0,v),p(12,v),.312,oak,.88,.38);
   for(let i=0;i<9;i++){
    const v=-15.72+3.77*i+roll()*1.9;
    if(s===1&&v>2)continue;
    const a=8.69+roll()*2.28;
    sprig(2,f(a+1.24,v-1.59,.21),f(a+1.24,v+1.67,.21),f(a-.58,v+1.67,.21),f(a-.58,v-1.59,.21),.83);
    if(i%2)ivy(s>0?west:east,-s*v,5.17,1.26,2.58,1.32+roll()*1.36,.35*s)
   }
   // A smaller roof over the hoist protects the open double doors.
   for(let j=0;j<2;j++){
    const a=j*3,b=a+3,y=(u,v)=>P(u*s,cap(u)+.065,v);
    paint11(0,y(b,D-.1),y(b,D+3.17),y(a,D+3.17),y(a,D-.1),1,j?.8:.12,0,j?.03:.84,.95)
   }
   for(let v of [D,D+1.53,D+3.17])bar([0,10.57,v],[s*6,5.24,v],.281,oak,.88,.38);
   bar([s*5.82,5.26,D],[s*5.82,5.26,D+3.19],.32,ash,.82,.34)
  }
  // Louvered vents above the kiln and the potting bay. One still has its shutter.
  for(let [s,v,w] of [[1,7.79,2.31],[-1,-10.32,1.84]]){
   const Q=frame(...at(s*8.97,v),s<0?pi/2:-pi/2);
   const top=10.18+w*.878;
   Q.B(0,6.51,-.06,w*2,3.61,.24,ash,.84);
   plank(Q,-w,w,6.55,.073,10.12,1.03);
   for(let d of [-1,1]){
    paint11(1,Q.P(0,10.06,0),Q.P(d*w,10.06,0),Q.P(d*w,10.21,0),Q.P(0,top,0),.85,.1,.14,.83,.94);
    paint11(1,Q.P(w*d,6.57,0),Q.P(w*d,10,-5.7),Q.P(w*d,10.23,-5.7),Q.P(w*d,10.23,0),.82);
    paint11(0,Q.P(d*(w+.36),9.83,-6.24),Q.P(d*(w+.36),9.83,.49),Q.P(0,top+.16,.49),Q.P(0,top+.16,-6.24),.89,.11,.03,.98,.84);
    Q.bar([d*(w+.36),9.81,.48],[0,top+.15,.48],.246,oak,.85,.31);
    Q.bar([d*(w+.36),9.76,.48],[d*(w+.36),9.76,-6.34],.19,ash,.83);
    Q.B(d*(w-.11),6.65,.11,.22,3.44,.28,oak,.91);
    Q.bar([0,9.92,.16],[d*w*.48,10.97,.14],.123,oak,.84);
   }
   Q.B(0,top+.03,-2.86,.29,.26,6.82,slate,.88);
   Q.B(0,7.4,.12,2.48,2.02,.109,soot,.43);
   for(let j=0;j<5;j++)if(j!==1||s===1)Q.bar([-1.25,7.58+.39*j,.246],[1.25,7.58+.39*j-(j===2?.142:.01),.226],.165,ash,.93,.213);
   Q.B(0,7.24,.193,2.86,.178,.35,oak,.87);
   Q.B(0,9.42,.183,2.86,.197,.29,oak,.88);
   Q.B(0,7.39,.28,.145,2.09,.16,iron,.81);
   if(s>0){
    Q.B(-1.75,7.4,.23,.89,2.09,.179,ash,.79);
    plank(Q,-2.18,-1.32,7.42,.326,9.49,1.09);
    for(let h of [7.76,9.26])Q.B(-1.74,h,.38,.94,.102,.073,iron)
   }
   ivy(Q,w-.19,9.92,.58,2.32,2.71,-.31);
   ivy(Q,w-.86,9.82,.55,1.57,1.19,.12)
  }
  // A narrow torn streamer catches on the ridge iron.
  B(.02,12.32,D+.88,.125,2.23,.134,iron,.93);
  point4(F,0,14.45,D+.88,.61);
  ribbon(F,.03,14.1,D+.96,1.17,1);
  for(const [s,v,u] of [[1,12.79,9.8],[1,5.07,10.84],[1,-4.52,7.63],[1,-5.39,8.64],[1,-12.7,3.53],[-1,9.32,10.56],[-1,-1.77,8.5]]){
   const p=(a,b,t)=>P(a*s,roofY(a*s,b)+.36+t,b);
   for(let j=0;j<4;j++){
    const x=u+roll()*.98-.51,z=v+roll()*2-.98,r=.37+roll()*.69,w=.63+roll()*1.33;
    const t=.022*j;
    const uv=(x,y)=>[.507+x*.484,.51+y*.478];
    furnQuad(p(x+r,z-w,t),p(x+r,z+w,t),p(x-r,z+w,t),p(x-r,z-w,t),briar,[uv(0,1),uv(1,1),uv(1,0),uv(0,0)],.76+.12*roll())
   }
  }
  B(0,10.59,D+1.57,.36,.32,3.56,slate,.97);
 },5.05);
 // Single pitch over the potting room. The outer gutter hangs low at the back.
 room('lean',W+3.75,V,4.17,wing/2+.93,6.47,()=>{
  const p=(a,v,t=0)=>[W+a,6.12-.226*a-.14*cos((v-V)*.55)+.078*sin(1.8*v)+t,v];
  const lower=far-.88,upper=near+.82;
  for(let i=0;i<3;i++){
   let a=lower+(upper-lower)*i/3,b=lower+(upper-lower)*(i+1)/3;
   for(let j=0;j<2;j++){
    let l=4.11*j-.31,r=l+4.11;
    paint11(0,P(...p(r,a)),P(...p(r,b)),P(...p(l,b)),P(...p(l,a)),.89+.11*roll(),i%2?1:.14,.058,i%2?.11:1,.94)
   }
   bar(p(7.89,a,-.11),p(7.89,b,-.11),.25,oak,.72,.35);
   const v=(a+b)/2;
   sprig(2,P(...p(7.89,v-1.25,.13)),P(...p(7.89,v+1.24,.13)),P(...p(6.18,v+1.24,.13)),P(...p(6.18,v-1.25,.13)),.82)
  }
  for(let i=0;i<=8;i++){
   let v=lower+(upper-lower)*i/8;
   bar(p(-.21,v,-.15),p(7.99,v,-.15),.19,oak,.81,.24)
  }
  for(let j=0;j<4;j++)ivy(F,W+3.34+1.25*j,5.14-.18*j,upper+.16,1.97,1.57+j*.38,.36)
 },3.92);
 ;(function(F,room,D){
 const {P,B,at,bar,hit}=F;
 // Projecting hoist bay with a battered skull sign and a thorn wreath.
 room('gable',0,D+1.66,6.11,1.97,11.94,()=>{
  B(0,5.01,10.61,11.85,.46,.48,oak,.87);
  B(0,5.45,10.66,11.87,.14,.49,bronze,.83);
  for(let j=-12;j<=12;j++){
   let u=.452*j;
   B(u,5.47,10.7,.446,Math.max(.17,cap(u)-5.59),.21,ash,.51+.25*roll())
  }
  for(let s of [-1,1]){
   for(let j=0;j<2;j++){
    let a=j*2.75,b=a+2.75;
    paint11(1,P(s*a,5.47,10.819),P(s*b,5.47,10.819),P(s*b,cap(b)-.09,10.819),P(s*a,cap(a)-.09,10.819),.88,j?.12:.89,.06,j?.86:.02,1)
   }
   bar([s*5.58,5.52,10.91],[0,10.47,10.91],.31,oak,.86);
   bar([s*4.28,5.46,10.88],[s*1.32,7.15,10.88],.23,oak,.89);
   B(2.88*s,5.52,10.86,.21,2.42,.26,ash,.77);
   B(3.57*s,5.54,10.86,.16,1.67,.25,ash,.79);
   for(let j=0;j<4;j++)spray(F,j===2?1:3,s*(2.71+j*.86),7.72-j*.8,11.19,2.1,1.62,-.19,-s*.13,.94);
   ivy(F,s*4.98,6.31,11.32,2.42,s===1?2.71:1.41,.3*s)
  }
  B(0,5.38,10.89,.39,5.29,.28,oak,1.02);
  for(let s of [-1,1]){
   B(1.24*s,5.59,10.86,.113,3.7,.22,ash,.89);
   for(let i of [0,1,2])B((1.74+i*.3)*s,5.58,10.834,.067,2.71-.28*i,.124,bronze,.58);
   B(2.894*s,5.09,10.87,.41,.366,.15,bronze,.94)
  }
  B(0,7.08,10.96,5.68,.18,.23,oak,.72);
  wheel4(F,0,7.45,11.21,1.28,2,14);
  for(let s of [-1,1])ribbon(F,s*.96,6.41,11.33,s===1?1.32:.86,s);
  point4(F,0,10.84,11.03,1.29,-.108);
  B(0,5.03,10.41,.42,.36,3.4,ash,.94);
  chain4(F,[-2.97,5.11,10.63],[0,5.14,11.89],.66,13,.083);
  hoop(F,0,4.81,11.97,.294,bronze);
  bar([0,4.53,11.95],[0,4.19,11.95],.065,iron);
  censer(F,0,3.97,11.95,.75)
 },3.36);
 for(let s of [-1,1]){
  const u=s*3.71;
  room('post'+s,u,10.67,.56,.55,5.42,()=>{
   hit(u,10.67,.94,.91,'porch post');
   masonry(F,u,-.06,10.67,1.09,.79,1.02,foot,.87,.16);
   masonry(F,u,.73,10.67,.94,.24,.99,cut,1,.13);
   wood(F,u,.96,10.67,.5,4.13,.53,.94);
   for(let j of [1.22,4.41])B(u,j,10.67,.56,.183,.58,iron,1.01);
   bar([u,3.73,10.67],[s*2.29,5.09,10.67],.246,oak,.89);
   bar([u,3.78,10.67],[u,5.13,9.21],.21,ash,.91);
   B(u,4.89,9.55,.31,.32,3.26,oak,.79);
   B(u,3.11,11.19,.15,.17,1.04,iron,.94);
   lantern(F,u,2.29,11.59,'porch'+s);
   if(s>0){
    B(u,1.57,10.96,.51,.39,.058,'royalKeepLinenFoldSign',1.16);
    ribbon(F,u+.04,1.99,11.03,.54,-1)
   }
   ivy(F,u-.14*s,4.86,11.03,1.04,1.39,.19*s)
  });
  shade(...at(u,10.81),1.41,1.13,.47);
  briarBed(F,u+1.62*s,11.02,2.47,1.02,.14*s,4);
  briarBed(F,s*8.88,8.55,3.23,1.59,-.38*s,5);
  leaves(F,s*2.6,.067,10.97,2.21,2.39,.92);
 }
 })(frame(...at(0,D-7.81),pi),(key,u,v,...args)=>room(key,u,v+D-7.81,...args),7.81);
 // Stone flue with its own camera cut. The original brick footing now
 // serves as a small furnace for melting down the dead soldiers\u2019 brass.
 room('flue',-8.82,-3.81,1.22,1.24,12.24,()=>{
  hit(-8.64,-3.83,2.19,2.31,'brass furnace');
  for(let j=0;j<14;j++){
   const w=j<3?2.01:j===3?1.84:1.45;
   masonry(F,-8.77,.78*j,-3.82,w,.788,w,stone,.67+roll()*.23,.09)
  }
  for(let [j,w] of [[8.77,1.61],[10.79,1.65],[11.03,1.84]])masonry(F,-8.77,j,-3.82,w,.259,w,cut,.86,.1);
  for(let s of [-1,1]){
   F.round(-8.77+.4*s,11.29,-3.82,.35,s===1?.88:.55,foot,.27,.82,8);
   F.round(-8.77+.4*s,s===1?12.14:11.82,-3.82,.314,.11,cut,.33,.8,8)
  }
  ivy(F,-8.62,10.99,-3.026,1.83,2.56,.27);
  const Q=frame(...at(-7.69,-3.82),-pi*.5);
  Q.B(0,.29,0,1.48,1.54,.29,soot,.37);
  for(let s of [-1,1])Q.B(s*.79,.09,0,.32,1.42,.47,foot);
  vault(Q,0,0,1.37,.7,.69,.2,.35);
  Q.B(0,.04,.21,1.94,.24,.82,foot,.83);
  fire4(Q,0,.3,.32,.89);
  for(let i=-2;i<3;i++)Q.B(i*.243,.25,.46,.052,.69,.07,iron,.79);
  shade(...Q.at(0,.18),2.36,1.65,.54)
 });
 // One uninterrupted floor at both thresholds. Vary the cut and turn of
 // each course, then carry the rubble lines around the exterior corners.
 function paving(u,v,w,d,n,m){
  shade(...at(u,v),w*.67,d*.62,.25);
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const x=u-w/2+w*i/n,z=v-d/2+d*j/m,r=x+w/n,b=z+d/m;
   const q=[[x,z],[r,z],[r,b],[x,b]].map(([a,c])=>P(a,.027,c));
   for(let k=Math.floor(roll()*4);k>0;k--)q.push(q.shift());
   if(roll()<.5)q.reverse();
   paint11(3,...q,.76+roll()*.086,roll()*.31,roll()*.23,.83+roll()*.17,.88+roll()*.12);
  }
 }
 paving(0,0,W*2,D*2,4,6);
 paving(W+3.5,V,7,wing,2,3);
 for(let s of [-1,1]){
  for(let j=0;j<7;j++){
   let v=-14.07+4.54*j;
   let a=s>0&&v>far&&v<near?W+7:W;
   const Q=frame(...at(s*a,v),s*pi*1.5);
   shade(...Q.at(0,0),1.67,3.47,.47);
   briarBed(Q,0,.72,3.48+roll()*1.54,1.23+.4*roll(),.16*roll(),5);
   leaves(Q,-.36,.064,-.63,2.76,1.22,.93)
  }
 }
 for(let j=0;j<2;j++){
  const Q=frame(...at(W+3.61,j?near:far),j?pi:0);
  briarBed(Q,-.63,.86,5.45,1.56,.12,7);
  shade(...Q.at(0,0),4.86,1.74,.53)
 }
 for(let [u,v,k] of [[7.46,3.88,2.36],[-7.44,8.01,2.62],[6.29,-10.22,2.31],[-4.87,10.31,1.46],[9.33,9.31,2.2],[13.83,8.19,1.83],[-6.97,-4.13,2.71]]){
  let Q=frame(...at(u,v),roll()*pi);
  for(let i=0;i<3;i++)leaves(Q,i*.56,.062+i*.004,.41*i,k+roll(),k*.61,.88);
  for(let j=0;j<5;j++)masonry(Q,roll()*1.56-.83,.024,roll()-.5,.19+.27*roll(),.05+.06*roll(),.093+.23*roll(),foot,.74,.07)
 }
 for(let i=0;i<18;i++){
  let a=tau*i/18,b=a+tau/18-.012;
  const R=(k,r)=>P(sin(k)*r,.042,cos(k)*r),uv=(k,r)=>uv4(8,.5+sin(k)*r*.104,.5+cos(k)*r*.104);
  const r=i===1?3.72:i===12?3.32:i===13?3.89:4.26;
  furnQuad(R(a,.006),R(a,r),R(b,r),R(b,.006),vaultArt,[uv(a,0),uv(a,r),uv(b,r),uv(b,0)],.96+roll()*.19);
  if(i%3!==0)quad(R(a,4.31),R(a,4.52),R(b,4.52),R(b,4.31),pale,.48,.18,.68+roll()*.19)
 }
 for(let t of [.37,.61,2.69,3.17,3.36,4.34,4.55,5.93]){
  const Q=frame(...at(4.19*sin(t),4.19*cos(t)),pi+t);
  leaves(Q,0,.065,0,2.73,1.36,.69);
  for(let j=0;j<3;j++){
   const V=frame(...Q.at(roll()*1.57-.84,roll()*.59-.29),t-.61+roll()*1.03);
   masonry(V,0,.023,0,.13+.33*roll(),.06+roll()*.051,.085+.16*roll(),foot,.68+roll()*.16,.11)
  }
 }
 for(let v of [D+1.04,-D-1.11])flags(F,0,v,v>0?6:4,6,1.02,1.23);
 for(let i=0;i<39;i++)leaves(F,(roll()-.5)*16,.071,(i%2?1:-1)*(5.52+roll()*10.44),2.08+roll()*1.12,1.71,.94);
 // The long workbench carries a lantern, the register and the pots
 // from Nell's old nursery. Opposite it is a rack of hooked tools.
 const L=frame(...at(W+5.67,V),pi/2);
 L.hit(0,0,6.32,1.61,'undertaker\u2019s bench');
 for(let i of [-1,1])for(let v of [-1,1])wood(L,i*2.79,.03,v*.56,.23,1.03,.26,.78);
 L.B(0,.31,0,5.92,.14,1.26,ash,.72);
 L.B(0,1.02,0,6.34,.214,1.58,oak,.89);
 for(let i of [-1,0,1])L.B(0,1.24,i*.52,6.41,.093,.5,ash,.96+.13*roll());
 for(let [u,v,k] of [[-2.36,-.13,.98],[-1.73,.25,.71],[2.47,-.19,1.09],[1.86,.15,.67]])pot(L,u,1.34,v,k,k>1);
 for(let j of [-2.16,-1.53,1.89,2.52])copper(L,j,.468,.2,.62);
 // Adze cuts, iron end pins and the joints between worn planks.
 for(let j=0;j<3;j++){
  const p=(u,v)=>L.P(u,1.335,v+.519*(j-1));
  paint11(2,p(-3.18,-.247),p(3.18,-.247),p(3.18,.247),p(-3.18,.247),1.08,.01,j*.25+.008,.99,j*.25+.229);
  for(let a of [-2.91,2.91])L.round(a,1.336,.52*(j-1),.044,.016,iron,.041,.84,7)
 }
 plank(L,-3.19,3.19,1.14,.803,1.32,1.02,2,.03,.22);
 const book=frame(...L.at(-.07,.04),L.a-.13);
 book.B(0,1.337,0,1.36,.068,.87,cloth,.76);
 for(let s of [-1,1]){
  const leaf=(u,h,v)=>book.P(u*s,h,v);
  quad(leaf(.012,1.44,-.38),leaf(.636,1.491,-.38),leaf(.636,1.491,.38),leaf(.012,1.44,.38),rope,.41,.35,1.36);
  book.B(.32*s,1.405,0,.617,.044,.74,rope,1.11);
  for(let j=0;j<7;j++){
   const x=.27+.28*roll();
   if(j===3&&s>0)continue;
   const stroke=(p,l)=>[s*p,1.445+.084*p,j*.081-.247+.009*sin(j+p*32)+l];
   for(let h=0;h<5;h++){
    let t=.086+(x-.086)*h/5;
    book.bar(stroke(t,.005*cos(h+j)),stroke(t+(x-.092)*.184,.013*sin(h)),.011,ash,.58)
   }
  }
 }
 L.round(-1.07,1.34,.39,.163,.186,green,.11,.78,7);
 L.bar([-1.08,1.51,.396],[-1.37,2.06,.42],.034,oak,.89);
 tri(L.P(-1.37,2.06,.42),L.P(-1.17,1.82,.41),L.P(-1.21,1.71,.42),pale,null,1.4);
 for(let j=0;j<2;j++){
  let u=1.17+j*.22;
  L.round(u,1.34,.42,.082,.24+j*.15,rope,.073,1.3,8);
  L.round(u,1.58+j*.15,.42,.029,.08,'light',.006,1.24,5)
 }
 epLightLantern('ba10-tally',...L.P(.91,1.387,-.37));
 lamps.push([...L.P(.91,1.547,-.37),'ledger']);
 // One low stack of sealed grave markers and the bones waiting to be sorted.
 const bin=frame(...at(W+2.42,far+1.32),pi-.087);
 room('crate',W+2.42,far+1.32,1.51,.82,1.49,()=>{
  bin.hit(0,0,2.64,1.32,'sorting chest');
  bin.B(0,.035,0,2.48,.86,1.26,ash,.82);
  skin(3,bin.P(-1.24,.91,-.61),bin.P(1.24,.91,-.61),bin.P(1.24,.91,.61),bin.P(-1.24,.91,.61),.89);
  for(let j of [-1,1]){
   bin.B(0,.09,.64*j,2.56,.97,.098,oak,.89);
   plank(bin,-1.24,1.24,.09,j*.698,1.068,.94,2,.24,.95);
   bin.B(1.24*j,.08,0,.091,.99,1.36,ash,.91);
   for(let u of [-1.16,.97])bin.B(u,.06,.701*j,.114,1.049,.08,iron,.93)
  }
  shade(...bin.at(0,0),2.02,1.37,.55)
 });
 shade(...L.at(0,0),1.95,4.12,.47);
 function reap(Q,u,y,v,k){
  const pt=(a,b)=>[u+k*a,y+k*b,v];
  Q.bar(pt(-.16,0),pt(.12,2.39),.081*k,oak,1.11);
  Q.bar(pt(-.12,1.05),pt(.21,1.17),.078*k,ash,.97);
  const tip=(t,h)=>Q.P(...pt(.09+1.27*t,2.43-.54*t*t-h*(1-t*.92)*.24));
  for(let i=0;i<6;i++)quad(tip(i/6,1),tip((i+1)/6,1),tip((i+1)/6,0),tip(i/6,0),iron,.33,.84,1.24);
  for(let i=0;i<5;i++)Q.bar(pt(.09+1.27*i/5,2.43-.54*(i/5)**2),pt(.09+1.27*(i+1)/5,2.43-.54*((i+1)/5)**2),.048,bronze,1.06);
  ribbon(Q,u+.093*k,y+2.19*k,v,.49*k)
 }
 const T=frame(...at(-10.16,2.86),-pi*.5);
 for(let h of [.94,2.47])T.B(0,h,-.26,6.43,.208,.24,oak,.93);
 reap(T,-2.51,.11,0,1.37);
 for(let j=0;j<4;j++){
  const i=.04+j*.71;
  T.bar([i,.19,.1],[i+.18,2.94,-.19],.093,oak,1.06);
  if(j===2)for(let s of [-1,0,1])T.B(i+s*.171,.09,.11,.066,.69,.069,iron);
  else {
   T.B(i,.25,.12,.46,.58,.094,iron,.87);
   tri(T.P(i-.23,.26,.13),T.P(i,.076,.13),T.P(i+.23,.26,.13),iron,null,.91)
  }
  T.B(i+.16,2.39,-.08,.25,.15,.138,bronze,1.11)
 }
 // The old potting room still supplies wax, clay and the marked lids.
 // Braces at the rear support the unused blanks as they dry.
 const rack=frame(...at(9.57,-4.38),pi*.5);
 room('rack',9.57,-4.38,1.03,3.37,3.77,()=>{
  rack.hit(0,0,6.46,1.47,'drying rack');
  for(let j of [-2.94,.35,2.94]){
   wood(rack,j,.02,-.26,.26,3.36,.23,.74);
   for(let y of [.48,1.72,3]){
    rack.bar([j,y-.43,-.26],[j,y,.51],.142,oak,.81);
    rack.B(j,y,-.05,.15,.13,1.47,oak,.86)
   }
  }
  for(let y of [.62,1.86,3.14]){
   rack.B(0,y,0,6.44,.13,1.24,oak,.8);
   plank(rack,-3.22,3.22,y,.626,y+.13,1.08,2,.27,.45)
  }
  for(let j=0;j<7;j++){
   const u=-2.72+.85*j;
   if(j!==4)pot(rack,u,.76,roll()*.4-.19,.73+roll()*.29,j===3);
   if(j<3)copper(rack,u,1.99,.21,.82)
  }
  for(let j=0;j<3;j++){
   const l=1.32+.12*j;
   rack.B(l,2+j*.154,.02,2.76,.14,.81,ash,.94-.08*j);
   plank(rack,l-1.38,l+1.38,2+j*.154,.433,2.14+j*.154,1.12,2,.54,.71)
  }
  epLightLantern('ba11-rack',...rack.P(-.23,1.99,.24));
  lamps.push([...rack.P(-.23,2.15,.24),'rack']);
  shade(...rack.at(0,0),1.91,4.08,.52)
 });
 // A wheelbarrow with a cracked stave and a single iron-bound wheel.
 const cart=frame(...at(-8.67,10.47),-.46);
 room('barrow',-8.67,10.47,1.69,2.39,1.83,()=>{
  cart.hit(0,0,1.65,3.73,'bone cart');
  for(let s of [-1,1]){
   cart.bar([.51*s,.57,-1.32],[.81*s,.92,2.21],.132,oak,1.06);
   cart.bar([.66*s,.07,.93],[.51*s,.88,.82],.116,iron,.87);
   for(let j=0;j<3;j++)cart.B(s*(.68+j*.063),.9+j*.17,.13,.099,.147,2.12-j*.06,ash,.91+.084*j);
   cart.B(0,.89,.13+s*1.03,1.46,.54,.124,oak,.89)
  }
  const hub=frame(...cart.at(0,-1.23),cart.a+pi*.5);
  for(let i=0;i<16;i++){
   const v=(j,d)=>[.55*sin(j*pi/8),.582+.55*cos(j*pi/8),d];
   hub.bar(v(i,0),v(i+1,0),.097,iron,.87,.108);
   if(!(i%2))hub.bar([0,.582,0],v(i,0),.067,oak,.92)
  }
  hub.B(0,.526,0,.15,.126,1.21,iron,.94);
  cart.B(0,.82,.13,1.36,.12,2.12,oak,.79);
  for(let j=0;j<10;j++)masonry(cart,roll()-.5,1.01+.03*j,1.41*roll()-.54,.27+.43*roll(),.21,.35,foot,.89,.13);
  shade(...cart.at(0,.14),1.56,2.41,.53)
 });
 // Coffins on trestles, with the lids clamped shut. Put these against
 // the rear wall where their long axes point to the service entrance.
 function bier(u,v,angle,open){
  const Q=frame(...at(u,v),angle);
  Q.hit(0,0,1.68,3.63,'coffin stand');
  for(let t of [-1,1]){
   Q.B(0,.53,t,1.77,.16,.29,ash,.78);
   for(let a of [-1,1])Q.bar([a*.68,.027,t],[a*.42,.57,t],.139,ash,.76)
  }
  Q.B(0,.68,0,1.1,.14,3.41,oak,.62);
  const rim=[[-.49,-1.73],[.49,-1.73],[.82,-.95],[.56,1.73],[-.56,1.73],[-.82,-.95]];
  for(let i=0;i<6;i++){
   let r=rim[i],t=rim[(i+1)%6];
   Q.bar([r[0],1.067,r[1]],[t[0],1.067,t[1]],.116,oak,.9,.64);
   Q.bar([r[0],1.42,r[1]],[t[0],1.42,t[1]],.138,bronze,.86,.055);
   const p=a=>Q.P(a[0],open?.817:1.406,a[1]);
   tri(p(r),p(t),Q.P(0,open?.817:1.406,0),open?soot:ash,null,.77)
  }
  if(open)slab(Q,0,0,1.07,3.24,.824,12,.84);
  else{
   slab(Q,0,0,1.07,3.31,1.417,9,.86);
   for(let t of [-1,1])Q.B(0,1.46,t*1.12,1.39,.06,.128,iron,.81)
  }
  shade(...at(u,v),1.52,2.39,.44)
 }
 bier(6.08,-14.44,1.53,false);bier(-5.87,-14.55,-1.52,true);bier(-8.71,-11.4,.26,false);
 for(let s of [-1,1]){
  let u=2.81*s;
  B(u,2.34,-15.36,.52,.19,.66,foot,.94);
  censer(F,u,2.69,-15.16,.62);
  shade(...at(u,-15.68),1.41,2.11,.4);
  briarBed(F,s*6.4,-16.51,5.51,1.29,-.074*s,7)
 }
 for(let [u,v] of [[8.54,-9.3],[-7.55,13.36]]){
  const d=u>0?1:-1;
  const Q=frame(...at(d*(W-.32),v),d*pi*.5);
  Q.bar([0,1.86,0],[0,2.76,.71],.113,iron,.92);
  Q.B(0,2.75,.43,.127,.12,1.29,iron,.81);
  lantern(Q,0,1.91,.94,'oil'+d)
 }
 // A cloth seal and chains hang from the two lintels. Hide with
 // the corresponding lintel so the view through each doorway is clear.
 for(let s of [-1,1]){
  let d=s*D;
  room('lintel'+s,0,d,4.04,.68,H,()=>{
   B(0,4.83,d,s===1?8.49:5.42,.54,.44,ash,.86);
   const l=s===1?3.8:2.44;
   chain4(F,[-l,4.89,d-.24*s],[l,4.89,d-.24*s],.68,19,.078);
   if(s<0){
    for(let k of [-1,1]){
     let u=3.32*k;
     relief(F,u,2.12,d+.43,1.13,2.98,1,.89);
     B(u,5.09,d+.42,1.44,.109,.08,bronze,.96);
     ribbon(F,u,2.28,d+.46,.68,k)
    }
   }
  },4.12)
 }
 // The hook rail is fastened to the wall behind the register. A few
 // unclaimed tags are caught in the wool under the porch.
 L.B(0,1.81,-1.013,4.46,.182,.149,ash,.94);
 tally(L,-2.13,2.15,1.965,-.92,10,.212);
 room('tags',-7.66,D+.42,2.71,.26,5.04,()=>{
  tally(front,-10.28,-5.05,4.87,.49,11,.84);
  for(let u of [-10.28,-5.05])front.bar([u,4.69,.22],[u,4.901,.54],.088,iron)
 },3.32);
 for(let u of [-2.08,2.08])L.bar([u,1.88,-1.29],[u,1.88,-.92],.097,iron,.83);
 for(let [u,v,a,s] of [[6.08,-14.44,1.53,1],[-5.87,-14.55,-1.52,-1],[-8.71,-11.4,.26,1]]){
  const Q=frame(...at(u,v),a+s*pi*.5);
  nameplate(Q,-.36,1.438,.797,.92,.116);
  Q.bar([-.36,1.51,.64],[-.36,1.52,.826],.048,bronze,.93);
  ribbon(Q,-.219,1.439,.81,.51,-s);
 }
 wax(F,4.4,-13.29,.97);wax(F,-7.3,-13.34,.78);
 wax(F,9.41,-7.884,.86);wax(F,12.46,4.51,.78);
 wax(F,-7.86,-2.56,.64);
 for(let s of [-1,1]){
  wax(F,s*3.43,D+3.82,s<0?.84:1.14);
  wax(F,s*3.17,-D-.77,.74);
 }
 votive(L,-1.42,1.344,-.238,.264,.81);
 votive(L,-1.18,1.344,-.285,.108,.61);
 // An iron shoe and its worn thumb plate, at hand height on the oak.
 const striker=frame(...at(-3.71,D+3.129),pi);
 room('striker',-3.71,D+3.129,.32,.16,2.08,()=>{
  striker.B(0,1.12,.005,.315,.823,.061,iron,.95);
  striker.B(0,1.284,.053,.251,.166,.101,bronze,1.16);
  hoop(striker,0,1.603,.127,.222,bronze,1.54);
  striker.B(0,1.742,.08,.121,.189,.169,iron,1.34);
  for(let s of [-1,1])striker.B(.097*s,1.828,.051,.052,.057,.027,edge,1.1)
 });
 // A short fork in the cobbles ends in paired ruts at the threshold.
 // The back track bends west and joins the North bailey walk.
 if(S.assets)DF_ASSETS.zone(c,a=>{
  a.terrain({rect:[2341,51,2379,110],feather:3,note:'BA11 \u00b7 The Caretaker\u2019s Shed'});
  const road=(points,width,layer)=>{
   for(let j=1;j<points.length;j++){
    let [x,z]=points[j-1],[u,v]=points[j],l=Math.hypot(u-x,v-z),Q=frame(x,z,Math.atan2(z-v,u-x));
    a.ground({layer,poly:[Q.at(-.19,-width),Q.at(l+.19,-.91*width),Q.at(l+.29,width),Q.at(-.21,.94*width)]})
   }
  };
  road([[2366.32,54.32],[2365.06,58.07],[2364.4,62.79],[2364.4,65.65]],2.69,'cobble');
  road([[2364.4,97.59],[2364.4,101],[2360,104],[2353,106]],1.62,'earth');
  a.ground({layer:'earth',poly:[at(-W-.25,-D-.17),at(W+.23,-D-.21),at(W+.22,D+.26),at(-W-.21,D+.22)]});
  for(let [x,z,length] of [[2345.81,71.51,7.32],[2352.87,83.39,6.43],[2376.11,70.99,7.03],[2375.99,88.41,5.94],[2358.46,98.48,5.71],[2371.96,98.72,6.81],[2371.66,62.81,5.11],[2360.49,60.84,3.72],[2369.87,55.14,2.51]]){
   for(let j=0;j<7;j++){
    let t=j/6-.5,xx=x+roll()*1.82-.99,zz=z+length*t;
    if(z>97||z<64){xx=x+length*t;zz=z+roll()*1.91-.81}
    a.place(['fern_a','tuft_wild_a','bramble_a','grass_plains_d'][j%4],{x:xx,z:zz,rot:roll()*tau,scale:.71+.63*roll(),exact:true,contact:false,collide:false,seed:1037,wear:.81,tint:[.79,.84,.78]});
    S.assets++;
    if(j%2===0)a.decal('moss_a',{x:xx,z:zz,rot:roll()*tau,scale:1.89+roll(),alpha:.69,tint:.68})
   }
  }
 });
 A.faces=geometry.length-start10;A.solids=solids.length-solid10;A.assets=(S.assets||0)-asset10
 }
 }
 }

 // BA13. The Cinder Wheel. Keep the working parts on the original siege gantry.
 {
 const start13=geometry.length,s13=solids.length,a13=S.assets;
 const yard=CASTLE_GROUNDS.ba13={lamps:[],places:[]},roll=localRandom(138713);
 const spot=(key,name,x,z)=>{
  const id='ba13-'+key;yard.places.push({id,name,x,z});c.landmark({id,name:'Castle grounds \u00b7 '+name,short:name,x,z})
 };
 function part(key,x,z,w,d,h,y,fn){
  let i=geometry.length;fn();cutTag(i,'13-'+key);cover('13-'+key,x,z,w,d,h,y)
 }
 function lamp(Q,u,h,v,key){
  const p=Q.P(u,h,v);epLightLantern('ba13-'+yard.lamps.length,...p);
  yard.lamps.push([p[0],h+.16,p[2],key]);
  Q.round(u,h+.338,v,.236,.167,bronze,.08,1,6);
  for(let s of [-1,1])Q.bar([u+.124*s,h+.003,v],[u+.134*s,h+.31,v],.024,iron)
 }
 function board(A,B,C,D,k=1){
  const r=.509+.279*roll(),s=.036*roll();
  furnQuad(A,B,C,D,'ba11Oak',[[s,r],[.49-s,r],[.49-s,r+.186],[s,r+.186]],k)
 }
 function hoop(Q,u,y,v,r,d,b,m,n=24,from=0){
  const P=(i,h,z)=>Q.P(u+(r-h)*sin(tau*i/n),y+(r-h)*cos(tau*i/n),v+z*d*.5);
  for(let i=from;i<n;i++){
   let t=.86+roll()*.25;
   for(let s of [-1,1]){
    const pts=[P(i,0,s),P(i+1,0,s),P(i+1,b,s),P(i,b,s)];
    if(m===oak)board(...pts,t);else quad(...pts,m,.59,.21,t)
   }
   for(let h of [0,b])quad(P(i,h,-1),P(i+1,h,-1),P(i+1,h,1),P(i,h,1),m,.55,.24,t*(h?.65:1))
  }
 }
 function flag(Q,u,h,v,w,d,n=1,lean=0){
  const hem=[.86,.93,.98,.81,.89,.83,.67,.94,.88,.9,.77,.88,.78];
  Q.bar([u-w*.59,h+.06,v],[u+w*.59,h+.06,v],.099,bronze,1.16);
  const P=(i,t)=>Q.P(u+w*(i/12-.5)+lean*t*t+.061*sin(5*t),h-t*d-.08*sin(pi*i/12),v+.13*sin(i*1.51+t)+.29*sin(2.1*t));
  for(let j=0;j<12;j++)for(let k=0;k<4;k++){
   let y=k*.215,a=k===3?hem[j]:y+.215,b=k===3?hem[j+1]:y+.215;
   furnQuad(P(j,y),P(j+1,y),P(j+1,b),P(j,a),vaultArt,[uv4(n,j/12,y),uv4(n,(j+1)/12,y),uv4(n,(j+1)/12,b),uv4(n,j/12,a)],1.35+.24*sin(j*1.53))
  }
 }
 // Raised, peened wheel boss. A separate concentric strip turns the rim
 // back into the collar, leaving the centre proud of the wheel.
 const mill='ba14Mill',worn=localRandom(115762);
 function boss(Q,u,y,v,r){
  const point=(j,s,h)=>Q.P(u+r*s*sin(j*tau/24),y+r*s*cos(j*tau/24),v+r*h);
  const uv=(j,s)=>[.75+.244*s*sin(j*tau/24),.75-.244*s*cos(j*tau/24)];
  for(let j=0;j<24;j++){
   const a=j,b=j+1;
   tri(point(a,.42,.133),point(b,.42,.133),point(0,0,.206),mill,[uv(a,.42),uv(b,.42),uv(0,0)],1.31);
   for(let [s,t,h,k,l] of [[.42,.89,.133,.054,1.09],[.89,1,.054,.077,1.25],[1,.975,.077,-.16,.52]]){
    furnQuad(point(a,s,h),point(b,s,h),point(b,t,k),point(a,t,k),mill,[uv(a,s),uv(b,s),uv(b,t),uv(a,t)],l)
   }
  }
 }
 const G=frame(2375,239),W=frame(2375,239,-1.15);
 cover('13-frame',2375,239,5.14,3.14,4.99,1.58);
 part('deck',2375,239,5.41,3.49,5.34,3.72,()=>{
  for(let j=-8;j<=8;j++){
   const u=j*.614,l=3.36+.23*roll(),h=5.062+roll()*.031;
   G.B(u,4.899,0,.602,h-4.9,2*l,ash,.72);
   board(G.P(u-.302,h,l),G.P(u-.302,h,-l),G.P(u+.302,h,-l),G.P(u+.302,h,l),.88+.24*roll())
  }
  for(let s of [-1,1]){
   G.B(5.189*s,4.69,0,.205,.39,7.15,oak,.85);
   G.B(0,4.66,3.419*s,10.72,.42,.241,oak,1.16);
   for(let j of [-4,-1.9,1.76,4.06])G.B(j,4.69,3.426*s,.206,.428,.283,iron);
   trail(G,2.91*s,5.09,s*3.61,3.55,2.1,-.39)
  }
  // Weathered fascia across the platform, with knotted rope ends at the west post.
  const west=frame(2369.63,239,-pi/2);
  for(let j=-4;j<=4;j++){
   const u=j*.74;
   west.B(u,4.563,0,.727,.427,.174,oak,.92+.14*worn());
   west.B(u-.25,4.723,.097,.082,.082,.052,bronze,1.26)
  }
  for(let u of [-3.13,-2.9,2.93]){
   west.B(u,4.48,.036,.118,.601,.212,iron,.74);
   west.B(u,4.508,.152,.083,.101,.078,bronze,1.3)
  }
  for(let z of [-2.33,-1.64]){
   for(let i=0;i<3;i++)hoop(west,z,4.478+i*.026,.16+i*.034,.339+i*.022,.044,.049,rope,10)
  }
  trail(west,-.21,4.81,.167,2.46,1.04,-.29);
  flag(frame(2369.63,239,-pi/2),1.56,4.93,.061,1.78,3.24,1,-.33);
  G.bar([-4.5,3.51,-2.69],[-5.61,3.98,-2.76],.12,iron);
  G.bar([-5.61,4.03,-2.76],[-5.61,3.4,-2.76],.05,iron);
  lamp(G,-5.61,2.91,-2.76,'deck');
  G.bar([2.71,4.12,-2.69],[2.71,3.27,-2.69],.053,iron);
  lamp(G,2.71,2.77,-2.69,'deck');
  chain4(G,[-4.5,3.14,2.69],[4.5,2.89,2.69],1.07,14,.073)
 });
 for(let s of [-1,1])for(let b of [-1,1]){
  const u=4.5*s,v=2.69*b;
  G.B(u,.24,v,1.184,.54,1.16,foot,.9);G.B(u,.78,v,1.053,.145,1.038,cut,.91);
  for(let h of [1.06,2.98,3.17])G.B(u,h,v,.724,.129,.712,iron,.95);
  shade(...G.at(u,v),1.73,1.46,.46)
 }
 // The two sets of shoes from the winchman's account, hung on the near post.
 {
  const Q=frame(2370.5,236.31,-pi/2);
  Q.B(0,1.881,.474,1.13,.125,.161,oak);
  for(let j=0;j<4;j++){
   const u=[-.403,-.16,.093,.296][j],k=j<2?1:.61,h=1.86-k*.776+.043*cos(j*2),v=.698+.051*sin(j*3);
   const m=j<2?ash:iron;
   Q.bar([u,1.917,.49],[u,1.99,v+.049],.05,bronze,1.27);
   for(let i of [-1,1])Q.bar([u,1.982,v],[u+i*.071*k,h+k*.47,v],.021,rope,1.04);
   Q.round(u,h,v,.112*k,.514*k,m,k*.134,.73,7);
   Q.round(u,h+k*.427,v,.143*k,.074*k,bronze,k*.146,1.02,7);
   Q.round(u,h+k*.507,v,.118*k,.013*k,soot,k*.111,.51,7);
   Q.B(u,h-.029*k,v+.092*k,.222*k,.144*k,.395*k,m,.82);
   Q.B(u,h-.049*k,v+.105*k,.23*k,.049*k,.413*k,iron,.91);
   Q.round(u,h-.018*k,v+.268*k,.117*k,.134*k,m,.095*k,1,7)
  }
 }
 relief(G,.01,.32,1.111,2.95,.878,3,.87);
 // Paired felloes support the tread boards. Leave several broken.
 part('wheel',2375,239,4.26,5.12,15.64,4.98,()=>{
  const {bar,B,P}=W,y=9.31,r=3.81;
  const polar=(i,R,v)=>[R*sin(i*tau/32),y+R*cos(i*tau/32),v];
  for(let v of [-.32,1.39]){
   hoop(W,0,y,v,r,.246,.363,oak,32);hoop(W,0,y,v,r+.044,.132,.061,iron,32);
   for(let j=0;j<8;j++){
    const i=j*4+.64;
    bar([0,y,v],polar(i,3.62,v),.258,oak,.97,.284);
    bar(polar(i,2.77,v),polar(i+4,2.77,v),.114,ash,.86);
    if(v>0){
     bar(polar(i,3.6,v+.09),polar(i,3.6,v+.25),.16,bronze,1.17);
     bar(polar(i,3.313,1.56),polar(i,3.88,1.56),.163,bronze,1.14,.072);
     if(j%2)bar(polar(i,2.92,v),polar(i,3.51,v),.31,iron,.79,.33)
    }
   }
  }
  for(let j=0;j<32;j++){
   if([2,3,24,30].includes(j))continue;
   let end=j===4||j===25?.56:1.45+.06*roll();
   const pt=(s,v,a=3.56)=>P(...polar(j+s,a,v));
   board(pt(.032,-.39),pt(.032,end),pt(.962,end),pt(.962,-.39),.75+roll()*.42);
   quad(pt(.03,-.39),pt(.03,end),pt(.03,end,3.48),pt(.03,-.39,3.48),ash,.8,.1,.89)
  }
  bar([0,y,-2.52],[0,y,2.65],.68,ash,.84);
  for(let z of [-.89,1.94]){
   B(0,5.07,z,.519,4.32,.59,oak,.95);
   for(let s of [-1,1]){
    const a=s<0?-2.16:2.58,z0=z>0?1.34:z;
    bar([a,5.1,z0],[0,y-.1,z],.33,oak,.94,.418);
    bar([a,5.1,z0],[0,5.1,z],.42,ash,.94)
   }
   B(0,8.81,z,1.24,.92,.64,iron,1.18);B(0,8.93,z,1.29,.14,.68,bronze,1.09)
  }
  hoop(W,0,y,2.46,.73,.29,.36,bronze,12);
  // Oak cheeks and iron shoes taper into the timber below each bolt.
  boss(W,0,y,2.79,1.165);
  for(let i=.64;i<32;i+=4){
   const p=(t,r,v)=>P(...polar(i+t,r,v));
   for(let s of [-1,1]){
    furnQuad(p(s*.93,1,1.558),p(s*.275,2.53,1.558),p(0,2.94,1.567),p(0,.87,1.586),bronze,undefined,.97);
    furnQuad(p(s*.69,3.36,1.565),p(s*.26,3.01,1.571),p(0,2.65,1.57),p(0,3.36,1.57),iron,undefined,.94)
   }
   bar(polar(i,2.81,1.53),polar(i,2.81,1.667),.14,bronze,1.24);
   for(let t of [-.62,.62])bar(polar(i+t,3.607,1.5),polar(i+t,3.607,1.56),.089,bronze,1.12)
  }
  // Rope seizing at the boom tip and heel.
  for(let u of [-7.43,-3.17,1.01]){
   const h=6.17+(1.65-u)*.574;
   for(let j=-2;j<=2;j++){
    const x=u+j*.088,k=h-j*.053;
    bar([x-.126,k-.24,-2.495],[x+.126,k+.24,-2.495],.085,rope,.84+.13*worn());
    bar([x+.126,k+.24,-2.495],[x+.126,k+.24,-1.25],.085,rope,.98);
    bar([x-.126,k-.24,-1.25],[x+.126,k+.24,-1.25],.085,rope,.86)
   }
  }

  for(let v of [-1.44,-1.61,-1.78,-1.95])B(0,8.86,v,.91,.92,.132,rope,.87);
  bar([.89,5.08,-1.89],[.66,15.01,-1.89],.526,oak,1.04);
  for(let v of [-2.19,-1.53]){
   bar([1.65,6.17,v],[-8.24,11.84,v],.383,oak,1.12,.459);
   bar([-2.16,5.08,v],[-6.57,10.83,v],.267,oak,.96);
   bar([.68,14.58,-1.89],[-8.08,11.88,v],.082,rope,1.18)
  }
  for(let a of [[4.94,5.05,3.09],[4.91,5.06,-3.05]])beam(P(.68,14.53,-1.89),G.P(...a),.081,.092,rope,1.12);
  bar([0,9.71,-1.7],[-7.83,12.12,-1.81],.087,rope,1.21);
  for(let i=0;i<6;i++){
   const u=-1.19-i*1.23;B(u,6.17+(1.65-u)*.574,-1.86,.18,.19,1.16,iron)
  }
  B(.66,14.49,-1.89,.68,.37,.67,bronze);
  point4(W,.66,14.88,-1.89,.91);ribbon(W,.66,14.69,-1.89,1.91,1);
  hoop(W,-7.96,11.79,-1.86,.423,.54,.31,bronze,10);
  flag(W,2.42,9.58,-1.8,2.34,4.57,0,.3);
  bar([.68,9.61,-1.88],[3.87,9.61,-1.81],.112,ash);bar([.69,8.03,-1.89],[2.91,9.61,-1.81],.144,oak)
 });
 const drop=frame(...W.at(-8.1,-1.85),-.86);
 part('skip',drop.x,drop.z,1.43,1.43,12.18,4.14,()=>{
  const {round,bar,P}=drop;
  chain4(drop,[0,11.9,0],[0,7.96,0],0,11,.109);
  round(0,4.24,0,.79,.38,iron,1.09,1,10);round(0,4.53,0,1.13,.142,bronze,1.12,1.08,10);
  round(0,6.45,0,1.248,.21,iron,1.3,1,10);round(0,6.58,0,1.336,.07,bronze,1.332,1.12,10);
  for(let i=0;i<10;i++){
   const t=tau*i/10,q=(a,h,r)=>[r*sin(a),h,r*cos(a)];
   bar(q(t,4.56,1.034),q(t,6.57,1.286),.09,iron,1.14);
   if(i%2===0)bar(q(t,6.57,1.27),[0,8.01,0],.069,bronze);
   const p=(j,h,r)=>P(...q(t+j*tau/10,h,r));
   skin(3,p(0,4.65,1.009),p(1,4.65,1.009),p(1,5.56+.14*sin(i+1),1.1),p(0,5.56+.14*sin(i),1.1),1.25)
  }
  round(0,5.46,0,1.04,.08,soot,1.05,.82,10)
 });
 {let i=geometry.length;fire4(drop,.04,5.51,0,1.46);cutTag(i,'13-souls')}
 yard.skip=drop.P(0,6.06,0);shade(drop.x,drop.z,1.97,1.73,.38);
 spot('winch','The Cinder Wheel',2367.51,236.39);
 const K=frame(2399,224,-pi/2),mouth=frame(2395.14,224,-pi/2);
 for(const [i,u,h] of [[0,-13.68,3.56],[1,-10.4,9.86],[2,-4.5,11.29],[3,4.5,9.37],[4,10.4,7.65],[5,16.3,2.39]]){
  part('pier'+i,...K.at(u,0),1.59,1.09,h+2.9,0,()=>{
   pier(K,u,0,h,1.47,i===0||i>2);
   if(i===1||i===4){
    const H=i===1?8.91:6.91;
    K.bar([u,H+.075,.47],[u,H+.075,1.34],.123,iron);
    flag(K,u,H,1.27,i===1?1.58:1.36,i===1?5.63:3.19,i===1?1:0,.41)
   }
   if(i>0&&i<5){
    masonry(K,u,.02,1.07,1.64,2.69,1.36,tomb,.92,.16);
    K.hit(u,1.17,1.58,1.19,'kiln brace');
    K.bar([u,2.65,1.62],[u,5.04,.44],.89,cut,.87,.63);
    K.B(u,2.58,1.12,1.83,.197,1.53,pale,.89);
    if(i<3){
     K.round(u,h,0,.58,.31,foot,.56,1,8);K.round(u,h+.29,0,.6,1.62,slate,.057,.86,8);
     point4(K,u,h+1.91,0,.86)
    }
    trail(K,u,h,.889,1.53,1.48+roll()*2,.44)
   }
  })
 }
 for(let s of [-1,1]){
  const u=s*7.45,H=s<0?5.05:3.99;
  part('vault'+s,...K.at(u,0),.94,3.02,H+4.5,H-2.08,()=>{
   vault(K,u,0,H,2.38,2.73,.63,1.09);
   const p=(a,h)=>[a+u,h+H,.59];
   for(let d of [-1,1]){
    K.bar(p(2.45*d,.21),p(1.44*d,-.78),.154,cut,1);
    K.bar(p(1.44*d,-.78),p(.283*d,.74),.155,pale,.85)
   }
   hoop(K,u,H+1.328,.56,.849,.217,.181,cut,14);
   chain4(K,[u-2.57,H-.42,.79],[u+2.53,H+.02,.78],.71,11,.058);
   if(s<0){K.bar([u,H-.89,.81],[u,H-1.508,.8],.059,iron);lamp(K,u,H-2.01,.81,'vault-1')}
   else trail(K,u+.97,H+2.563,.767,2.54,2.83,.24)
  })
 }
 K.hit(0,0,7.51,7.42,'casting furnace');shade(2399,224,8.35,7.48,.66);
 // Splayed firebox, iron binders and a broken crown with a black inner rim.
 part('kiln',2399,224,4.17,4.03,17.94,0,()=>{
  const {B,bar}=K;
  masonry(K,0,-.076,0,8.06,.692,7.91,foot,.84,.4);
  masonry(K,0,.598,0,7.71,4.12,7.54,tomb,.74,.39);
  masonry(K,0,4.69,0,7.94,.34,7.94,cut,.88,.24);
  for(let [y,r,h,rt,m,k,cap] of [[5.03,4.08,2.31,3.17,tomb,.87],[7.34,3.28,.219,3.25,iron,1],[7.559,3.23,.38,3.21,cut,.86],[7.939,3.16,2.39,2.41,tomb,.74],[10.329,2.54,.21,2.53,iron,.86],[10.539,2.48,.24,2.44,bronze,1],[10.779,2.35,3.849,2.13,tomb,.78],[14.628,2.22,.32,2.25,iron,.96],[14.948,2.16,1.037,2.32,stone,.82,true],[15.985,2.41,.289,2.47,cut,.8,true],[16.274,2.14,.027,2.16,soot,.43,true]])
   course(2399,224,y,r,h,rt,m,k,12,cap);
  for(let i=0;i<12;i++){
   const side=radial(2399,224,i*pi/6,2.026),h=[1.06,.97,.37,.53,.92,1.11,.86,.38,.24,.22,.88,1.19][i];
   masonry(side,0,16.249,0,1.036,h,.64,foot,.84,.097,(roll()-.5)*.17);
   if(!(i%2)){
    side.B(0,10.98,.181,.41,2.22,.162,soot,.58);
    side.bar([0,10.75,.35],[0,14.74,.167],.128,iron)
   }
  }
  for(let i=0;i<8;i++){
   const Q=radial(2399,224,i*pi/4,0);
   Q.bar([0,5.09,3.95],[0,7.39,3.14],.268,iron,.87,.207);
   Q.bar([0,7.44,3.14],[0,10.45,2.44],.231,iron,.89,.19);
   Q.B(0,7.325,3.15,.46,.412,.34,bronze,.98)
  }
  // Buttress ribs, paired louvers and a crumbling lip on the flue.
  for(let j=0;j<6;j++){
   const Q=radial(2399,224,j*pi/3,0);
   for(let s of [-1,1]){
    Q.bar([s*.318,10.85,2.394],[s*.298,13.01,2.27],.157,bronze,.91,.173);
    Q.bar([s*.298,13.01,2.27],[0,13.61,2.181],.16,cut,.97);
    Q.bar([s*.32,10.832,2.4],[s*.544,10.47,2.499],.172,iron,.83);
    Q.bar([s*.772,7.878,3.05],[s*.57,10.374,2.388],.175,cut,.97,.234);
    Q.bar([s*.578,10.351,2.385],[s*.83,9.81,2.609],.135,iron,.95)
   }
   Q.B(0,10.997,2.363,.91,.121,.315,cut,.89);
   for(let y of [11.55,12.41])Q.B(0,y,2.47-(y-11)*.059,.676,.074,.067,iron,.81);
   Q.B(0,14.345,2.16,.34,.69,.272,bronze,.94);
   Q.B(0,14.517,2.293,.19,.183,.089,cut,.96);
   const R=radial(2399,224,j*pi/3+pi/6,0);
   R.bar([0,10.57,2.436],[0,14.734,2.151],.193,stone,.89,.206);
   R.B(0,14.2,2.207,.28,.62,.24,iron,1.1)
  }
  course(2399,224,14.1,2.217,.161,2.283,cut,.94,12);
  course(2399,224,7.894,3.29,.155,3.236,bronze,1.02,12);
  B(0,5.03,3.846,2.51,2.48,.388,foot,.89);relief(K,0,5.04,4.058,2.44,2.44,2,1.22);
  for(let s of [-1,1]){
   bar([s*1.29,5.03,4.06],[s*1.29,7.58,4.06],.128,bronze,.99);
   chain4(K,[s*1.16,7.48,4.1],[s*3.77,4.85,3.59],.44,8,.097);
   masonry(K,3.16*s,.62,3.76,1.12,4.35,.87,stone,.82,.15);
   relief(K,3.16*s,1.16,4.21,.89,3.08,10,1.06);
   B(s*3.16,4.76,3.8,1.33,.31,1.16,pale,.81);
   trail(K,3.21*s,4.98,4.44,1.48,2.36,.14*s);
   const Q=frame(...K.at(3.94*s,0),s>0?0:pi);
   for(let j of [-1,0,1])lancet(Q,j*1.75,1.18,-.007,1.04,2.13,false);
   flag(Q,0,5.38,.14,2.24,3.59,s>0?0:1,.48)
  }
  B(0,4.82,4.086,5.53,.28,.43,cut,.97);
  const Q=mouth;
  Q.B(0,.48,.007,4.61,2.13,.19,soot,.46);
  const arch=(r,j,d)=>Q.P(r*cos(pi*j/12),2.569+r*.81*sin(pi*j/12),d);
  for(let j=0;j<12;j++){
   tri(arch(1.967,j,.111),arch(1.967,j+1,.111),Q.P(0,2.55,.111),soot,null,.38);
   const a=j+.012,b=j+.992,R=j===6?2.59:2.39+roll()*.137;
   for(let [r,t,k,m] of [[1.913,R,.327,tomb],[1.899,2.049,.372,cut],[2.345,2.424,.361,bronze]])
    quad(arch(r,a,k),arch(t,a,k),arch(t,b,k),arch(r,b,k),m,.39,.32,.79+roll()*.22);
   quad(arch(1.912,j,.052),arch(1.912,j,.36),arch(1.912,j+1,.36),arch(1.912,j+1,.052),iron,.36,.26,.79)
  }
  for(let s of [-1,1])for(let i=0;i<3;i++)masonry(Q,s*2.179,.468+.705*i,.192,.577,.706,.414,cut,.8,.056);
  for(let j=-5;j<=5;j++){
   const u=j*.328,h=1.91+1.497*Math.sqrt(1-u*u/3.65);
   Q.B(u,.643,.351,.089,h,.117,iron,.72);Q.B(u,1.58,.413,.151,.151,.118,bronze,1.2)
  }
  for(let y of [.81,1.595,2.62])Q.B(0,y,.409,3.87,.116,.125,iron,.94);
  Q.bar([1.85,1.18,.44],[3.11,1.18,.56],.18,bronze,.89);
  hoop(Q,2.49,1.23,.643,.48,.17,.138,bronze,12);
  Q.bar([2.49,1.23,.714],[2.92,1.98,.769],.132,iron,1.16);
  Q.bar([2.92,1.98,.769],[3.19,2.41,.83],.212,oak,1.24);
  ribbon(Q,3.129,2.29,.838,.64,1)
 });
 {
  const b=geometry.length,{P}=mouth,hot='ba13CoalGlow';
  for(let j=0;j<11;j++){
   const l=j/11,r=(j+1)/11,h=x=>2.59+1.41*Math.sqrt(Math.max(0,1-(2*x-1)**2));
   furnQuad(P(l*3.75-1.875,.661,.188),P(r*3.75-1.875,.661,.188),P(r*3.75-1.875,h(r),.188),P(l*3.75-1.875,h(l),.188),hot,[[l,.986],[r,.986],[r,1-(h(r)-.66)/3.38],[l,1-(h(l)-.66)/3.38]],1,true)
  }
  for(let j=0;j<6;j++){
   const Q=radial(2399,224,j*pi/3,2.33),p=(u,y)=>Q.P(u,y,.077-.057*(y-11));
   furnQuad(p(-.201,11.08),p(.201,11.08),p(.201,13.04),p(-.201,13.04),hot,[[.32,.86],[.47,.86],[.47,.25],[.32,.25]],1.12,true)
  }
  // A skirt of glowing coke behind the sill and narrow hot edges on the bars.
  // Everything in this group disappears when the draught closes.
  for(let j=-5;j<=5;j++){
   let u=j*.328,h=2.553+1.497*Math.sqrt(1-u*u/3.65);
   for(let s of [-1,1]){
    const p=(du,y)=>P(u+du*s,y,.414);
    furnQuad(p(.034,.734),p(.047,.734),p(.047,h),p(.034,h),hot,[[.33,.632],[.35,.632],[.35,.14],[.33,.14]],.81,true)
   }
  }
  for(let i=0;i<12;i++){
   let x=-1.85+.306*i,s=.13+.53*worn(),b=.35+.28*worn();
   const q=(u,y)=>P(x+u,.659+y,.298);
   furnQuad(q(0,0),q(.305,0),q(.306,.127),q(0,.168),hot,[[s,.984],[s+.11,.984],[s+.11,b],[s,b]],1.1,true)
  }
  cutTag(b,'13-fire')
 }
 // BA15. A covered casting pit with its old overflow channel. These are low
 // surfaces in the paving so the path through the casting floor stays clear.
 {
  const pick=localRandom(504183),F=frame(2387.51,223.81,-pi/2),{P}=F;
  const t=i=>i*tau/36,pt=(i,r,y)=>P(r*sin(t(i)),y,r*cos(t(i)));
  const art=(i,r)=>[.75+.244*r*sin(t(i)),.25+.244*r*cos(t(i))];
  const rh=1.82;
  for(let i=0;i<36;i++){
   tri(P(0,.071,0),pt(i,rh,.077),pt(i+1,rh,.077),'ba15Cast',[[.75,.25],art(i,1),art(i+1,1)],1.28);
   const a=i+.031,b=i+.97,r=rh+.49+pick()*.23,h=.076+pick()*.058;
   if(i===17||i===18||i===26)continue;
   quad(pt(a,rh,h),pt(a,r,h),pt(b,r,h),pt(b,rh,h),i%4?foot:tomb,.43,.39,.83+.27*pick());
   for(let R of [rh,r])quad(pt(a,R,.011),pt(b,R,.011),pt(b,R,h),pt(a,R,h),foot,.37,.128,.57);
   quad(pt(a,rh+.045,h+.004),pt(b,rh+.045,h+.004),pt(b,rh+.092,h+.004),pt(a,rh+.092,h+.004),bronze,.81,.24,1.2)
  }
  shade(F.x,F.z,3.43,3.34,.31);
  // Casts and broken moulds left where the work stopped. Pair the lone
  // right-hand pattern by the bench with the hands described in the journal.
  const cast=(Q,u,v,y,w,d,k)=>{
   Q.B(u,y,v,w,.113,d,tomb,.83);
   const p=(a,b)=>Q.P(u+w*a,y+.116,v+d*b);
   furnQuad(p(-.491,.486),p(.491,.486),p(.491,-.486),p(-.491,-.486),'ba15Cast',[[.506,.992],[.994,.992],[.994,.506],[.506,.506]],k)
  };
  for(let [x,z,a,w,d] of [[2392.11,221.28,-1.51,1.09,1.73],[2390.93,221.07,-1.49,.99,1.61],[2392.24,227.39,.016,.91,1.45],[2389.97,227.43,-.26,.76,1.13],[2384.93,221.83,2.58,.97,1.38]]){
   const Q=frame(x,z,a);
   shade(x,z,1.23,1.06,.42);
   cast(Q,0,0,-.034,w,d,1.14);
   leaves(Q,.24,.054,-.57,1.51,.92,.83)
  }
  // Side runners inside the gate are colder than the throat. A dark bed
  // remains visible under every bit of hot material after the fire goes out.
  const channels=[[0,1.09,0,5.84,.28],[-.28,2.11,-pi/2,1.75,.14],[.28,3.34,pi/2,2.26,.137]];
  for(const [u,v,turn,len,w] of channels){
   const Q=frame(...mouth.at(u,v),mouth.a+turn);
   tile(Q,0,len*.5,w*2,len,soot,.054,.41,1.7);
   for(let s of [-1,1]){
    const count=Math.ceil(len/.73);
    for(let j=0;j<count;j++){
     const b=len/count,h=.068+.039*pick();
     Q.B(s*(w+.106),-.024,b*(j+.5),.208,h+.024,b-.021,foot,.75+.29*pick());
     Q.B(s*(w+.018),h-.034,b*(j+.5),.046,.039,b-.027,iron,.91)
    }
   }
  }
  for(let side of [-1,1])for(let j=0;j<9;j++){
   const x=side*.425,v=.39+j*.632;
   mouth.B(x,.095,v,.089,.026,.61,iron,.78);
   if(j%3===0)mouth.B(x,.087,v,.124,.044,.077,bronze,.96)
  }
  for(let k=0;k<5;k++)mouth.B(0,.113,3.77+k*.244,.974,.039,.125,iron,.78);
  for(let j=0;j<25;j++){
   const a=pick()*tau,r=2.235+pick()*.64,w=.052+pick()*.179;
   const u=r*sin(a),v=r*cos(a);
   if(v<0&&Math.abs(u)<.55)continue;
   F.round(u,-.018,v,w*.62,.064+.059*pick(),j%4?soot:foot,w*.23,.58+.39*pick(),5)
  }
  // Broad, offset clamps sit across the joint. Recess the bolt heads
  // and carry the pin into each of the eight stone sockets.
  for(let j of [1,5,10,14,21,25,29,33]){
   const Q=radial(F.x,F.z,F.a+t(j+.52),1.881);
   Q.B(0,.073,0,.206,.077,.593,iron,.95);
   Q.B(0,.145,.062,.168,.019,.379,bronze,1.16);
   Q.round(0,.162,.157,.078,.042,iron,.058,1,7)
  }
  for(let [u,v] of [[-2.61,-.97],[-1.46,2.14],[1.324,2.11],[2.44,-.69],[-.23,2.57]]){
   shade(...F.at(u,v),1.33,1.163,.32);
   leaves(F,u,.056,v,2.47,1.64,.64);
   for(let i=0;i<5;i++){
    const a=u+pick()*1.29-.51,b=v+pick()*1.12-.44;
    if(Math.hypot(a,b)<2.43)continue;
    const w=.071+pick()*.159;
    F.round(a,-.016,b,w,.045+.078*pick(),foot,w*(.32+.29*pick()),.63+.19*pick(),5)
   }
  }
  const hotStart=geometry.length;
  for(const [u,v,turn,len,w] of channels){
   const Q=frame(...mouth.at(u,v),mouth.a+turn);
   const count=Math.ceil(len/.97);
   for(let j=0;j<count;j++){
    const a=j*len/count,b=(j+1)*len/count,x=.09+pick()*.48;
    const p=(s,z)=>Q.P((w-.064*pick())*s,.061+.006*pick(),z);
    furnQuad(p(-1,a),p(1,a),p(1,b),p(-1,b),'ba15SlagGlow',[[x,.03],[x+.34,.03],[x+.34,.969],[x,.969]],(turn?.64:1.1)*(1-.47*j/count),true)
   }
  }
  for(let i=0;i<36;i++){
   if(i===18||i===17||i===26||pick()<.24)continue;
   const h=.089;
   furnQuad(pt(i+.082,1.799,h),pt(i+.812,1.799,h),pt(i+.81,1.753,h),pt(i+.082,1.748,h),'ba15SlagGlow',[[.08,.33],[.86,.33],[.86,.46],[.08,.46]],.82,true)
  }
  cutTag(hotStart,'13-fire')
 }
 spot('kiln','The King\u2019s Furnace',2393.64,226.59);
 const M=frame(2394.35,220.48,-1.57);
 M.hit(0,0,2.85,.98,'casting bench');M.B(0,.89,0,2.87,.18,.96,oak,.76);
 for(let s of [-1,1])M.B(s*1.16,.012,0,.19,.89,.82,ash,.78);
 for(let i of [-1,0,1]){
  const u=i*.82,v=.118*i,m='royalKeepForgedSteel';
  M.B(u,1.07,v,.346,.164,.46,iron,.85);
  M.bar([u-.28,1.217,v+.059],[u+.316,1.244,v+.062],.069,ash,1.36);
  for(let j=0;j<4;j++){
   const x=u+(j-1.5)*.072,h=1.302-.024*Math.abs(1-j);
   M.bar([x,1.13,v-.134],[x,h,v-.073],.066,m,.92);
   M.bar([x,h,v-.073],[x+.016,h-.021,v+.087],.066,m,.91)
  }
  M.bar([u+.147,1.111,v+.071],[u+.086,1.281,v+.138],.089,m,.9);
  M.B(u,.996,v-.127,.346,.147,.201,bronze,.77)
 }
 // The casting bench's bent iron rack rises only behind the original bench.
 part('tools',2394.59,220.49,.75,1.78,3.39,1.06,()=>{
  const steel='royalKeepForgedSteel',v=-.328;
  for(let s of [-1,1]){
   M.B(1.273*s,1.04,v,.119,1.948,.128,iron);
   M.bar([1.278*s,2.369,v],[.723*s,2.92,v],.09,bronze)
  }
  M.B(0,2.841,v,2.91,.16,.205,oak,1.1);
  for(let i of [-1,1]){
   const u=i*.959;
   M.bar([u,2.883,v],[u,2.4,v+.088],.039,bronze);
   for(let s of [-1,1]){
    M.bar([u+s*.103,2.453,v+.079],[u-s*.107,1.803,v+.152],.048,steel);
    M.bar([u-s*.107,1.803,v+.152],[u-s*.043,1.689,v+.151],.054,iron)
   }
   M.B(u,2.083,v+.148,.102,.09,.086,bronze,1.18)
  }
  M.B(0,1.418,v,.907,1.363,.164,tomb,.78);
  const Q=(s,h)=>M.P(s*.428,h,v+.087);
  furnQuad(Q(-1,1.435),Q(1,1.435),Q(1,2.743),Q(-1,2.743),'ba15Cast',[[.505,.996],[.995,.996],[.995,.505],[.505,.505]],1.47);
  M.bar([-.64,2.89,v],[-.637,2.4,.248],.077,iron);
  lamp(M,-.637,1.938,.248,'tools')
 });
 shade(2394.35,220.48,.86,1.95,.54);
 for(let [u,h,w] of [[-12.1,2.42,3.31],[12.12,3.41,2.26],[14.61,1.19,2.72]]){
  part('stone'+u,...K.at(u,0),.74,w*.54,h+.39,0,()=>{
   K.hit(u,0,w,1.29,'slag wall');masonry(K,u,-.08,0,w,h,1.35,tomb,.85,.19);
   for(let t of [-1,1])masonry(K,u+t*w*.25,h-.1,.079,w*.49,roll()*.4+.153,1.27,stone,.94,.177);
   trail(K,u,h,.73,w,h*.73)
  })
 }
 const J=frame(2360,231.3);
 part('fly',2360,231.32,5,1.99,5.3,1.88,()=>{
  for(let [u,v,h] of [[-4.14,-.43,4.23],[4.59,-1.3,3.52]]){
   J.bar([u,.1,v],[u,h,v],.158,ash,1.17);J.bar([u,h-.49,v-1.32],[u,h-.49,v+1.31],.119,oak,1.06);
   point4(J,u,h-.13,v,.72);ribbon(J,u,h-.09,v,.94,-1);
   J.bar([u,h-.53,v+.99],[u,h-1.12,v+.99],.054,iron);lamp(J,u,h-1.62,v+.99,'fly')
  }
  const q=(i,j)=>{let t=i/14,n=j/4;return J.P(-4.14+t*8.73,3.75-.71*t-.68*sin(pi*t)+.38*sin(pi*n)*sin(pi*t)+.088*sin(i*3.78)*sin(pi*t)-.05*n,-.43-.87*t+(n-.5)*2.57+.074*sin(t*21))};
  for(let i=0;i<14;i++)for(let j=0;j<4;j++){
   if((i===2||i===11)&&j===3||i===8&&!j)continue;
   quad(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),j===3?cloth:'royalKeepLinenFoldSign',.43,.39,.83+.19*roll())
  }
  chain4(J,[-4.14,3.78,.81],[4.59,3.06,-.06],.74,13,.044);
  for(let [u,h,v] of [[-3.72,3.56,.8],[-1.44,2.92,.59],[2.1,2.64,.2]])ribbon(J,u,h,v,.63,1)
 });
 shade(2360,231.38,6.68,2.64,.51);shade(2346,233.4,1.46,.89,.44);
 for(let [x,z,a,w,h,side] of [[2327.5,222,2.66,7.1,2.24,1],[2322.02,219.38,2.71,4.39,1.09,0],[2354.1,242.96,3.34,8.04,1.55,0],[2360.35,244.39,3.31,4.53,.84,0],[2389.2,244.91,2.94,8.94,1.69,1]]){
  const Q=frame(x,z,a);Q.hit(0,0,w,1.26,'magazine wall');
  part('return'+x,x,z,Math.abs(cos(a))*w/2+.83,Math.abs(sin(a))*w/2+.83,h+2.76,0,()=>{
   masonry(Q,0,-.1,0,w,h,1.27,tomb,.89,.18);
   for(let i=0;i<5;i++){
    let u=w*(i-2)/5,l=.119+roll()*.54;
    masonry(Q,u,h-.136,(roll()-.46)*.15,.197*w,l,1.2,stone,.94,.143,.066);
    if(i===1||i===3)trail(Q,u,h+l-.115,.69,w*.35,h*.8,.22)
   }
   if(side){
    const u=-w*.34;
    Q.bar([u,h-.21,0],[u,h+2.06,0],.144,ash);point4(Q,u,h+1.99,0,.72);
    Q.bar([u,h+1.81,0],[u,h+1.81,1.21],.11,iron);
    Q.bar([u,h+1.78,1.15],[u,h+1.29,1.15],.061,iron);
    lamp(Q,u,h+.8,1.15,'return'+x);
    flag(Q,u+.77,h+1.71,.79,1.49,2.86,0,.44);
    Q.bar([u,h+1.71,.78],[u+1.62,h+1.71,.78],.084,iron)
   }
  })
 }
 const R=frame(2354.64,241.88,3.32);
 R.hit(0,0,3.28,.64,'broken wheel');
 part('spare',2354.64,241.88,1.83,.58,3.46,0,()=>{
  hoop(R,0,1.67,0,1.73,.37,.231,oak,20,4);
  for(let i=0;i<10;i++){
   let r=i===1?.84:1.61;
   R.bar([0,1.67,0],[r*sin(i*pi/5),1.67+r*cos(i*pi/5),0],.112,ash,.93)
  }
  hoop(R,0,1.67,0,.389,.61,.291,bronze,10)
 });
 const C=frame(2340.08,224.38,.38);
 C.hit(0,0,2.76,3.96,'freight wagon');C.hit(0,2.78,1.73,1.71,'wagon shafts');
 shade(C.x,C.z,2.65,3.29,.54);
 part('load',C.x,C.z,2.32,2.52,3.24,.41,()=>{
  C.B(0,.79,0,2.04,.21,3.73,ash,.89);
  for(let i of [-1,1]){
   C.B(0,.71,i*1.16,2.83,.19,.19,iron,.8);
   for(let s of [-1,1]){
    const z=1.16*s;
    hoop(frame(C.x,C.z,C.a+i*pi/2),z,.79,1.18,.798,.181,.136,oak,14,i===1&&s===1?4:0);
    for(let k=0;k<4;k++){
     const A=k*pi/4+.11,a=sin(A)*.71,b=cos(A)*.71;
     C.bar([1.18*i,.79-a,z-b],[1.18*i,.79+a,z+b],.087,ash,.91)
    }
    C.bar([i*1.01,.8,1.68*s],[i*1.03,2.14,1.73*s],.125,oak,.89)
   }
   C.bar([i*.76,.94,1.51],[i*.83,.11,3.64],.111,oak,.96);
   for(let j=0;j<3;j++){
    const y=1.05+.283*j;
    C.B(i*1.009,y,0,.081,.235,3.69,ash,.83+.13*roll());
    for(let v of [-1.44,1.39])C.B(1.07*i,y,v,.061,.26,.134,bronze,.9)
   }
  }
  C.B(0,1.01,-1.81,2.04,.83,.11,ash,.85);
  for(let j=-1;j<=1;j++)C.B(j*.619,1.05,.12,.577,.77,2.97,oak,.89);
  const pt=(i,j)=>C.P((i/8-.5)*1.93,1.89+.077*sin(i*2.2)-Math.max(0,j-2)*.46,-.15+Math.min(j,2)*1.04+.058*sin(i*2.73+j));
  for(let i=0;i<8;i++)for(let j=0;j<4;j++)
   furnQuad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),vaultArt,[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([u,v])=>uv4(0,u/8,v/4)),1.23+.16*cos(2*i));
  for(let j=0;j<5;j++){
   let u=j*.27-.57;C.bar([u,1,-1.63],[u+.22,2.35+.31*cos(j),-1.09],.099,iron,1.03);
   point4(C,u+.22,2.32+.31*cos(j),-1.09,.68,.089)
  }
  C.bar([-.96,1.87,1.69],[-1.18,2.96,1.72],.112,ash);
  C.bar([-1.18,2.96,1.72],[-1.53,2.99,1.72],.075,iron);
  lamp(C,-1.481,2.49,1.72,'load')
 });
 for(let [x,z,a,n] of [[2341,232,.04,9],[2359,214,-.04,6],[2363.38,222.74,1.61,6],[2336.49,224.22,-1.57,7],[2349.91,213.18,.31,5],[2366.94,240.77,1.29,5]]){
  const Q=frame(x,z,a);
  for(let i=0;i<n;i++){
   const u=(i-n*.5)*.945,v=.43*roll();if(i===2||i===4)continue;
   tile(Q,u,v,.66+.27*roll(),.48+roll()*.31,i%2?foot:tomb,.031+.01*roll(),.89+.25*roll(),1.73);
   if(i%2===1)leaves(Q,u-.23,.046,v+.169,1.52,1.18,.96)
  }
 }
 for(let [x,z,w,d,n] of [[2325.28,221,3.32,1.5,9],[2357,242.6,6,1.39,12],[2379,242.3,2.06,1.38,7],[2396.72,213,1.36,2.05,5],[2396.72,236.75,1.7,2.9,8],[2394.41,221.1,.67,1,6],[2388.2,244.02,4.25,.86,7],[2342.1,213,1.8,.67,4]]){
  const Q=frame(x,z,roll()*.24-.12);leaves(Q,0,.047,0,w*1.96,d*1.93,.78);
  for(let j=0;j<n;j++){
   const u=w*(roll()*2-1),v=d*(roll()*2-1),r=.17+roll()*.54;
   Q.B(u,-.112,v,r,.14+r*.31,r*.74,j%3?foot:cut,.61+.29*roll());
   if(j%3===0)thorn(Q,u,.015,v,r*2.43,r*1.68)
  }
 }
 if(S.assets)DF_ASSETS.zone(c,a=>{
  a.terrain({rect:[2323,201,2417,257],feather:5,note:'BA13 \u00b7 The Cinder Wheel'});
  a.groundTint({rect:[2330,211,2406,247],tint:[.94,.896,.865],ramp:9});
  function track(layer,path){
   let l,r;
   for(let i=0;i<path.length;i++){
    const [x,z,w]=path[i],p=path[Math.max(i-1,0)],q=path[Math.min(path.length-1,i+1)],f=frame(x,z,Math.atan2(q[0]-p[0],q[1]-p[1]));
    const L=f.at(-w,0),R=f.at(w,0);
    if(i)a.ground({layer,poly:[l,r,R,L]});l=L;r=R
   }
  }
  track('earth',[[2358.7,221.71,2.03],[2363.37,221.51,2.46],[2368.49,220.5,2.41],[2372.23,221.59,1.78],[2378.17,225.26,2.29],[2379.89,231,1.84]]);
  track('cobble',[[2366.77,215.83,1.61],[2368.93,218.94,1.35],[2371.48,221.96,1.59],[2373.95,224.09,1.94]]);
  track('earth',[[2374.68,217.04,1.52],[2378.91,216.73,2.14],[2384.72,216.14,2.33],[2390.36,216.56,1.65]]);
  const drift=localRandom(40937);
  for(let [x,z,w,d] of [[2367.38,222.64,1.71,.79],[2372.44,217.44,.87,1.21],[2375.19,214.43,1.31,1.06],[2377.39,219.63,1.8,.84],[2386.6,218.46,.56,.47],[2364.21,223.42,1.08,.56]]){
   a.decal('moss_a',{x,z,rot:drift()*tau,scale:4.2,alpha:.77,tint:.66});
   for(let j=0;j<7;j++){
    const name=['tuft_wild_a','fern_a','bramble_a','grass_plains_d'][j%4];
    a.place(name,{x:x+w*(drift()*2-1),z:z+d*(drift()*2-1),rot:drift()*tau,scale:.54+.74*drift(),tint:[.71,.72,.63],exact:true,contact:false,collide:false,seed:1419+S.assets,wear:.84});S.assets++
   }
  }
  track('earth',[[2339,202,1.79],[2336,209,2.13],[2338,216,2.85],[2345,220,3.59]]);
  track('cobble',[[2358,223.67,2.42],[2364,225.19,2.83],[2370,229.17,2.71],[2376.84,232.4,3.67],[2383.12,232.48,2.57],[2389,229.32,2.61],[2395.66,224.6,3.88]]);
  track('earth',[[2347,229,2.19],[2349,234.82,2.26],[2354.6,237.56,2.73],[2361,237.54,3.63],[2369.67,237.82,3.19]]);
  track('earth',[[2383,206.95,1.32],[2389.08,212.04,2.17],[2391.32,218,1.91],[2392.63,225.24,2.98]]);
  track('earth',[[2382,240.33,1.83],[2388.92,237.93,2.62],[2394.61,233,1.81],[2403,231.07,1.66]]);
  for(let s of [-1,1])for(let i=0;i<13;i++){
   const x=2354+i*1.1,z=237.46+s*.966+.21*cos(i*.54);
   if(i===4||s>0&&i===9)continue;
   tile(frame(x,z,.093*sin(i*.52)),0,0,.73+roll()*.44,.054+.062*roll(),foot,.042,.52,1.17)
  }
  const put=(name,x,z,scale,tint,collide=false)=>{
   a.place(name,{x,z,rot:roll()*tau,scale,tint,exact:true,contact:collide,collide,seed:1319+S.assets,wear:.84});S.assets++
  };
  const species=['snag_wildwood_b','yew_wildwood_a','hawthorn_plains_b','oak_wildwood_b','spruce_wildwood_a','holly_wildwood_a'];
  for(let [x,z,i,k] of [[2325,201.7,1,.9],[2328,217,3,.93],[2331,225.85,2,.62],[2336,205,5,.73],[2358,202,0,.85],[2371,199,4,.87],[2380,197,1,.74],[2394,207,0,1.19],[2402,207,4,.91],[2406,212,1,.78],[2408,217,4,1.02],[2407,233,2,.86],[2403,240,3,1.04],[2397,245,4,.89],[2392,249,1,.77],[2385,247,2,.69],[2383,242,0,1.01],[2374,250,4,.67],[2367,248,1,.73],[2361,248,0,.71],[2350,251,2,.63],[2347,243,5,.63],[2334,244,2,.52],[2327,243,4,.63]]){
   put(species[i],x,z,k,[.78,.78,.71],true);S.trees++;
   a.decal('moss_a',{x,z,rot:roll()*tau,scale:4.17*k,alpha:.71,tint:.62})
  }
  for(let [x,z,w,d,n] of [[2338,224.41,1.32,3.77,12],[2344.5,234.12,2.78,.61,9],[2357,213.94,3.54,.66,8],[2329,216,3.51,6.1,15],[2335,207,3.1,1.88,8],[2341,212,2.24,.87,7],[2350,242,4.68,1.38,12],[2360.29,244,5.36,1.66,15],[2364,231.61,1.51,.68,5],[2369.51,241,1.14,1.95,7],[2378,243.03,3.71,.94,9],[2389,244,5.64,1.31,14],[2397,237.46,2.43,3.43,12],[2397,212.56,2,3.74,9],[2395,219.34,.93,1.12,5],[2395,228.23,.62,.9,5],[2393.24,207.51,1.84,2.52,6],[2405,225,1.4,6.4,11],[2368,200.94,4,1.61,6]]){
   for(let j=0;j<n;j++){
    const u=x+(2*roll()-1)*w,v=z+(2*roll()-1)*d;
    put(['tuft_wild_a','fern_a','grass_plains_d','bramble_a','grass_plains_b'][j%5],u,v,.57+roll()*.78,[.77,.77,.63]);
    if(j%4===0)a.decal('moss_a',{x:u,z:v,rot:roll()*tau,scale:1.53+roll()*1.41,alpha:.72,tint:.7})
   }
  }
 });
 // Surviving bay of the mould gallery. The two effigies flank a walkable
 // arch. Only a broken springer and the base of the third pier remain.
 const gallery=frame(2372.1,217.8,.826-pi);
 for(let [i,u,h,w] of [[0,-4.49,2.59,1.42],[1,0,9.18,1.61],[2,6.56,7.04,1.46]]){
  const [x,z]=gallery.at(u,0);
  part('figure'+i,x,z,1.23,1.23,h+2.36,0,()=>{
   const Q=gallery;
   pier(Q,u,0,h,w,i!==1);
   shade(x,z,2.94,2.37,.53);
   for(let s of [-1,1]){
    const R=s===1?Q:frame(Q.x,Q.z,Q.a+pi),a=u*s;
    if(i){
     const v=w*.5;
     R.B(a,.68,v-.035,1.146,3.46,.143,foot,.76);
     relief(R,a,.75,v+.044,1.079,3.31,i===1?10:9,1.26);
     R.B(a,.55,v,.986,.216,.394,cut,.89);
     for(let k of [-1,1]){
      R.bar([a+k*.61,.57,v],[a+k*.61,4.11,v],.126,cut,1);
      R.bar([a+k*.71,4.031,v],[a,4.69,v],.18,cut,.97)
     }
     R.B(a,4.019,v,1.48,.16,.272,bronze,1.18)
    }else relief(R,a,.55,.734,.97,1.59,14,.94)
   }
   if(i===1){
    Q.round(u,h,0,.776,.44,foot,.652,.9,8);
    Q.round(u,h+.44,0,.689,1.29,slate,.082,.96,8);
    point4(Q,u,h+1.7,0,.66);
    Q.bar([-.97,7.29,0],[.96,7.29,0],.163,bronze,.98);
    Q.bar([-.78,6.94,.53],[-.78,7.76,.53],.139,iron);
    flag(Q,-.741,7.34,.943,1.53,3.03,1,-.49);
    Q.bar([-.74,7.4,.33],[-.74,7.4,1.01],.146,iron);
    trail(Q,.27,9.12,.917,1.61,3.14,.39)
   }
   if(i===2)trail(Q,u-.11,6.84,.826,1.89,3.04,-.37)
  });
  leaves(gallery,u,.043,.45,4.97,3.41,.81);
  thorn(gallery,u-.51,.015,.791,1.77,1.26)
 }
 part('gallery',...gallery.at(3.28,0),2.84,3.02,8.71,2.87,()=>{
  const Q=gallery;
  vault(Q,3.28,0,4.41,2.72,3.37,.68,1.14);
  hoop(Q,3.28,6.376,.046,1.27,.47,.189,cut,16);
  for(let d of [-1,1]){
   Q.bar([3.28,5.14,.043],[3.28+d*1.24,6.32,.043],.148,bronze);
   Q.bar([3.28,7.61,.043],[3.28+d*1.24,6.32,.043],.148,bronze);
   Q.bar([3.28+d*1.18,6.18,.043],[3.28+d*2.61,4.41,.043],.221,cut,1);
   relief(frame(...Q.at(3.28,0),d>0?Q.a:Q.a+pi),0,5.699,.11,1.395,1.395,11,1.27)
  }
  Q.B(3.28,5.684,.04,1.403,1.403,.127,foot,.8);
  chain4(Q,[.58,4.39,0],[5.96,4.43,0],.73,15,.067);
  Q.bar([3.28,5.16,.034],[3.28,3.33,0],.068,iron);
  lamp(Q,3.28,2.89,0,'gallery');
  trail(Q,4.91,6.61,.641,2.63,1.88,.301)
 });
 // A skewed iron tie still holds three blocks to the broken springer.
 part('stump',...gallery.at(-1.43,0),1.22,1.34,6.28,3.74,()=>{
  const Q=gallery;
  for(let j=0;j<3;j++){
   let y=4.27+j*.49,u=-.62-j*.29;
   Q.bar([u,y,0],[u-.304,y+.5,0],.627,tomb,.97,1.14);
   Q.bar([u,y,.567],[u-.304,y+.51,.567],.199,cut,1.08)
  }
  Q.bar([-.23,5.651,.58],[-1.878,5.781,.58],.106,iron);
  trail(Q,-1.14,5.67,.683,1.74,2.39,-.51)
 });
 for(let [u,v] of [[-4.59,-.24],[-3.51,-.36],[-4.29,1.26],[-.91,-1.15],[.58,-.8],[6.38,-1.26],[7.11,.88]]){
  for(let i=0;i<5;i++){
   const w=.164+worn()*.427;
   gallery.B(u+worn()-.39,-.083,v+worn()-.43,w,.107+worn()*.21,w*.72,i%3?foot:tomb,.85);
  }
  leaves(gallery,u,.039,v,2.47,1.46,.83);
  thorn(gallery,u,0,v,1.88,.69)
 }
 // The flagging stops short of the grass in broken courses. The row extents
 // follow the cart's turn, the crane footing and the fan of ash at the grate.
 const stoneCrops=[[41,5,190,89],[185,8,366,137],[370,12,498,139],[5,98,122,229],[127,148,367,237],[375,154,490,251],[9,249,219,392],[222,246,377,379],[388,253,506,389],[9,394,203,504],[218,394,443,505]];
 function apron(Q,rows,step,tone){
  const r=localRandom(414+Math.round(Q.x));
  for(let i=0;i<rows.length;i++){
   const [left,right]=rows[i],z=(i-rows.length*.5)*step;
   for(let x=left;x<right-.47;){
    const w=Math.min(right-x,.89+r()*.76);
    const gap=.007+r()*.024,lip=x===left||x+w>=right-.01||i===0||i===rows.length-1;
    const [a,b,c,d]=stoneCrops[Math.floor(r()*stoneCrops.length)],flip=r()<.5,over=r()<.5;
    const cut=lip?.04+r()*.26:.078*r();
    const uv=(u,v)=>[(a+(c-a)*(flip?1-u:u))/1024,.5+(b+(d-b)*(over?1-v:v))/1024];
    const p=(u,v)=>Q.P(x+gap+(w-gap*2)*u+.124*sin((z+v*step)*1.6),.021+.006*r(),z+gap+v*(step-2*gap)+.061*sin(1.58*(x+u*w)));
    if(r()>(lip?.16:.025)){
     const A=p(0,1-cut),B=p(1-cut*.58,1),C=p(1,cut*.44),D=p(cut,.001);
     const k=tone*(.85+.22*r())*(lip?.77:1);
     furnQuad(A,B,C,D,mill,[uv(0,1),uv(1,1),uv(1,0),uv(0,0)],k)
    }else if(lip&&r()<.61)leaves(Q,x+w*.46,.041,z+.3,1.86,1.36,.82);
    x+=w
   }
  }
 }
 apron(frame(2350,223.22,-.037),[[-5,3],[-8,4.2],[-9,8],[-11,9],[-12.6,9.4],[-12,10],[-12.1,11],[-13,11.3],[-12.6,13.8],[-13.1,14.3],[-13.4,13.1],[-12,13.5],[-12.3,14.4],[-13.3,14.2],[-12.7,14],[-12.1,13.3],[-11.8,13.1],[-9.2,12.6],[-6,11.6],[-4,9.2],[-4.4,4.8]],.86,.94);
 apron(frame(2375,238.34,.034),[[-2,4],[-4,5.8],[-5.9,6.4],[-7.2,7.6],[-8,7],[-7.64,7.9],[-7.45,7.7],[-8.2,6.8],[-7.87,7],[-8.2,6.9],[-7.7,7.4],[-7.2,6.4],[-6.3,6.2],[-5.4,4.7],[-3,3]],.845,.89);
 apron(frame(2391.94,224,-pi/2),[[-4.91,4.61],[-5.6,5.45],[-4.7,5.76],[-4.43,5.19],[-3.66,5.21],[-3.84,4.95],[-2.9,4.78],[-2.52,4.66],[-1.1,4.52],[.3,4.3]],.723,.83);
 apron(frame(2343,210,.065),[[-2,1],[-2.7,2],[-3.3,3.2],[-3.7,3.4],[-3.1,3.1],[-3.2,3.2],[-2.24,3.41],[-1,2.3]],.82,.91);
 for(let [x,z,w,d] of [[2338.2,224.5,2,6],[2344.2,232,5.3,1.69],[2351.7,215.2,6.5,1.38],[2361,230.9,7.06,1.9],[2368.3,240,1.7,3.33],[2379.4,242.6,5.73,1.8],[2394.4,226.95,1.61,2.53],[2394.16,221.64,1.72,2.56]]){
  const Q=frame(x,z,worn()*.31-.15);
  for(let n=0;n<5;n++)leaves(Q,(worn()-.5)*w,.048+n*.001,(worn()-.5)*d,w*(.29+worn()*.65),d*(.56+.58*worn()),.75+worn()*.26);
  shade(x,z,w*.8,d*.78,.23)
 }
 // Two broken wheel ruts between the cart and the unloading platform.
 for(let side of [-1,1])for(let i=0;i<18;i++){
  let t=i/18;if(worn()<.17)continue;
  const a=frame(2341.72+11.2*t,227.36+9.74*t-3.6*sin(t*pi),Math.atan2(11.2,9.74-3.6*pi*cos(t*pi)));
  tile(a,side*1.02,0,.068+.056*worn(),.63+.24*worn(),soot,.036,.57,1)
 }
 // The arrises of the arch and the cut stone pick up the same chips as the paving.
 // Cut the narrow straps from the studded backplate of the original door.
 const patina=localRandom(72148);
 for(let i=start13;i<geometry.length-1;i++){
  const f=geometry[i],g=geometry[i+1];
  if(!f.fallbackV||!g.fallbackSkip||![pale,cut,bronze,iron].includes(f.mat))continue;
  const [A,B,C]=f.fallbackV;
  const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),x=len(A,B),y=len(B,C),metal=f.mat===bronze||f.mat===iron;
  if(Math.max(x,y)<.294)continue;
  const [a,b,c,d]=stoneCrops[Math.floor(patina()*stoneCrops.length)];
  const uv=(u,v)=>metal?uv4(6,.021+.957*u,.18+.151*v):[(a+(c-a)*u)/1024,.5+(b+(d-b)*v)/1024];
  const t=f.tint*(f.mat===bronze?1.41:f.mat===iron?.719:f.mat===pale?1.3:1.11);
  const r=patina()>.5?1:0,h=uv(r,1),j=uv(1-r,1),k=uv(1-r,0),l=uv(r,0);
  f.uv=x>=y?[h,j,k]:[h,l,k];g.uv=x>=y?[h,k,l]:[h,k,j];
  f.mat=g.mat=metal?vaultArt:mill;f.tint=g.tint=t;i++
 }
 ba14Timber(start13,geometry.length);
 Object.assign(yard,{faces:geometry.length-start13,solids:solids.length-s13,assets:S.assets-a13})
 }
 death.faces=geometry.length-start4;
 CASTLE_GROUNDS.ba05={title:'Windfall',surfaces:geometry.slice(first).filter(t=>t.mat===fallow||t.mat===pyre).length};
 S.faces=geometry.length-first;S.solids=solids.length-start;S.lamps=SKY_LAMPS.length-lights;
});

// CS01. The four corners of the grounds that no earlier section painted. Runs after the last castle hook, so every wall,
// grave and shed already stands. Everything here is ground paint or a low plant without collision.
registerRuntimeZone('castle', function castleGroundCS01(c) {
 if(typeof DF_ASSETS==='undefined'||!DF_NEXT.cs01)return;
 const began=performance.now();
 // ---- what was left behind. Faces tagged 'cs01-new' are drawn only in the new picture. No solids: nothing here blocks.
 {
  const first=geometry.length,r=localRandom(556021),TAU2=6.2832;
  const stone='ba04Stone',ash='royalForestStrongholdAshlar52',soot='royalKeepSoot',
        oak='royalKeepArtisanOak',grey='royalKeepOak',iron='royalKeepIron',cloth='royalMarketRustCanvas',pale='royalMarketFadedCanvas',
        slate='ba04Roof',leaf='ba05Fallow',sheet='ba04Vault',ivy='gardenCanopyPlainsR3Ivy',bark='gardenBark';
  const pm=k=>(r()*2-1)*k;
  // one hewn block: eight worn corners, any attitude
  function hewn(x,y,z,w,h,d,mat,{yaw=0,pitch=0,roll=0,tint=.9,worn=.10,k=.45}={}){
   const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll),q=[];
   const e=worn*Math.min(w,h,d);
   for(const Y of [-.5,.5])for(const Z of [-.5,.5])for(const X of [-.5,.5]){
    let a=X*w+pm(e),b=Y*h+pm(e),c=Z*d+pm(e),t;
    t=a*cr-b*sr;b=a*sr+b*cr;a=t;t=b*cp-c*sp;c=b*sp+c*cp;b=t;t=a*cy+c*sy;c=-a*sy+c*cy;a=t;
    q.push([x+a,y+b,z+c])
   }
   const size=(a,b)=>Math.hypot(q[a][0]-q[b][0],q[a][1]-q[b][1],q[a][2]-q[b][2])*k,o=[r(),r()];
   for(let [a,b,c,f] of [[2,3,7,6],[1,0,4,5],[3,1,5,7],[0,2,6,4],[6,7,5,4],[0,1,3,2]]){
    const n=faceNormal(q[a],q[b],q[c]),m=mul(add(q[a],q[c]),.5);
    if(dot(n,sub(m,[x,y,z]))<0)[a,b,c,f]=[f,c,b,a];
    const u=size(a,b),v=size(b,c);
    furnQuad(q[a],q[b],q[c],q[f],mat,[[o[0],o[1]+v],[o[0]+u,o[1]+v],[o[0]+u,o[1]],[o[0],o[1]]],tint*(.94+.12*r()))
   }
  }
  // a cut-out card from the leaf plate (0 ivy trail, 2 fallen leaves, 3 thorn) or a square of the carved plate
  const plate=s=>[[(s&1)*.5+.005,((s>>1)+1)*.5-.005],[((s&1)+1)*.5-.005,((s>>1)+1)*.5-.005],[((s&1)+1)*.5-.005,(s>>1)*.5+.005],[(s&1)*.5+.005,(s>>1)*.5+.005]];
  const carve=(n,x,y)=>[(n%4+.016+.968*x)*.25,((n>>2)+.016+.968*y)*.25];
  function litter(x,y,z,w,t=.9){const a=r()*TAU2,c=Math.cos(a)*w/2,s=Math.sin(a)*w/2;furnQuad([x-c-s,y,z-s+c],[x+c-s,y,z+s+c],[x+c+s,y,z+s-c],[x-c+s,y,z-s-c],leaf,plate(2),t)}
  // flat ragged patch, facing up
  function patch(x,y,z,rx,rz,mat,t,k=.42,n=11){
   const o=[r(),r()],a0=r()*TAU2,P=Array.from({length:n},(_,i)=>{const a=a0+TAU2*i/n,q=.78+.30*r();return [x+rx*q*Math.cos(a),y,z+rz*q*Math.sin(a)]}),uv=p=>[o[0]+(p[0]-x)*k,o[1]+(p[2]-z)*k];
   for(let i=0;i<n;i++){const A=P[i],B=P[(i+1)%n],C=[x,y,z];tri(C,B,A,mat,[uv(C),uv(B),uv(A)],t)}
   return P
  }
  // 1. North-west: a stretch of the curtain's head has come down. The wall behind it, and its collision, still stand.
  for(let i=0;i<13;i++)hewn(2236.6+i*1.18+pm(.3),4.02+.13+r()*.22,9.5+pm(.35),.7+.5*r(),.34+.42*r(),.7+.5*r(),ash,{yaw:pm(.5),pitch:pm(.16),roll:pm(.16),tint:.86});
  for(let i=0;i<105;i++){
   const u=pm(1),x=2244+u*Math.abs(u)**.25*7.0,near=1-Math.abs(u),out=r()**1.7*(1.0+3.2*near),z=10.55+out,s=.26+.74*r()**1.8;
   const top=Math.max(0,(1.9*near+.15)*(1-out/(1.3+3.2*near)));
   hewn(x,s*.24+top*r(),z,s*(.9+.8*r()),s*(.6+.4*r()),s*(.7+.5*r()),i%4?ash:stone,{yaw:r()*3.1,pitch:pm(.55),roll:pm(.55),tint:.74+.30*r()})
  }
  hewn(2241.0,.62,13.0,2.1,.95,1.5,ash,{yaw:.45,pitch:.20,roll:-.30,tint:.96,worn:.13});     // one merlon, nearly whole
  hewn(2247.9,.50,12.5,1.8,.85,1.4,ash,{yaw:-.7,pitch:-.36,roll:.18,tint:.92,worn:.16});
  for(let i=0;i<9;i++)litter(2238+r()*13,.06+r()*.05,11.6+r()*3.4,1.2+r());

  // 2. South-west: the last picket's camp, under the west wall. A torn sheet, a fire long out, what nobody carried away.
  {
   const N=9,M=5,at=(i,j)=>{const u=i/N,v=j/M;return [2216.05+3.7*v,2.45-2.33*v**1.12-.26*Math.sin(Math.PI*v)*(1+.5*Math.sin(u*9))-.16*Math.sin(Math.PI*u),232.6+5.6*u+.12*Math.sin(5*v+u*4)]};
   for(let i=0;i<N;i++)for(let j=0;j<M;j++){if(i>6&&j>2||i===3&&j===4)continue;furnQuad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),i%4===2?pale:cloth,[[i*.4,j*.5],[i*.4+.4,j*.5],[i*.4+.4,j*.5+.5],[i*.4,j*.5+.5]],1.0+.12*Math.sin(i*2.2+j));}
   for(const z of [232.6,238.2])beam([2216.1,2.5,z],[2219.7,-.05,z+(z<235?-.06:.1)],.11,.11,grey,.85);
   beam([2216.0,2.5,232.3],[2216.0,2.42,238.6],.10,.10,grey,.8);
   for(const [z,a] of [[233.6,.08],[235.0,-.1]]){hewn(2218.0,.13,z,1.9,.17,.66,pale,{yaw:a,tint:.72,worn:.3});hewn(2217.05,.25,z+a,.30,.30,.62,cloth,{yaw:a,tint:.9,worn:.3})}
   const fx=2223.0,fz=237.7;
   patch(fx,.035,fz,.95,.90,soot,.42);
   for(let i=0;i<10;i++){const a=TAU2*i/10+pm(.12);hewn(fx+.92*Math.cos(a),.12,fz+.88*Math.sin(a),.30+.16*r(),.25+.1*r(),.26+.1*r(),stone,{yaw:r()*3,pitch:pm(.2),tint:.72+.2*r()})}
   for(let i=0;i<5;i++){const a=i*1.31+.4;beam([fx+.62*Math.cos(a),.07,fz+.62*Math.sin(a)],[fx-.20*Math.cos(a),.20+.03*i,fz-.20*Math.sin(a)],.12,.12,soot,.55)}
   for(let i=0;i<3;i++){const a=TAU2*i/3+.5;beam([fx+.95*Math.cos(a),0,fz+.95*Math.sin(a)],[fx+.05*Math.cos(a),1.72,fz+.05*Math.sin(a)],.06,.06,grey,.8)}
   beam([fx,1.66,fz],[fx,1.0,fz],.03,.03,iron,.9);cylinder(fx,.66,fz,.19,.34,iron,9,.25,.85);
   beam([2222.0,.22,240.1],[2224.8,.27,239.75],.42,.40,bark,.85);                                 // the log they sat on
   hewn(2216.75,.38,240.0,.86,.76,.80,oak,{yaw:.12,tint:.80,worn:.03,k:.8});hewn(2216.85,1.03,240.05,.62,.50,.58,oak,{yaw:-.3,tint:.92,worn:.03,k:.8});
   hewn(2217.95,.30,240.85,.80,.60,.72,oak,{yaw:.7,roll:1.35,tint:.76,worn:.05,k:.8});
   for(let i=0;i<4;i++){const z=242.0+i*.34;beam([2217.0+.1*i,0,z],[2215.95,2.55,z+.22-.1*i],.05,.05,grey,.95);hewn(2215.96,2.64,z+.23-.1*i,.05,.30,.10,iron,{tint:1.1,worn:.02})}
   // their colours, still up
   beam([2220.4,-.1,230.9],[2220.0,3.75,230.5],.09,.09,grey,.85);beam([2219.35,3.52,230.35],[2221.05,3.44,230.72],.06,.06,grey,.9);
   for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const p=(a,b)=>{const u=a/5,v=b/4,rag=b===4?.16*Math.sin(a*2.7)-.12*(a%2):0;return [2219.45+1.5*u+.05*Math.sin(v*4),3.47-.07*u-(1.95+rag)*v,230.38+.33*u+.16*v*Math.sin(u*5+1)]};
    furnQuad(p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j),sheet,[carve(0,i/5,(j+1)/4),carve(0,(i+1)/5,(j+1)/4),carve(0,(i+1)/5,j/4),carve(0,i/5,j/4)],1.02+.14*Math.sin(i*1.8))
   }
   for(let i=0;i<8;i++)litter(2216.6+r()*7,.05,231+r()*13,1.1+r()*.9)
  }

  // 3. South-east: the old king's memorial, thrown down off its base under the court's wall and cracked across.
  {
   const px=2441.0,pz=175.2;
   hewn(px,.16,pz,4.9,.62,1.9,stone,{yaw:.05,roll:.02,tint:.84,worn:.05});
   hewn(px+.05,.70,pz-.05,4.3,.52,1.35,stone,{yaw:.05,roll:.02,tint:.94,worn:.06});
   for(const [u,w,h,q] of [[-1.55,.95,.72,.2],[-.45,1.0,.38,-.1],[.62,.9,.55,.12],[1.6,.8,.24,-.2]])hewn(px+u,.95+h/2,pz-.05,w,h,.86,ash,{yaw:.05+q*.2,roll:q*.25,tint:.92,worn:.16});     // the stump it broke from
   // two slabs, lying face up. top: which part of the carving; the faces between are rough stone
   const slab=(cx,cz,yaw,y0,tip,v0,v1,sk)=>{
    const W=4.3,L=4.5,cy=Math.cos(yaw),sy=Math.sin(yaw),P=(u,v,h)=>{const x=(u-.5)*W,z=(v-(v0+v1)/2)*L;return [cx+x*cy+z*sy,y0+h+tip*x+.03*z,cz-x*sy+z*cy]};
    const n=6,edge=(i,v)=>v===v0&&v0>0||v===v1&&v1<1?v+sk*(i/n-.5)+.018*Math.sin(i*2.9):v;
    for(let i=0;i<n;i++){
     const A=[i/n,edge(i,v1)],B=[(i+1)/n,edge(i+1,v1)],C=[(i+1)/n,edge(i+1,v0)],D=[i/n,edge(i,v0)];
     furnQuad(P(...A,.5),P(...B,.5),P(...C,.5),P(...D,.5),sheet,[carve(9,...A),carve(9,...B),carve(9,...C),carve(9,...D)],1.30);
     furnQuad(P(...A,-.2),P(...B,-.2),P(...B,.5),P(...A,.5),stone,[[i*.3,.3],[i*.3+.3,.3],[i*.3+.3,0],[i*.3,0]],.86);
     furnQuad(P(...C,-.2),P(...D,-.2),P(...D,.5),P(...C,.5),stone,[[i*.3,.3],[i*.3+.3,.3],[i*.3+.3,0],[i*.3,0]],.80)
    }
    for(const u of [0,1]){const a=edge(u*n,v0),b=edge(u*n,v1),q=[P(u,a,-.2),P(u,b,-.2),P(u,b,.5),P(u,a,.5)];if(!u)furnQuad(...q,stone,[[0,.3],[1,.3],[1,0],[0,0]],.84);else furnQuad(q[1],q[0],q[3],q[2],stone,[[0,.3],[1,.3],[1,0],[0,0]],.84)}
    return P
   };
   const up=slab(2441.6,178.0,.10,.02,.022,0,.45,.16),lo=slab(2442.1,180.75,.17,-.13,-.030,.45,1,.16);
   for(let i=0;i<24;i++){const s=.14+.36*r()**2;hewn(2437.8+r()*8.4,.07,176.1+r()*6.6,s*1.3,s*.8,s,i%3?stone:ash,{yaw:r()*3,pitch:pm(.4),roll:pm(.4),tint:.9})}
   for(const [u,v] of [[.14,.52],[.90,.08]]){const q=up(u,v*.8,.53);litter(q[0],q[1],q[2],1.0,1)}
   for(let i=0;i<10;i++)litter(2438+r()*9,.05,176.5+r()*6,1.1+r());
   {const q=lo(.12,.93,.54);litter(q[0],q[1],q[2],1.1,1)}
  }

  // Fallen facing stones under the court's walls, in place of thin black slivers there.
  for(let x=2413;x<2462;x+=.7+r()*2.6){const s=.22+.55*r()**1.7;hewn(x,s*.22,172.75+r()*r()*2.2,s*(1+.6*r()),s*.7,s*(.8+.4*r()),r()<.6?ash:stone,{yaw:r()*3,pitch:pm(.35),roll:pm(.35),tint:.84+.2*r()});if(r()<.3)litter(x+.6,.05,173.5+r(),1.1+r())}

  // Ivy down the inside of the curtain.
  const hang=(x,z,nx,nz,h,w,d,t)=>{const ux=-nz,uz=nx,P=(a,b)=>[x+ux*a*w+nx*(.05+.05*Math.sin(3*b)),h-b*d,z+uz*a*w+nz*(.05+.05*Math.sin(3*b))];let q=[P(-.5,1),P(.5,1),P(.5,0),P(-.5,0)],uv=[[0,1],[1,1],[1,0],[0,0]];
   const n=faceNormal(q[0],q[1],q[2]);if(n[0]*nx+n[2]*nz<0){q=[q[1],q[0],q[3],q[2]]}
   if(r()<.45)furnQuad(...q,leaf,plate(0),t*1.35);else furnQuad(...q,ivy,uv,t)};
  for(let x=2221;x<2339;x+=2.2+r()*5.5)if(x<2236||x>2252)hang(x,10.29,0,1,3.95-r()*.5,1.7+r()*1.7,1.5+r()*1.9,.80+.22*r());
  for(let z=52;z<256;z+=2.4+r()*6)if((z<118||z>150)&&(z<231||z>244))hang(2215.79,z,1,0,3.95-r()*.5,1.7+r()*1.7,1.5+r()*1.9,.80+.22*r());
  for(let z=177;z<256;z+=2.4+r()*5.5)hang(2466.21,z,-1,0,3.95-r()*.5,1.7+r()*1.7,1.5+r()*1.9,.80+.22*r());

  // 5. The keep's roof: three places where it has gone in, slipped courses, old mends, leaves in the lee of the parapets.
  const deck=20.5,hole=(x,y,z,R)=>{
   const rim=patch(x,y+.05,z,R,R*.82,soot,.16,.4,15);
   patch(x+.12*R,y+.055,z+.1*R,R*.62,R*.5,soot,.05,.4,11);
   for(let i=-2;i<=2;i++){if(i===1&&R>3)continue;const o=i*R*.36,l=R*.84*Math.sqrt(1-(i*.36)**2);beam([x+o+pm(.12),y+.02,z-l],[x+o+pm(.3),y+.05-(i===0?.02:0),z+l*(i===-1?.25:1)],.20,.16,oak,.62)}
   beam([x-R*.8,y+.13,z+pm(.4)],[x+R*(R>3?.3:.8),y+.10,z+pm(.4)],.24,.18,oak,.72);
   for(let i=0;i<rim.length*2;i++){const p=rim[i>>1],q=rim[((i>>1)+1)%rim.length],k=(i&1)*.5+r()*.4,X=p[0]+(q[0]-p[0])*k,Z=p[2]+(q[2]-p[2])*k,ang=Math.atan2(Z-z,X-x);
    hewn(X+Math.cos(ang)*.14,y+.09+r()*.07,Z+Math.sin(ang)*.14,.72+.5*r(),.10,.56+.34*r(),slate,{yaw:-ang+pm(.5),roll:pm(.22),pitch:pm(.22),tint:.78+.36*r(),worn:.35,k:.42})}
  };
  hole(2432.4,deck,122.8,3.5);hole(2429.6,deck,147.4,2.7);hole(2448.6,24,146.8,2.5);
  for(const [x,y,z,rx,rz,t] of [[2438.2,deck,137.2,3.6,2.4,.70],[2427.4,deck,134.0,2.4,3.3,1.16],[2439.6,deck,151.6,2.7,2.1,1.12],[2438.6,deck,116.8,3.1,2.0,.74],[2449.4,26.7,121.4,3.4,2.6,.78],[2452.0,24,150.6,2.1,1.7,1.16],[2447.3,26.7,126.4,2.0,1.5,1.14]])patch(x,y+.03,z,rx,rz,slate,t,.30+.1*r(),13);
  for(let i=0;i<72;i++){const b=i%9,on=b===7?[2445,2454,26.7,117.2,127.6]:b===8?[2443.6,2453.8,24,142.6,152.2]:[2424.6,2442.2,deck,113.4,156.6];
   hewn(on[0]+r()*(on[1]-on[0]),on[2]+.05,on[3]+r()*(on[4]-on[3]),.55+.7*r(),.09,.42+.5*r(),slate,{yaw:pm(.35),roll:pm(.13),pitch:pm(.13),tint:.66+.60*r(),worn:.3,k:.42})}
  for(let i=0;i<40;i++){const e=i%4,x=e===0?2424.3+r()*1.2:e===1?2441.2+r()*1.5:2425+r()*17,z=e===2?113.0+r()*1.5:e===3?155.4+r()*1.6:114+r()*42;litter(x,deck+.10+r()*.02,z,1.5+1.5*r(),.86)}
  for(let i=first;i<geometry.length;i++)geometry[i].roofId='cs01-new';
  DF_NEXT.cs01.faces=geometry.length-first;
 }
 DF_ASSETS.zone(c,a=>{
  const T=DF_NEXT.terrain,G=CASTLE_GROUNDS,dice=localRandom(710233),from=T.shapes.length;
  const X0=G.moatEast-2,X1=G.east+5,Z0=G.north-4.5,Z1=G.south+4.5;
  // Around the inner court (its own paving stays): west, north-east and south-east. They touch, so they paint as one.
  for(const [rect,note] of [[[X0,Z0,2406,Z1],'the bailey to its walls'],[[2406,Z0,X1,101],'behind the maze'],[[2406,165,X1,Z1],'south of the court']])
   a.terrain({rect,feather:4,outline:12,note:'CS01 \u00b7 '+note,cs01:true});
  // Trodden ways and old hard standings. A soft chain of overlapping rounds, never a strip with two straight sides.
  const round=(layer,x,z,r,k=1)=>{const n=11,b=dice()*6.28;a.ground({layer,poly:Array.from({length:n},(_,i)=>{const t=6.2832*i/n,q=r*(.90+.10*Math.cos(3*t+b));return [x+q*Math.cos(t),z+q*k*Math.sin(t)]})})};
  function way(points,w,layer='earth'){
   for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],d=Math.hypot(u-x,v-z),n=Math.max(1,Math.round(d/1.5));
    for(let j=0;j<n;j++){const t=j/n,s=Math.sin(t*Math.PI)*Math.sin(d+i)*1.3;round(layer,x+(u-x)*t-(v-z)/d*s,z+(v-z)*t+(u-x)/d*s,w*(.62+.62*dice()))}
   }
  }
  way([[2224,64],[2229,44],[2243,29],[2262,21],[2284,25],[2301,36],[2312,46]],1.3);
  way([[2262,21],[2270,33],[2282,45]],1.1);
  way([[2226,205],[2234,224],[2252,239],[2276,244],[2301,238],[2321,226]],1.3);
  way([[2252,239],[2262,222],[2268,204]],1.1);
  way([[2404,206],[2417,197],[2434,192],[2452,200],[2457,218],[2447,237],[2426,247],[2409,240]],1.3);
  way([[2434,192],[2436,181]],1.2);
  // What is left of old hard standings: a few torn pieces each, not one round plate.
  for(const [x,z,r] of [[2243,29,3.4],[2284,25,2.9],[2252,239,3.7],[2300,238,2.7],[2452,201,3.6],[2427,246,3.0]])
  {round('earth',x,z,r*1.25,.8);
   for(let i=0,n=8;i<n;i++){const t=6.2832*(i+dice()*.7)/n,q=r*(.35+.75*dice());round('paver',x+q*Math.cos(t)*1.25,z+q*Math.sin(t)*.85,r*(.20+.26*dice()),.6+.5*dice())}}
  for(const [x,z,r,k] of [[2244,12.4,6.2,.55],[2249.5,12.8,3,.7],[2219.5,236,3.4,1.2],[2223,238,2.9,1],[2217.5,241.5,2.4,1.1],[2441.6,178.6,3.8,1],[2442.4,176.2,3.6,.6]])round('earth',x,z,r,k);
  for(let i=from;i<T.shapes.length;i++)T.shapes[i].cs01=true;
  // Low growth, in drifts. Corners only: what already grows in the bailey is left alone.
  const areas=[[2217,12,2340,47],[2217,205,2322,258],[2418,176,2464,258],[2216,48,2222,205]],ways=T.shapes.slice(from).map(s=>s.v[0]);
  const seedAt=(x,z)=>localRandom((Math.round(x*8)*73856093^Math.round(z*8)*19349663)>>>0);
  // distance to the nearest solid and to the nearest walk, both from small lists (a 4 m grid; the castle's own segments)
  const cells=new Map(),REACH=3;
  for(const s of solids){
   if(s.x<2205||s.z<0||s.z>275)continue;
   const m=Math.abs(Math.cos(s.angle||0)),k=Math.abs(Math.sin(s.angle||0)),w=(s.w*m+s.d*k)+REACH,d=(s.w*k+s.d*m)+REACH;
   for(let i=Math.floor((s.x-w)/4);i<=Math.floor((s.x+w)/4);i++)for(let j=Math.floor((s.z-d)/4);j<=Math.floor((s.z+d)/4);j++){const q=i*4096+j,l=cells.get(q);if(l)l.push(s);else cells.set(q,[s])}
  }
  const gap=(x,z)=>{let d=REACH;for(const s of cells.get(Math.floor(x/4)*4096+Math.floor(z/4))||[]){const u=x-s.x,v=z-s.z,m=Math.cos(s.angle||0),n=Math.sin(s.angle||0),p=Math.abs(u*m-v*n)-s.w,q=Math.abs(u*n+v*m)-s.d,e=Math.hypot(Math.max(p,0),Math.max(q,0))+Math.min(0,Math.max(p,q));if(e<d)d=e}return d};
  const lines=[];for(const t of TRAILS)for(let i=1;i<t.points.length;i++)if(Math.max(t.points[i][0],t.points[i-1][0])>=2205)lines.push([t.points[i-1],t.points[i],t.width/2]);
  const walk=(x,z)=>{let d=99;for(const [a,b,w] of lines)d=Math.min(d,epSegDist(x,z,a,b)-w);return d};
  let n=0;
  for(const [x0,z0,x1,z1] of areas)for(let x=x0;x<x1;x+=1.4)for(let z=z0;z<z1;z+=1.4){
   const r=seedAt(x,z);r();const px=x+r()*1.5,pz=z+r()*1.5;
   if(px>x1||pz>z1)continue;
   const drift=T.noise.fbm(px/8.5,pz/8.5,811,3),wall=gap(px,pz);
   if(wall<.32)continue;
   const edge=wall<2.6?1:0,want=edge?.62:Math.max(0,(drift-.41)*3.2);
   if(r()>want)continue;
   let path=9;for(const v of ways){const d=Math.hypot(px-v[0],pz-v[1]);if(d<path)path=d}
   if(path<1.6||walk(px,pz)<.5||px>2438.6&&px<2445&&pz>173.8&&pz<183)continue;
   const k=r(),name=edge?(k<.24?'fern_a':k<.34?'bramble_a':k<.66?'tuft_wild_a':k<.86?'grass_plains_d':'nettle_a')
     :drift>.60?(k<.36?'tuft_wild_a':k<.70?'grass_plains_d':'grass_plains_a')
     :(k<.36?'grass_plains_a':k<.66?'grass_plains_b':k<.90?'grass_plains_d':'tuft_wild_a');
   if(!a.has(name))continue;
   const it=a.place(name,{x:px,z:pz,rot:r()*6.283,scale:(edge?.78:.66)+.58*r(),tint:/fern|bramble/.test(name)?[1.65,1.55,1.05]:[1.02,1.02,.80],wear:.7,exact:true,contact:false,collide:false,seed:9100+n});
   if(it){it.cs01=true;n++}
  }
  // Weeds and damp at the foot of the curtain and of the court's south wall.
  const foot=(x,z)=>{
   const g=gap(x,z);if(g<.18||g>1.7||walk(x,z)<.7||x>2438&&x<2445&&z>173.5&&z<183)return;
   const k=dice(),name=k<.28?'nettle_a':k<.50?'fern_a':k<.66?'bramble_a':k<.90?'tuft_wild_a':'grass_plains_d';if(!a.has(name))return;
   const it=a.place(name,{x,z,rot:dice()*6.283,scale:.78+.72*dice()**1.4,tint:/fern|bramble|nettle/.test(name)?[1.45,1.42,.98]:[.98,1.0,.78],wear:.7,exact:true,contact:false,collide:false,seed:12000+n});
   if(it){it.cs01=true;n++}
  };
  for(let x=2219;x<2464;x+=.62+.5*dice())if(dice()<.86){foot(x,10.6+dice()*.9);foot(x+.3,259.4-dice()*.9);if(x>2411&&x<2462)foot(x,172.9+dice()*1.2)}
  for(let z=14;z<257;z+=.62+.5*dice())if(dice()<.86){if(z<122||z>148)foot(2216.1+dice()*.9,z);if(z>176)foot(2465.9-dice()*.9,z)}
  // The two dead trees and a fallen trunk belong to the corners' stories; grass has rooted on the keep's roof.
  const big=(name,x,z,scale,rot,o={})=>{if(!a.has(name))return;const it=a.place(name,{x,z,scale,rot,exact:true,contact:false,collide:false,wear:.8,tint:[.86,.86,.84],seed:13000+n,follow:'cs01-new',...o});if(it){it.cs01=true;n++}};
  big('snag_wildwood_a',2254.4,11.7,.92,1.1);big('snag_wildwood_b',2217.3,247.6,.80,2.6);big('stump_plains_a',2226.2,241.6,.9,.4);
  for(let i=0;i<58;i++){const e=i%5,x=e===0?2424.5+dice():e===1?2441.4+dice()*1.4:2425.5+dice()*16,z=e===2?113.2+dice()*1.2:e===3?155.6+dice()*1.2:114+dice()*42,name=['tuft_wild_a','grass_plains_d','grass_plains_b','fern_a'][i%4];
   if(a.has(name)){const it=a.place(name,{x,z,y:20.5,rot:dice()*6.283,scale:.6+.6*dice(),tint:[1.05,1.02,.78],wear:.7,exact:true,contact:false,collide:false,seed:14000+i});if(it){it.cs01=true;n++}}}
  DF_NEXT.cs01.plants=n;
  DF_NEXT.cs01.ms=Math.round(performance.now()-began);
 });
});

// A little of the last watch survives in the objects along the way.
// The existing journal, Look button and deed record handle all persistence.
(()=>{
 const add=(key,x,z,r,t,s,d,h,b,log,sky)=>{
  const id='ba01-'+key;
  EP_LORE.extra[id]={x,z,r};
  EP_LORE.entries[id]={t,s,d,note:{h,b},log};
  EP_HAPPEN.sky[id]=sky;
 };
 add('watch',2234.5,129.1,4.8,'The Watch Bell','Bell rope',
  'Hundreds of hands have worn the pull smooth. Someone wound a strip of red wool around it, just low enough for the smallest hand to reach.',
  'Orders nailed to the post','One stroke for relief. Two to arms. On the third, bar both gates.',
  'The watch had orders to bar both gates at the third stroke.',
  {rain:'The wet wool has stained the oak beneath it.',mist:'The rope is dry on the side facing the castle.'});
 add('chime',2299.44,110.92,5.9,'The Split Spire','Severed rope',
  'The bell still hangs straight between the broken stones. Its rope ends a sword\u2019s length above your head. One clean cut.',
  'A scrap of the watch book','Second stroke at dusk. Seven carts still on the road. Old Bren took his sword to the rope.',
  'Bren climbed the spire after the second stroke. Seven carts had yet to cross.',
  {night:'A line of candlelight trembles in the bronze.',rain:'Water gathers in the lip and falls a drop at a time.'});
 add('vigil',2330.9,160.75,5.2,'The Red Vigil','Seven stones',
  'Seven low stones stand in a crooked row. There is a sword at the head of three. Under the middle one, a child has scratched a cart with six enormous wheels.',
  'Cut into the stone','Bren, who kept the gate. We got all seven across.',
  'Seven stones for the watch. All seven carts made it across the bridge.',
  {dusk:'The sword hilts cast long shadows over the little cart.',night:'Wax runs down the old grooves in the stone.'});
 add('fallen',2386.5,143.82,5.4,'The Fallen Bell','Bound clapper',
  'The last bell lies on its side, its mouth turned toward the bridge. A red sleeve has been knotted tight around its clapper. The cuff still bears the gold thorn of the castle watch.',
  'Stitched inside the cuff','B. Vale. Mend the elbow again when you come home.',
  'Bren used his own sleeve to silence the last bell.',
  {rain:'The wool is soaked through. A drop striking it makes no sound.',mist:'From here the open gate looks like a cut in the mist.'});
 EP_LORE.stories.push({id:'ba01-third',t:'The Third Stroke',
  steps:['ba01-watch','ba01-chime','ba01-vigil','ba01-fallen'],
  end:'The third stroke never came. On the far bank, seven families waited for the watch to follow.'});
 const sign=(key,x,z,r,t,s,d,h,b,log,sky)=>{
  const id='ba02-'+key;
  EP_LORE.extra[id]={x,z,r};
  EP_LORE.entries[id]={t,s,d,note:{h,b},log};
  EP_HAPPEN.sky[id]=sky;
 };
 sign('gate',2267.1,127.92,4.69,'Cartwrights\u2019 Gate','Jammed winch',
  'A ladle handle has been driven between the teeth of the winch. The iron bent under the weight of the gate. It held.',
  'Chalk on the north pier','Bren, I need that back for supper. \u2014 Kit',
  'Kit wedged the gate open with a ladle from the Crown Hearth.',
  {rain:'Rain beads along the handle and falls into the same little pit in the stone.',night:'A short shadow like a clock hand points across the wheel.'});
 sign('hall',2336.07,181.91,4.26,'The Crown Hearth','Seven brass suns',
  'Seven little brass suns lie in a row on the red runner. Each has a square hole in the middle, just big enough to fit over a cart nail.',
  'A cook\u2019s tally','A bowl for every mouth. A sun for every driver. Point them to the court north of the graves. If they can see the star, they can find the bridge.',
  'Kit gave the drivers brass suns and taught them to follow the light from the Star Court.',
  {dusk:'The round window lays a second row of suns across the cloth.',rain:'Rain taps the empty bowls through a gap in the slates.'});
 sign('star',2333,103.82,4.76,'The Star Court','Lamp beneath the rings',
  'A narrow shutter turns on a brass pin. One side faces the river. On the other a hand has scratched seven little circles, each with a square hole at its heart.',
  'Inside the shutter','Kit, all seven came back for their supper. You can put the light out now.',
  'The drivers returned their tokens to Kit. Someone left a message inside the shutter.',
  {mist:'From the edge of the court even the tops of the towers have gone.',night:'Between the rings you can just make out the stars.'});
 EP_LORE.stories.push({id:'ba02-suns',t:'Seven Brass Suns',steps:['ba02-gate','ba02-hall','ba02-star'],
  end:'Kit counted the carts twice. Once as they went through the gate, and once as the drivers came in for supper.'});
 EP_HAPPEN.deeds['ba02-star']={grand:true,at:'ba02-star',role:'party',act:'Open the shutter',
  done:'The lamp burns gold between the rings. Its light faces the bridge again.',toast:'The guide star shines again.'};
 // A gardener, a missing watchman and the kitchen rope.
 const detail03=(key,x,z,r,t,s,d,h,b,log,sky)=>{
  const id='ba03-'+key;
  EP_LORE.extra[id]={x,z,r};
  EP_LORE.entries[id]={t,s,d,note:{h,b},log};
  EP_HAPPEN.sky[id]=sky;
 };
 detail03('winter',2242,177.73,4.87,'The Winter House','A small copper can',
  'The handle has snapped clean off. Someone has spliced a loop of heavy rope through the lugs. Between the strands there is a single red thread.',
  'A label tied to the spout','For Kit. I\u2019ll take the roses in when the glass is mended. \u2014 Nell',
  'Nell made a handle for the watering can from a length of red-threaded rope.',
  {rain:'Rain comes straight through the broken roof. The little can is brimful.',night:'A sliver of moon rests in the water inside the can.'});
 detail03('cistern',2293.61,81.95,4.38,'The Queen\u2019s Cistern','A bronze wheel',
  'A twist of red wool is caught behind one spoke. The gardener has kept a tally on the wall, one line for each day the beds went dry.',
  'Last entry in the tally','I shut the three mouths at dusk. I could hear a man calling from the bank as soon as the water stopped.',
  'Nell heard someone below the wall when she shut off the three lower falls.',
  {mist:'The wheel is cold and slick. You can feel the water moving in the stone.',dusk:'The last light catches the brass ribs over the fall.'});
 detail03('crossing',2299.45,89.62,3.63,'The Lily Walk','Scratches across the flags',
  'Two long grooves lead east across the narrow causeway. A flake of blue paint still clings to the deeper one.',
  'On a scrap of kitchen bill','Kit, I need the blue laundry cart. How else am I to get a hundred yards of wet rope up those steps?',
  'Nell borrowed the laundry cart to carry a wet rope up to the battery.',
  {rain:'Raindrops spin the smallest pads in slow circles.',night:'A pale flower has closed around a beetle.'});
 detail03('battery',2386.98,83.4,4.15,'The Last Battery','The empty bolt bed',
  'The groove is packed with wet hemp. There is a red thread in every twist, the mark of the castle laundry. The last shot went over the west wall.',
  'Cut into the stock','First turn round the drum. Second round your waist. Hold on, Bren.',
  'The last bolt carried a line to Bren below the wall.',
  {mist:'The two arms of the bow point out into the white.',rain:'The hemp is swollen tight in the groove.'});
 detail03('lookout',2381.86,91.05,3.28,'Westward Lookout','Wear on the parapet',
  'One stone is worn smooth where a rope passed over it. Beneath the lip, tucked out of the weather, are a few lines in a careful hand.',
  'In the shelter of the stone','Nell, the sleeve is gone and so is half the coat. You can have the sound end of the line for the watering can. \u2014 B. Vale',
  'Bren came up over the west parapet. He left Nell the good end of the line.',
  {dusk:'From here the road to the bridge is the colour of the old red banners.',mist:'The nearest tower looms out of the white.'});
 EP_LORE.stories.push({id:'ba03-line',t:'The Good End of the Line',
  steps:['ba03-winter','ba03-cistern','ba03-crossing','ba03-battery','ba03-lookout'],
  end:'Kit\u2019s washing hung on the kitchen chairs for a fortnight. By spring, the rope that brought Bren home was carrying water to the roses.'});
 EP_HAPPEN.deeds['ba03-cistern']={grand:true,at:'ba03-cistern',role:'party',act:'Turn the sluice wheel',
  done:'Water spills from all three bronze mouths into the lilies.',toast:'The lower falls run again.'};
 const record04=(key,x,z,r,t,s,d,h,b,log,sky)=>{
  const id='ba04-'+key;
  EP_LORE.extra[id]={x,z,r};
  EP_LORE.entries[id]={t,s,d,note:{h,b},log};
  EP_HAPPEN.sky[id]=sky
 };
 record04('seal',2262.8,136.18,4.78,'The Empty Crown','The change of watch',
  'Someone has hammered the old king\u2019s shield flat and nailed a skull over it. From the road there is a sound like a hundred buckles being fastened, one after another.',
  'A guard\u2019s chalk mark','Wait for the second file to turn. You\u2019ll have time to reach the graves.',
  'The dead still change watch at Cartwrights\u2019 Gate.',
  {night:'The hanging fires burn without smoke. There is no warmth under them.',rain:'The chains run with rust. The skull stays dry.'});
 record04('ranks',2314.71,154.44,4.82,'The Broken Ranks','A soldier\u2019s grave',
  'The splinters all point out. Muddy prints lead from the foot of the grave to the road and back again. On the return journey they pass the grave without stopping.',
  'A brass name strip','Corporal Eda Rill. South watch. The same name is scratched on the underside in a child\u2019s unsteady hand.',
  'Eda Rill\u2019s grave is empty. Her tracks join the patrol.',
  {rain:'Water gathers in the heel marks first.',mist:'For a moment the spikes of the fence look like a rank of spears.'});
 record04('court',2286.44,156.51,4.43,'The Charnel Court','A name under the chain',
  'The sword of the stone mourner is chained to a brass disk. At each footfall on the road the chain pulls taut. There is room to slip a blade under one thin strip of brass.',
  'On the underside','Eda Rill. Bound to serve until another takes her place.',
  'One name holds the chains in the Charnel Court.',
  {night:'Pale lights thread their way through the bars.',mist:'The outlines of the faces in the wall come and go.'});
 record04('writ',BA15_SEAL.x,BA15_SEAL.z,4.53,'The Bone Writ','Orders from the stronghold',
  'A command has been cut between the rings of the seal. The strokes are deep enough for a finger. Each one is packed with the brass filings of a name.',
  'In the necromancer\u2019s hand','Issue the dead their old arms. Set them to their old rounds. Scratch out the words until relieved.',
  'The necromancer raised the garrison and sent it back to its posts.',
  {dusk:'The tips of the towers catch the last sun. The flames keep their colour.',rain:'A thin wash of yellow metal runs off the stone.'});
 EP_LORE.stories.push({id:'ba04-roll',t:'Until Relieved',steps:['ba04-seal','ba04-ranks','ba04-court','ba04-writ'],
  end:'Corporal Rill\u2019s daughter had left her name on both sides of the strip so that her mother would always find her way back.'});
 EP_HAPPEN.deeds['ba04-court']={grand:true,at:'ba04-court',role:'party',act:'Free Eda\u2019s name',
  done:'The chain slips off the sword. The mourner goes dark. From the road comes the sound of a single sword being laid gently down.',
  toast:'Eda Rill is relieved of duty.'};
 if(EP_HAPPEN.ends)EP_HAPPEN.ends['ba04-roll']={deed:'ba04-court',end:'At the next change of watch, one pair of footsteps turns aside. The tracks stop at the foot of Eda\u2019s grave.'};

 EP_LORE.extra['ba10-shed']={x:2364.4,z:62.9,r:3.81};
 EP_LORE.entries['ba10-shed']={t:'The Caretaker\u2019s Shed',s:'An order pinned to the post',
  d:'A long strip of wool runs from the nail to a brass keyhole. The lock has been torn out of the door.',
  note:{h:'Orders for the night watch',b:'Leave the empty caskets by the back doors. Knock twice and step away. He still knows the sound of his own tools.'},
  log:'The Skeletal Caretaker still walks the floor of the great shed below the rose garden.'};
 EP_HAPPEN.sky['ba10-shed']={rain:'Rain ticks on the iron straps.',night:'Two dents in the oak shine like silver.'};
 EP_LORE.extra['ba12-ledger']={x:2349.49,z:72.59,r:2.53};
 EP_LORE.entries['ba12-ledger']={t:'The burial register',s:'A pressed rose between the pages',
  d:'The left page lists the dead by name. On the right, someone has cut the names out with the tip of a knife. Red thread holds the page together.',
  note:{h:'A note in the gutter',b:'Kit, bring the rings to the well. I can give them numbers for the coffins. He needs a name to call them back. \u2014 Nell'},
  log:'Nell cut the names from the burial register. The brass tags on the coffins bear only numbers.'};
 EP_HAPPEN.sky['ba12-ledger']={rain:'A drop from the sill has made a star of the last full stop.',night:'The wax is still soft under your thumb.'};
 EP_LORE.extra['ba13-winch']={x:2367.51,z:236.39,r:3.54};
 EP_LORE.entries['ba13-winch']={t:'The Cinder Wheel',s:'Two sets of footprints',
  d:'The oak treads are cupped with wear. A pair of little iron shoes hangs from a peg beside a man\u2019s boots. Both pairs are full of ash.',
  note:{h:'Chalk on the upright',b:'One turn to lift the basket. Two to tip it. If you hear them whispering up there, lad, pull the red rag on the furnace and run.'},
  log:'The winchman left his apprentice a way to choke the furnace.'};
 EP_HAPPEN.sky['ba13-winch']={rain:'The chalk comes off on your sleeve.',night:'A pair of little footprints leads east out of the ash.'};
 EP_LORE.extra['ba13-kiln']={x:2393.64,z:226.59,r:3.15};
 EP_LORE.entries['ba13-kiln']={t:'The King\u2019s Furnace',s:'Red wool on a lever',
  d:'Three small iron hands lie on the casting bench. Each is curled around a sword hilt. A strand of red wool is tied to the draught lever.',
  note:{h:'The last order',b:'Cast the right hands first. The men below the bridge have worn theirs down to the wrist. Send the boy up with the next load.'},
  log:'The foundry cast iron hands for the dead on watch.'};
 EP_HAPPEN.sky['ba13-kiln']={rain:'Water gathers in the palms of the castings.'};
 EP_LORE.stories.push({id:'ba13-foundry',t:'The Second Shift',steps:['ba13-winch','ba13-kiln'],end:'The boy left his shoes under the wheel and crossed the yard barefoot. His tracks disappear beneath the arch.'});
 EP_HAPPEN.deeds['ba13-kiln']={grand:true,at:'ba13-kiln',role:'party',act:'Close the draught',done:'The grate goes black. One last voice from the basket calls for its father.',toast:'The Cinder Wheel falls silent.'};
 if(EP_HAPPEN.ends)EP_HAPPEN.ends['ba13-foundry']={deed:'ba13-kiln',end:'At the foot of the arch a second pair of bare footprints joins the boy\u2019s. Both lead out of the yard.'};
 EP_LORE.extra['ba09-gallery']={x:2373.5,z:19.86,r:4.05};
 EP_LORE.entries['ba09-gallery']={t:'The Rose Gallery',s:'Scratches on the stone',d:'Two rows of little cuts climb the left pillar. Each stops at the height of a child\u2019s shoulder. Someone has wound red wool round the last pair.',note:{h:'On the back of the pillar',b:'Kit, you stood on your toes. I saw you. \u2014 Nell'},log:'Nell and Kit used to measure each other against the pillar under the brass rose.'};
 EP_HAPPEN.sky['ba09-gallery']={rain:'Water runs down the grooves in the stone.',night:'The iron petals cast long shadows.'};
 EP_LORE.extra['ba09-bench']={x:2421.82,z:96.02,r:3.25};
 EP_LORE.entries['ba09-bench']={t:'Nell\u2019s Bench',s:'A planting list',d:'The pots are full of dry earth. A list of names lies under a strip of red wool. A small circle has been drawn beside each one.',note:{h:'Kit\u2019s hand, in the margin',b:'The watch came for the ledger. I gave them the one for the pear trees. You have until first bell.'},log:'Kit handed the watch a list of fruit trees to buy Nell time.'};
 EP_HAPPEN.sky['ba09-bench']={rain:'Rain taps the empty pots.',night:'One lamp still burns beneath the eaves.'};
 function gardenNote(key,x,z,r,t,s,d,h,b,log,sky){
  const id='ba08-'+key;
  EP_LORE.extra[id]={x,z,r};EP_LORE.entries[id]={t,s,d,note:{h,b},log};EP_HAPPEN.sky[id]=sky
 }
 gardenNote('gate',2396.68,54,4.91,'The Widow\u2019s Maze','A scrap of oilcloth',
 'An old pair of shears hangs from the gate. A length of red wool keeps the blades shut. Inside the knot is a note.',
 'Nell\u2019s hand','Kit, if the watch comes looking for me, send them down the easy path. You follow the white roses. Mind the thorns.',
 'Nell planted white roses to mark a way through the yews.',{rain:'Water drips from the iron leaves.',night:'The pale flowers show up well in the dark.'});
 gardenNote('rose',2428,54,5.67,'The Brass Rose','A key in the stem',
 'The bronze petals strain against a black chain. Under the water, dozens of wedding rings have been threaded onto the stems. Every one bears a different name.',
 'Scratched inside the bowl','He can call them back if he knows their names. I have hidden every one I could find. \u2014 Nell',
 'Nell hid the names of the fallen in the garden well to keep them from the necromancer.',{mist:'The water in the bowl is perfectly clear.',night:'A little blue flame shines between the petals.'});
 EP_LORE.stories.push({id:'ba08-garden',t:'What the Yews Kept',steps:['ba08-gate','ba08-rose'],end:'It took Nell three nights to cross the court with the rings sewn into her apron.'});
 EP_HAPPEN.deeds['ba08-rose']={grand:true,at:'ba08-rose',role:'party',act:'Turn the key in the stem',done:'The chain falls into the water. The brass rose opens. One by one the names wear smooth beneath your thumb. All the way back to the gallery, the thorns break into white bloom.',toast:'The brass rose opens. The names are safe.'};
 if(EP_HAPPEN.ends)EP_HAPPEN.ends['ba08-garden']={deed:'ba08-rose',end:'Kit found the well at daybreak. The white roses had climbed right over the lip.'};

 EP_HAPPEN.deeds['ba01-watch']={grand:true,at:'ba01-watch',role:'party',act:'Ring once for relief',
  done:'One note crosses the water. For the first time in years, the watch has been relieved.',
  toast:'The watch is relieved.'};
})();

// Only cut the sections through which the camera sees the leading character.
// Test the actual line of sight, with a small allowance for shoulder width.

;



;


// C07. Preserve face order and the identity of shared vertices while
// pruning construction geometry. The write cursor never passes the reader.

;

// PW01. Keep the route's original class for foot wear, wheel marks and map styling.
// All clearance, terrain and decoration passes read the increased physical width.
const PW01_SCALE=1.5;

;

// FT02. Reuse the Hollow Fern bed and preserve the old road as a shortcut.
// Run once, after the seeded scenery pass, before road baking and shoulder clearance.

;


;


;


// Slightly softer ground decals: retain painted grass details, but avoid the dark
// island-like cards reported on mobile. The terrain mask supplies a continuous road.

;

// M015 shared ground art: one restrained, seam-safe surface family for every zone.
// Reuses existing texture slots, terrain mask, and collision/navigation geometry.
const SHARED_GROUND={revision:1,materials:[],retiredTurfFaces:0,retiredTurfMaterials:0,gradedTextures:[],originalHeroBrightness:true,geometryBefore:0,geometryAfter:0};

;


;


;


;


;


;


;


// 3D034 \u2014 original seamless architectural material kit. These replace existing
// image slots, not geometry or gameplay. Family variations preserve local palettes.
const ARCH_SURFACES=Object.freeze({
 stone:'rubble',smithStone:'rubble',armorStone:'ashlar',leatherStone:'rubble',royalStone:'ashlar',royalCryptStone:'rubble',
 royalTrim:'limestone',royalCryptTrim:'limestone',royalPottery:'plaster',
 roof:'slate',brick:'cedar',smithSlate:'slate',armorRoof:'slate',leatherRoof:'cedar',royalSlate:'slate',
 wood:'oak',darkwood:'oak',smithTimber:'oak',armorOak:'oak',leatherOak:'oak',royalOak:'oak',
 plank:'plank',leatherFloor:'plank',smithFloor:'flag',armorFloor:'flag',royalFloor:'flag',royalCryptFloor:'flag',royalDungeonFloor:'flag',royalDarkSlate:'flag',
 plaster:'plaster',smithPlaster:'plaster',armorPlaster:'plaster',leatherPlaster:'plaster',
 iron:'metal',smithIron:'metal',smithSteel:'metal',smithBronze:'metal',royalCopper:'metal',royalGold:'metal'
});
const ARCH_UV_SCALE=Object.freeze({ashlar:2.46,rubble:2.22,flag:2.55,limestone:1.85,plaster:2.85});
const MATERIAL_APPLIED=new Set();
const MATERIAL_ARTWORK={decoded:0,failed:[],applied:[],continuousFaces:0,pixels:0};

;


;


// Open-world visibility culling: static geometry grouped in 16m cells. No loading or map swaps.
// Future districts can produce further chunks without changing the global coordinate system.
// C07. Build the static scene in stages, compacting editable faces before
// allocating the terrain grid, textures, or GPU upload buffers. Cells and
// material lists keep the original face order. Camera motion uses GPU ranges.
const CHUNK_SIZE=16, WORLD_CHUNKS=new Map();

;


;


;

// Conservative view-space bounding hierarchy. Unlike the old world-wide
// linear scan, off-camera branches are skipped, then exactly the same
// per-chunk bounds test is applied. Large walls and overhanging roofs
// retain their full bounds, including Canvas cutaway vertices.

;


;


;


// HF09. Makers: what the world builders leave running, made again without the builders.
function FIN_districts_585(grain){
const atlas=()=>{
   const cv=document.createElement('canvas'),g=cv.getContext('2d'),r=localRandom(979344);
   cv.width=1024;cv.height=512;g.lineCap='round';
   for(let k=0;k<4;k++){
    const ox=256*k;
    g.save();g.translate(ox,0);g.beginPath();g.rect(1,1,254,510);g.clip();
    for(let i=0;i<52;i++){
     const base=16+r()*218,tip=base+3+25*(r()-.51),Y=70+57*r()+132*r()**4,light=r(),
         c=k===1?[157,142,67]:k===2?[145,140,69]:[181,144,68],
         col=(d=0,m=1)=>'rgb('+c.map((l,j)=>Math.round((l+light*27+d*(j===2?1.23:1))*m)).join(',')+')';
     let grd=g.createLinearGradient(0,Y,0,510);grd.addColorStop(0,col(13));grd.addColorStop(.47,col(-6,.81));grd.addColorStop(1,'#423820');
     g.lineWidth=2.6+2*r();g.strokeStyle=grd;g.beginPath();g.moveTo(base,516);g.quadraticCurveTo(base-6,274,tip,Y);g.stroke();
     for(let j=0;j<3;j++){
      const L=36+r()*46,A=296+64*j+(r()-.5)*69,side=r()<.5?1:-1,M=base+(tip-base)*(510-A)/(510-Y)-3;
      g.beginPath();g.moveTo(M,A);g.quadraticCurveTo(M+L*side*.28,A-76,M+L*side,A-L*.81);g.quadraticCurveTo(M+L*side*.63,A-L*.98,M,A+17);
      g.fillStyle=col(-4-j*4,.71+light*.16);g.fill();
     }
     const h=35+16*r(),lean=(r()-.47)*.38;
     g.save();g.translate(tip,Y+3);g.rotate(lean);
     g.lineWidth=2.04;g.strokeStyle=col(6);g.beginPath();g.moveTo(0,4);g.lineTo(0,-h-9);g.stroke();
     for(let j=0;j<11;j++){
      const y=-h*j/12,side=j%2?-1:1;
      g.fillStyle=col((j%2?15:-1)+j*1.9);
      g.beginPath();g.ellipse(side*2.48,y,2.3,5.8,side*.51,0,TAU);g.fill();
      g.strokeStyle=col(26);g.lineWidth=.91;g.beginPath();g.moveTo(side*4,y-3);g.lineTo(side*6,y-10-r()*10);g.stroke()
     }g.restore()
    }
    g.restore()
   }
   return cv
  };
let group;
let material;
const build=N=>{
   const T=N.THREE;
   group=new T.Group();group.name='Barleycross \u00b7 windrows';N.scene.add(group);
   material=N.material.custom(N.material.plain(atlas(),true),{side:T.DoubleSide,cutout:true,cut:.32});
   material.uniforms.sgMotion={value:new T.Vector2(0,0)};
   material.vertexShader='uniform vec2 sgMotion;\n'+material.vertexShader.replace('vec4 wp = m * vec4(position, 1.0);',
   `vec4 wp = m * vec4(position, 1.0);
    float stem=clamp(position.y,0.,1.35);
    float breeze=sin(sgMotion.x*.97-wp.x*.55+wp.z*.31)+.33*sin(sgMotion.x*2.31-wp.z*.59-wp.x*.78);
    wp.xz+=stem*stem*vec2(.075,.042)*(breeze*sgMotion.y+.56);
    wp.y-=.022*stem*stem*abs(breeze);`);
   for(let [x,z,w,d,ang,s,type] of grain){
    const geo=new T.BufferGeometry(),p=[],n=[],uv=[],idx=[],r=localRandom(7894+Math.round(z*141)),cs=Math.cos(ang),sn=Math.sin(ang);
    const put=(x,z,ang,w,h,t,bias,type)=>{
      const st=p.length/3,u0=(type+.011)*.25,u1=(type+.989)*.25,dx=Math.cos(ang)*w*.5,dz=Math.sin(ang)*w*.5;
      for(let j=0;j<4;j++){
       let side=j%2===0?-1:1,f=j>1?1:0;
       p.push(x+dx*side+bias*f,.019+f*h,z+dz*side+.065*f);
       n.push(.23*Math.cos(ang),.94,.21*Math.sin(ang),t*(f?.557:.275));
       uv.push(j%2===0?u0:u1,f?.003:.997)
      }
      idx.push(st,st+1,st+2,st+2,st+1,st+3)
    };
    const rows=Math.round(w/.91);
    for(let i=0;i<rows;i++){
     // Narrow wheel marks through several plots. Cut stubble by the mill.
     let low=type===2&&i<5||type===0&&(i===5||i===8);
     for(let v=-d/2+.5+r()*.39;v<d/2-.31;v+=.42+r()*.15){
      const u=(i+.5)*w/rows-w/2+(r()-.5)*.195+.12*Math.sin(v*.38+i*.12),
       X=x+u*cs+v*sn,Z=z-u*sn+v*cs,light=1+.068*Math.cos(X*.78+Z*.24)+.034*Math.sin(Z*1.4),
       tall=s*(.985+.21*r()+.078*Math.sin(X*.56+Z*.48))*(low?.28:1),
       b=.072*(r()-.45);
      const tint=light*(.91+.17*r());
      put(X,Z,1.57-ang+(r()-.5)*.95,.84+r()*.33,tall,tint,b,type);
      put(X+.077,Z+.025,-ang+(r()-.5)*.97,1.03+r()*.36,tall*.97,tint*.96,-b,r()>.65?3:type);
     }
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('dfNormal',new T.Float32BufferAttribute(n,4));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,material);mesh.name='Barleycross \u00b7 field '+(group.children.length+1);mesh.matrixAutoUpdate=false;group.add(mesh)
   }
  };
return N=>{
    const visible=!N.debug.spritesOnly&&!cryptView()&&!keepActive()&&Math.abs(camera.x)<160&&camera.z>86&&camera.z<380;
    if(!visible){if(group)group.visible=false;return}
    if(!group||group.parent!==N.scene)build(N);
    group.visible=true;
    material.uniforms.sgMotion.value.set(now, .38+.67*(N.weather?.wind?.strength||0))
  }
}
DF_FIN.add({FIN_districts_585});

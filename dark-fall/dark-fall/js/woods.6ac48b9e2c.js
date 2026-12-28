if(!DF_FIN.on){extendEastReach();dressWildwoodVerge();dressWoodlandJourney();dressDeepWildwood()}
// 3D046 --- Zone foundation. All stronghold interior coordinates are local to a remote scene.
// Strictly keep outdoor terrain, roads and gate collision out of the interior navigation graph.
const KEEP={
 id:'sorcerer-stronghold-interior',x:1100,z:135,w:134,d:100,storeyHeight:6,
 outside:{x:730.7,z:135},floorArea:13400,plainsArea:40171,
 floors:[],stairs:[],triangles:0,
 entry:{x:1040,z:135,level:'keep-floor-1',y:0},
// @DFZONE-BEGIN castle:floor-plan-labels
 plans:[
  {title:'The Iron Gate \u00b7 Lower Garrison',rooms:[['Iron Gate Hall',-39,0],['North Muster Court',-40,-30],['South Muster Court',-40,30],['Processional Hall',0,0],['Arsenal',49,30]]},
  {title:'The Silent Court \u00b7 Upper Quarters',rooms:[['West Gallery',-39,0],['Officers\u2019 Chambers',-35,-30],['Abandoned Refectory',-36,33],['Portrait Gallery',0,0],['Scribe\u2019s Library',50,29]]},
  {title:'The Black Crown \u00b7 High Keep',rooms:[['Antechamber',-39,0],['Reliquary',-35,-30],['Ritual Archives',-49,28],['Crown Hall',0,0],['Black Crown Sanctuary',50,30]]}
 ]
// @DFZONE-END castle:floor-plan-labels
};
const ZONE_FOUNDATION=Object.freeze({
 version:'3D047',units:'world units',outdoorWorld:{...WORLD},
 plains:{id:'royal-plains',from:{x:122,z:20.6},to:{x:470,z:130.15},estimatedWalkableArea:40171},
 forest:{id:'shattered-wildwood',from:{x:470,z:130.15},outerGate:{x:701,z:135},to:{...KEEP.outside},includes:'stronghold facade, gate, exterior and courtyard'},
 castle:{id:KEEP.id,door:{...KEEP.outside},interiorOrigin:{x:KEEP.x,z:KEEP.z},width:KEEP.w,depth:KEEP.d,floorArea:KEEP.floorArea,levels:3,storeyHeight:KEEP.storeyHeight,entry:{...KEEP.entry}}
});
const keepGallery=id=>typeof id==='string'&&id.startsWith('keep-floor-');

;


;


;


;


;

// @DFZONE-BEGIN castle:interior-shell

;



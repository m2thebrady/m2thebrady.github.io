// HF09 \u00b7 the finished world (Claude, 27 December 2026)
// Every start used to build the same world again: five million faces, a million placements, seven hundred painted surfaces. Now that work is done once,
// when a version is made (tools: see docs/FINISHED-WORLD.md), and this file reads the result: the things of the world with all their connections, the
// meshes in their final order for the graphics chip, and the surfaces as lossless pictures. Nothing is approximated: the bake checks that what is
// read here is the same, value for value, as what the builders make.
// The builders are all still here. They run as before when anything is not as expected: another setting of the look, no WebGL 2, a missing or
// damaged file, a graphics problem, or ?bake=0.
'use strict';
(()=>{      // IN70
 const P=HTMLCanvasElement.prototype,own=P.getContext,on=!/[?&]canvas70=0/.test(location.search);let start=true;
 P.getContext=function(k,a){
  if(on&&k==='2d'&&(!a||a.willReadFrequently===undefined)&&!this.isConnected){
   if(start&&document.getElementById('loading')?.classList.contains('hide'))start=false;
   const {width:w,height:h}=this;      // later only what looks like a surface of the world (128, 256, 512 ...): those are painted on demand
   if(start||w>127&&h>127&&!(w&w-1)&&!(h&h-1))a={...a,willReadFrequently:true}
  }
  return a===undefined?own.call(this,k):own.call(this,k,a)
 }
})();
const DF_FIN=(()=>{
 const PARTS=/*PARTS*/{"world":{"files":[0,1],"raw":76869987},"data":{"files":[2],"raw":25885235},"mesh":[{"files":[3,4,5,6],"raw":126405468},{"files":[7],"raw":28529017}],"pics":[{"file":8,"list":[[0,0,254490,2048,2048],[1,254490,430894,768,768],[2,685384,32012,256,256],[3,717396,268276,512,512],[4,985672,161458,512,512],[5,1147130,39560,256,256],[6,1186690,29792,256,256],[7,1216482,45450,256,256],[8,1261932,38280,256,256],[9,1300212,40594,256,256],[10,1340806,32016,256,256],[11,1372822,32174,256,256],[12,1404996,224682,512,512],[13,1629678,30012,256,256],[14,1659690,30018,256,256],[15,1689708,29222,256,256],[16,1718930,30582,256,256],[17,1749512,40004,256,256],[18,1789516,9674,256,256],[19,1799190,216822,512,512],[20,2016012,119554,512,512],[21,2135566,43722,256,256],[22,2179288,28408,256,256],[23,2207696,30170,256,256],[24,2237866,31126,256,256],[25,2268992,30538,256,256],[26,2299530,44,256,256],[27,2299574,44,256,256],[28,2299618,44,256,256],[29,2299662,44,256,256],[30,2299706,44,256,256],[31,2299750,44,256,256],[32,2299794,44,256,256],[33,2299838,44,256,256],[34,2299882,170512,512,512],[35,2470394,206028,512,512],[36,2676422,175572,512,512],[37,2851994,45818,256,256],[38,2897812,39122,256,256],[39,2936934,25404,256,256],[40,2962338,29126,256,256],[41,2991464,39730,256,256],[42,3031194,36214,256,256],[43,3067408,30144,256,256],[44,3097552,30330,256,256],[45,3127882,31446,512,512],[46,3159328,101242,512,512],[47,3260570,122130,512,512],[48,3382700,31020,256,256],[49,3413720,123086,512,512],[50,3536806,170514,512,512],[51,3707320,206032,512,512],[52,3913352,47046,256,256],[53,3960398,39116,256,256],[54,3999514,170514,512,512],[55,4170028,206032,512,512],[56,4376060,45816,256,256],[57,4421876,39120,256,256],[58,4460996,39140,256,256],[59,4500136,39112,256,256],[60,4539248,39134,256,256],[61,4578382,30234,256,256],[62,4608616,175902,512,512],[63,4784518,43816,256,256],[64,4828334,30128,256,256],[65,4858462,29116,512,512],[66,4887578,31660,512,512],[67,4919238,170514,512,512],[68,5089752,170514,512,512],[69,5260266,206032,512,512],[70,5466298,39114,256,256],[71,5505412,175580,512,512],[72,5680992,30346,256,256],[73,5711338,30166,256,256],[74,5741504,39732,256,256],[75,5781236,27620,512,512],[76,5808856,39126,256,256],[77,5847982,39556,256,256],[78,5887538,39104,256,256],[79,5926642,170512,512,512],[80,6097154,30132,256,256],[81,6127286,176956,512,512],[82,6304242,170508,512,512],[83,6474750,170720,512,512],[84,6645470,175524,512,512],[85,6820994,30330,256,256],[86,6851324,175598,512,512],[87,7026922,14982,256,512],[88,7041904,38204,256,256],[89,7080108,21066,256,256],[90,7101174,20028,256,256],[91,7121202,22360,256,256],[92,7143562,22272,256,256],[93,7165834,22766,256,256],[94,7188600,25390,256,256],[95,7213990,21740,256,256],[96,7235730,22294,256,256],[97,7258024,24768,256,256],[98,7282792,27400,256,256],[99,7310192,29096,256,256],[100,7339288,30572,256,256],[101,7369860,28332,256,256],[102,7398192,19766,256,256],[103,7417958,28828,256,256],[104,7446786,43410,256,256],[105,7490196,45448,256,256],[106,7535644,47600,256,256],[107,7583244,28530,256,256],[108,7611774,27098,256,256],[109,7638872,229846,512,512],[110,7868718,234224,512,512],[111,8102942,226326,512,512],[112,8329268,248418,512,512],[113,8577686,229564,512,512],[114,8807250,124258,512,512],[115,8931508,47628,512,512],[116,8979136,183038,512,512],[117,9162174,30286,256,256],[118,9192460,29958,256,256],[119,9222418,29350,256,256],[120,9251768,30130,256,256],[121,9281898,30212,256,256],[122,9312110,29956,256,256],[123,9342066,29422,256,256],[124,9371488,29324,256,256],[125,9400812,30424,256,256],[126,9431236,30204,256,256],[127,9461440,27674,256,256],[128,9489114,30174,256,256],[129,9519288,30536,256,256],[130,9549824,29812,256,256],[131,9579636,30306,256,256],[132,9609942,28204,256,256],[133,9638146,189940,512,512],[134,9828086,177700,512,512],[135,10005786,223300,512,512],[136,10229086,200348,512,512],[138,10429434,103762,512,512],[139,10533196,2812,256,256],[140,10536008,1235212,1024,1024],[141,11771220,530142,1024,512],[142,12301362,254382,512,512],[143,12555744,190344,512,512],[144,12746088,547750,1024,512],[145,13293838,637118,1024,1024],[146,13930956,1116,256,256],[147,13932072,23638,256,128],[148,13955710,221898,512,512],[149,14177608,1876,256,256],[150,14179484,129504,512,512],[151,14308988,275700,512,512],[152,14584688,234786,512,512],[153,14819474,16966,128,128],[154,14836440,16506,128,128],[155,14852946,18132,128,128],[156,14871078,16694,128,128],[157,14887772,15564,128,128],[158,14903336,13136,128,128],[159,14916472,15910,128,128],[160,14932382,14400,128,128],[161,14946782,17726,128,128],[162,14964508,288264,768,512],[163,15252772,1448296,1024,1024],[164,16701068,220448,512,512],[165,16921516,245510,512,512],[166,17167026,248244,512,512],[167,17415270,281532,512,512],[168,17696802,181810,512,256],[169,17878612,54882,256,256],[170,17933494,338726,512,512],[171,18272220,16944,128,128],[172,18289164,17386,128,128],[173,18306550,17258,128,128],[174,18323808,17096,128,128],[175,18340904,17040,128,128],[176,18357944,184646,512,512],[177,18542590,328734,512,512],[178,18871324,335324,512,512],[179,19206648,333806,512,512],[180,19540454,24702,128,128],[181,19565156,39108,256,256],[182,19604264,74806,256,256],[183,19679070,65080,256,256],[184,19744150,303466,512,512],[185,20047616,1270,32,32],[186,20048886,60698,256,256],[187,20109584,87992,256,256],[190,20197576,145102,512,512],[199,20342678,92610,512,512],[200,20435288,215268,512,512],[137,7041904,38204,256,256],[188,4919238,170514,512,512],[189,4919238,170514,512,512],[191,5260266,206032,512,512],[192,4919238,170514,512,512],[193,5505412,175580,512,512],[194,5466298,39114,256,256],[195,4919238,170514,512,512],[196,5260266,206032,512,512],[197,5781236,27620,512,512],[198,5089752,170514,512,512],[201,18871324,335324,512,512],[202,5711338,30166,256,256],[203,5781236,27620,512,512],[204,20197576,145102,512,512],[205,20342678,92610,512,512],[206,5781236,27620,512,512],[207,4919238,170514,512,512],[208,4919238,170514,512,512],[209,5260266,206032,512,512],[210,4919238,170514,512,512],[211,4919238,170514,512,512],[212,4919238,170514,512,512],[213,4919238,170514,512,512],[214,5260266,206032,512,512],[215,5260266,206032,512,512],[216,5781236,27620,512,512],[217,20435288,215268,512,512],[451,685384,32012,256,256],[582,2299662,44,256,256],[584,2299574,44,256,256],[643,5089752,170514,512,512]]},{"file":9,"list":[[218,0,640620,768,768],[219,640620,1137710,1024,1024],[220,1778330,92474,384,384],[221,1870804,62502,384,384],[222,1933306,100384,384,384],[223,2033690,64430,384,384],[224,2098120,123776,384,384],[225,2221896,100960,384,384],[226,2322856,145184,256,512],[227,2468040,413678,1024,512],[228,2881718,32306,192,192],[229,2914024,420676,1024,768],[230,3334700,360834,512,512],[231,3695534,213702,512,512],[232,3909236,2354,64,64],[233,3911590,2300,64,64],[234,3913890,2222,64,64],[235,3916112,2336,64,64],[236,3918448,2136,64,64],[237,3920584,2132,64,64],[238,3922716,2154,64,64],[239,3924870,2536,64,64],[240,3927406,2528,64,64],[241,3929934,2578,64,64],[242,3932512,2470,64,64],[243,3934982,2148,64,64],[244,3937130,30502,256,256],[245,3967632,30042,256,256],[246,3997674,434570,1024,512],[247,4432244,31518,256,128],[248,4463762,250626,512,512],[249,4714388,176174,512,512],[250,4890562,14252,128,128],[251,4904814,90714,256,256],[252,4995528,631414,1024,512],[253,5626942,684766,1024,512],[254,6311708,154506,512,512],[255,6466214,886,32,128],[256,6467100,4942944,2048,2048],[257,11410044,262930,512,512],[258,11672974,137426,256,512],[259,11810400,158186,512,384],[260,11968586,155932,512,512],[261,12124518,372182,768,512],[262,12496700,130268,512,256],[263,12626968,201702,512,512],[264,12828670,296656,512,512],[265,13125326,5216,128,128],[266,13130542,599228,1024,512],[267,13729770,735744,1024,512],[268,14465514,615800,1024,512],[269,15081314,753920,1024,512],[270,15835234,655038,1024,768],[271,16490272,668248,1024,512]]},{"file":10,"list":[[272,0,5601014,2048,2048],[273,5601014,635218,1024,512],[274,6236232,5447162,2048,2048],[275,11683394,1777738,1024,1024],[276,13461132,715910,1536,576],[277,14177042,49754,256,256],[278,14226796,26190,256,256],[279,14252986,52656,256,256],[280,14305642,53920,256,256],[281,14359562,225260,512,512],[282,14584822,186598,512,512],[283,14771420,267660,512,512],[284,15039080,266126,512,512],[285,15305206,264328,512,512],[286,15569534,265218,512,512],[287,15834752,52090,256,256],[288,15886842,51902,256,256],[289,15938744,52218,256,256],[290,15990962,55318,256,256],[291,16046280,52344,256,256],[292,16098624,179200,512,512],[293,16277824,180216,512,512],[294,16458040,178322,512,512],[295,16636362,55060,256,256],[296,16691422,41846,256,256],[297,16733268,48194,256,256],[298,16781462,33766,256,256],[299,16815228,233368,512,512],[300,17048596,236542,512,512],[301,17285138,233208,512,512],[302,17518346,50810,256,256],[303,17569156,51254,256,256],[304,17620410,49298,256,256],[305,17669708,53334,256,256],[306,17723042,230224,512,512],[307,17953266,233298,512,512],[308,18186564,221970,512,512],[309,18408534,28620,512,128],[310,18437154,28016,512,128],[311,18465170,28434,512,128],[312,18493604,241092,512,512],[313,18734696,57708,512,256],[314,18792404,48184,512,256],[315,18840588,65448,512,256],[316,18906036,70122,256,256],[317,18976158,122310,512,256],[318,19098468,239516,512,512],[319,19337984,274868,512,512],[320,19612852,275660,512,512],[321,19888512,276672,512,512],[322,20165184,276198,512,512],[323,20441382,277330,512,512]]},{"file":11,"list":[[324,0,276744,512,512],[325,276744,207578,512,512],[326,484322,201798,512,512],[327,686120,206750,512,512],[328,892870,202808,512,512],[329,1095678,10872,128,128],[330,1106550,11436,128,128],[331,1117986,11554,128,128],[332,1129540,11140,128,128],[333,1140680,13346,128,128],[334,1154026,11832,128,128],[335,1165858,46220,256,256],[336,1212078,46198,256,256],[337,1258276,54356,256,256],[338,1312632,48978,256,256],[339,1361610,54938,256,256],[340,1416548,47240,256,256],[341,1463788,50836,256,256],[342,1514624,48306,256,256],[343,1562930,50184,256,256],[344,1613114,61356,256,256],[345,1674470,33582,256,384],[346,1708052,52840,256,256],[347,1760892,124274,512,384],[348,1885166,104788,512,384],[349,1989954,126932,512,384],[350,2116886,124974,512,384],[351,2241860,49806,256,256],[352,2291666,199122,512,512],[353,2490788,209260,512,512],[354,2700048,211042,512,512],[355,2911090,206544,512,512],[356,3117634,215220,512,512],[357,3332854,207420,512,512],[358,3540274,201402,512,512],[359,3741676,138732,512,512],[360,3880408,45956,256,256],[361,3926364,136086,512,512],[362,4062450,41436,256,256],[363,4103886,136048,512,512],[364,4239934,44610,256,256],[365,4284544,34432,256,256],[366,4318976,12780,128,128],[367,4331756,17494,128,128],[368,4349250,8952,128,128],[369,4358202,57008,256,256],[370,4415210,50924,256,256],[371,4466134,49400,256,256],[372,4515534,53638,256,256],[373,4569172,55212,256,256],[374,4624384,56658,256,256],[375,4681042,50900,256,256],[376,4731942,54108,256,256],[377,4786050,58066,256,256],[378,4844116,58268,256,256],[379,4902384,57810,256,256],[380,4960194,58532,256,256],[381,5018726,233546,512,512],[382,5252272,256766,512,512],[383,5509038,244774,512,512],[384,5753812,243544,512,512],[385,5997356,236766,512,512],[386,6234122,226256,512,512],[387,6460378,97614,512,512],[388,6557992,99446,512,512],[389,6657438,101736,512,512],[390,6759174,80980,512,512],[391,6840154,82268,512,512],[392,6922422,83466,512,512],[393,7005888,56154,256,256],[394,7062042,51928,256,256],[395,7113970,179906,1024,512],[396,7293876,212400,1024,512],[397,7506276,54,512,512],[399,7506330,120838,512,512],[400,7627168,80318,256,256],[401,7707486,26172,256,256],[402,7733658,54,512,512],[403,7733712,54,512,512],[404,7733766,54,512,512],[405,7733820,54,512,512],[406,7733874,136802,512,512],[407,7870676,137424,512,512],[408,8008100,174686,512,512],[409,8182786,43014,512,512],[410,8225800,54,512,512],[411,8225854,54,512,512],[412,8225908,54,512,512],[413,8225962,264596,512,512],[414,8490558,265406,512,512],[415,8755964,266020,512,512],[416,9021984,266350,512,512],[417,9288334,259322,512,512],[418,9547656,209648,512,512],[419,9757304,167390,512,512],[420,9924694,173498,512,512],[421,10098192,167728,512,512],[422,10265920,131704,512,512],[423,10397624,136284,512,512],[424,10533908,130774,512,512],[425,10664682,162810,512,512],[426,10827492,179916,512,512],[427,11007408,132226,512,512],[428,11139634,115812,256,512],[429,11255446,68178,256,256],[430,11323624,67356,256,256],[431,11390980,70132,256,256],[432,11461112,270658,512,512],[433,11731770,275446,512,512],[434,12007216,136264,512,512],[435,12143480,37790,256,256],[436,12181270,29756,256,256],[437,12211026,75118,256,256],[438,12286144,178584,512,512],[439,12464728,145520,512,512],[440,12610248,237944,512,512],[441,12848192,251518,512,512],[442,13099710,124392,512,512],[443,13224102,138586,512,512],[444,13362688,28864,256,256],[445,13391552,31466,256,256],[446,13423018,36388,256,256],[447,13459406,41108,256,256],[448,13500514,27244,256,256],[449,13527758,69936,384,384],[450,13597694,6634,96,96],[452,13604328,44408,256,256],[453,13648736,46068,256,256],[454,13694804,43722,256,256],[455,13738526,48544,256,256],[456,13787070,1004,128,128],[457,13788074,81340,256,256],[458,13869414,87744,256,256],[459,13957158,82590,256,256],[460,14039748,232386,512,512],[461,14272134,97624,384,384],[462,14369758,102162,384,384],[463,14471920,92276,384,384],[464,14564196,119010,320,320],[465,14683206,106594,320,320],[466,14789800,112472,320,320],[467,14902272,63590,384,288],[468,14965862,63510,384,288],[469,15029372,57006,384,288],[470,15086378,94708,384,192],[471,15181086,169274,384,384],[472,15350360,73314,384,160],[473,15423674,92146,384,192],[474,15515820,164008,384,384],[475,15679828,70172,384,160],[476,15750000,88256,384,192],[477,15838256,166384,384,384],[478,16004640,70388,384,160],[479,16075028,137134,384,320],[480,16212162,130442,384,320],[481,16342604,135196,384,320],[482,16477800,140374,384,320],[483,16618174,131342,384,320],[484,16749516,75138,384,220],[485,16824654,71948,384,220],[486,16896602,75866,384,220],[487,16972468,227096,512,384],[488,17199564,209356,512,384],[489,17408920,234914,512,384],[490,17643834,205684,512,384],[491,17849518,237236,512,384],[492,18086754,229356,512,384],[493,18316110,248582,512,384],[494,18564692,252952,512,384],[495,18817644,235564,512,512],[496,19053208,169384,512,512],[497,19222592,166852,512,512],[498,19389444,178290,512,512],[499,19567734,44716,384,256],[500,19612450,43914,384,256],[501,19656364,34808,384,256],[502,19691172,22628,128,128],[503,19713800,1592,32,64],[504,19715392,1630,32,64],[505,19717022,1600,32,64],[506,19718622,1776,32,64],[507,19720398,1736,32,64],[508,19722134,1620,32,64],[509,19723754,38,8,8],[510,19723792,38,8,8],[511,19723830,38,8,8],[512,19723868,654394,1024,1024],[513,20378262,501392,1024,1024],[398,7506276,54,512,512]]},{"file":12,"list":[[514,0,328668,512,512],[515,328668,336842,512,512],[516,665510,338868,512,512],[517,1004378,363114,512,512],[518,1367492,93320,384,384],[519,1460812,89464,384,384],[520,1550276,89430,384,384],[521,1639706,734202,1024,1024],[522,2373908,650814,1024,1024],[523,3024722,407384,1024,1024],[524,3432106,122,16,16],[525,3432228,156,16,16],[526,3432384,148,16,16],[527,3432532,154,16,16],[528,3432686,162,16,16],[529,3432848,164,16,16],[530,3433012,146,16,16],[531,3433158,160,16,16],[532,3433318,148,16,16],[533,3433466,166,16,16],[534,3433632,160,16,16],[535,3433792,154,16,16],[536,3433946,170,16,16],[537,3434116,154,16,16],[538,3434270,164,16,16],[539,3434434,143800,512,512],[540,3578234,140518,512,512],[541,3718752,144454,512,512],[542,3863206,140628,512,512],[543,4003834,140388,512,512],[544,4144222,183118,512,512],[545,4327340,184496,512,512],[546,4511836,185188,512,512],[547,4697024,149832,512,512],[548,4846856,152596,512,512],[549,4999452,772444,1024,1024],[550,5771896,711592,1024,1024],[551,6483488,184132,1024,512],[552,6667620,154718,1024,512],[553,6822338,162918,1024,512],[554,6985256,929228,1024,1024],[555,7914484,139802,512,512],[556,8054286,197374,512,512],[557,8251660,603964,1024,1024],[558,8855624,88418,512,512],[559,8944042,129652,512,512],[560,9073694,117876,512,512],[561,9191570,144582,512,512],[562,9336152,215026,512,512],[563,9551178,206854,512,512],[564,9758032,278708,768,512],[565,10036740,259254,512,512],[566,10295994,7344,128,128],[567,10303338,167538,512,512],[568,10470876,178296,512,512],[569,10649172,244564,768,384],[570,10893736,144094,512,208],[571,11037830,213562,512,512],[572,11251392,286590,512,512],[573,11537982,305502,512,512],[574,11843484,142394,512,256],[575,11985878,271600,512,512],[576,12257478,21130,256,64],[577,12278608,55664,256,256],[578,12334272,55840,256,256],[579,12390112,44642,256,256],[580,12434754,51854,256,256],[581,12486608,44920,256,256],[583,12531528,96066,512,512],[585,12627594,99778,512,512],[586,12727372,30132,256,256],[587,12757504,17028,128,128],[588,12774532,9468,128,128],[590,12784000,54472,256,256],[592,12838472,167252,512,256],[593,13005724,61408,256,256],[594,13067132,181662,512,256],[595,13248794,267896,384,512],[596,13516690,179068,256,512],[597,13695758,94934,256,256],[598,13790692,343378,512,384],[599,14134070,183564,512,256],[600,14317634,326040,512,512],[601,14643674,367090,512,512],[602,15010764,183178,384,384],[603,15193942,376210,512,512],[604,15570152,372274,512,512],[605,15942426,357760,512,512],[606,16300186,189324,512,256],[607,16489510,745612,1536,384],[608,17235122,82076,256,256],[609,17317198,180360,256,512],[610,17497558,329412,512,512],[611,17826970,83830,256,256],[612,17910800,179650,256,512],[613,18090450,327896,512,512],[614,18418346,183230,256,512],[615,18601576,326846,512,512],[616,18928422,82864,256,256],[617,19011286,181138,256,512],[618,19192424,330670,512,512],[619,19523094,83010,256,256],[620,19606104,330190,512,512],[621,19936294,91284,256,256],[622,20027578,180894,256,512],[623,20208472,328086,512,512],[624,20536558,41712,128,256],[589,12531528,96066,512,512],[591,12627594,99778,512,512]]},{"file":13,"list":[[625,0,511654,768,512],[626,511654,41410,128,256],[627,553064,41598,128,256],[628,594662,1469904,1536,768],[629,2064566,95154,256,256],[630,2159720,93448,256,256],[631,2253168,94160,256,256],[632,2347328,87674,256,256],[633,2435002,94240,256,256],[634,2529242,92430,256,256],[635,2621672,182146,256,512],[636,2803818,98626,384,384],[637,2902444,493368,768,512],[638,3395812,66148,256,256],[639,3461960,108626,256,512],[640,3570586,24520,128,128],[641,3595106,176272,256,512],[642,3771378,330766,512,512],[644,4102144,404490,768,384],[645,4506634,402028,768,384],[646,4908662,398424,512,512],[647,5307086,491932,768,512],[648,5799018,6270,96,96],[649,5805288,7322,96,96],[650,5812610,6582,96,96],[651,5819192,7468,96,96],[652,5826660,6630,96,96],[653,5833290,6308,96,96],[654,5839598,6342,96,96],[655,5845940,7510,96,96],[656,5853450,7484,96,96],[657,5860934,7150,96,96],[658,5868084,180754,256,512],[659,6048838,40222,128,256],[660,6089060,246388,512,384],[661,6335448,106914,192,448],[662,6442362,247364,512,384],[663,6689726,48720,256,160],[664,6738446,178476,384,384],[665,6916922,570274,768,768],[666,7487196,181198,384,384],[667,7668394,1562894,1536,768],[668,9231288,501410,768,512],[669,9732698,750146,768,768],[670,10482844,1562516,1536,768],[671,12045360,503708,512,768],[672,12549068,505416,512,768],[673,13054484,72012,256,384],[674,13126496,20606,256,256],[675,13147102,123152,384,384],[676,13270254,35590,256,256],[677,13305844,346388,512,512]]}],"files":["assets/bank/286187fd70cde043eb74.bin","assets/bank/3e62b102911d3a12b578.bin","assets/bank/f846b36078f6463326df.bin","assets/bank/ff89b69ba718d097188e.bin","assets/bank/08cf5b56ebca64c6531a.bin","assets/bank/230e66d37e966bf43170.bin","assets/bank/1d576307b5820e07f9e4.bin","assets/bank/cc4e66175c5ab7771853.bin","assets/bank/29f83a00d7c55398d177.bin","assets/bank/41fdb4257747bee03d0e.bin","assets/bank/4a61e842549a1145a431.bin","assets/bank/0de363b2aa40bfc5b1c4.bin","assets/bank/9ebed059616e49eb871d.bin","assets/bank/b4b1060fa54f08ef04bb.bin"],"sizes":[20971520,9329782,8787779,20971520,20971520,20971520,7225873,9282481,20650556,17158520,20718712,20879654,20578270,13652232]}/*END*/,CODE=/*CODE*/"foundation.2cdd3a1ed0,functions.8bb79d9867,highlands.b8596f9a74,plains.281d0935d0,woods.6ac48b9e2c,keep.c946a80749,districts.a8af0d58ea,3204233,un08731qc40tv"/*END*/,OFF='df-build-world-v1';
 const fns=Object.create(null);
 const F={on:false,why:'',fns,own:{},made:null,data:null,stats:{},add(o){Object.assign(fns,o)},
  // What a builder leaves running is made here, from its name and what it was given. The bake writes both down.
  mk(name,args){const f=fns[name](...args);F.made?.set(f,[name,args]);return f}};
 // --- may this start use it? ------------------------------------------------------------------------------------------------------------------
 // Switches in the Menu that change what gets built or painted, with the value that means "the old way". The files hold the world with none of them.
 const SETTINGS={"df-castleground-v1":["original"],"df-hillrock-v1":["old"],"df-ground-v1":["previous"],"df-grass-v1":["original"],"df-bushes-v1":["off"],"df-farwood-v1":["old"],"df-worldlook-v1":["classic"],"df-backgrounds-v1":["before"],"df-barrow-v1":["original"],"df-nine-barrows-v1":["original"],"df-southpass-v1":["0"],"darkfall-charcoal-hollow-v1":["0"],"darkfall-wats-hut-v1":["0"],"df-wr02":["off"],"df-world-v1-stone":["0"],"df-world-v1-world":["0"],"df-water-look09":["0"],"df-world-light10":["0"],"df-light-v1":["old"],"df-air05-v1":["old"]};
 const QUERY=new Set(['light79','startup78','app','sw','source','launch','utm_source','utm_medium','utm_campaign','bench','bench07','walktest','v','r','t','party','fresh','bake']);
 // The files belong to exactly this code. When a script that has to do with the world was changed and the files were not made again, they are left alone.
 F.code=()=>{let a=5381,b=52711,n=0;for(const s of document.scripts){if(s.src||s.dataset.art||s.type&&!/javascript/.test(s.type))continue;const t=s.textContent;n+=t.length;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a,33)^c;b=Math.imul(b,31)+c|0}}
  return ['foundation','functions','highlands','plains','woods','keep','districts'].map(k=>DF43.files[k].slice(3,-3)).join()+','+n+','+(a>>>0).toString(36)+(b>>>0).toString(36)};
 function allowed(){
  if(!PARTS)return 'no files';
  const q=new URLSearchParams(location.search);if(q.get('bake')==='0')return 'switched off';
  for(const k of q.keys())if(!QUERY.has(k))return 'address: '+k;
  if(location.hash.length>1&&/[#&]?df/.test(location.hash))return 'address';
  try{if(sessionStorage.getItem('df-keep-records-v1')==='1')return 'after a graphics problem';
   if(sessionStorage.getItem(OFF)==='1')return 'a file was missing';
   for(const k in SETTINGS){const v=localStorage.getItem(k);if(v!==null&&SETTINGS[k].includes(v))return 'setting: '+k}}catch(_){return 'no storage'}
  if(typeof DecompressionStream!=='function'||typeof Blob!=='function')return 'old browser';
  if(!DF_NEXT.wanted)return 'older renderer';
  if(!F.trust&&F.code()!==CODE)return 'the code changed after the world was made';
  try{if(!DF_NEXT.assets.enabled())return 'no WebGL 2'}catch(_){return 'no WebGL 2'}
  return ''}
 // --- the files -------------------------------------------------------------------------------------------------------------------------------
 let got=0,want=1,stop=null,said=0;
 const say=()=>{if(F.on)return;const t=performance.now();if(t-said<90&&got<want)return;said=t;DF43.progress('Opening the world',4+7*Math.min(1,got/want))};
 // IN64. Restrict the number of responses and large picture checks in memory.
 // The file order, byte sizes, content checks and retry policy stay the same.
 const run64=(capacity)=>{
  let active=0;const queue=[];
  function pump(){
   while(active<capacity&&queue.length){
    const item=queue.shift();active++;
    Promise.resolve().then(item.work).then(item.ok,item.no).finally(()=>{active--;pump()})
   }
  }
  return work=>new Promise((ok,no)=>{queue.push({work,ok,no});pump()})
 };
 const enabled78=new URLSearchParams(location.search).get('startup78')!=='0';
 // After Blob construction the reader owns a snapshot. Dispose of only
 // our private, whole input buffers, never a view of shared storage.
 function free78(b){
   if(enabled78)try{b.transferToFixedLength?.(0)}catch(_){}
 }
 function snapshot78(q){
   const b=new Blob(q);
   if(enabled78)for(const v of q)if(v.byteLength===v.buffer.byteLength)free78(v.buffer);
   return b
 }
 const network64=run64(2),verify64=run64(1);
 async function file(p,size){
  return network64(async()=>{
   for(let n=0;;n++){
    let part=0,d=null,clock=performance.now(),left=45000,checkpoint=0;
    const req=new AbortController(),cancel=()=>req.abort();
    if(stop.signal.aborted)throw Error('cancelled');
    stop.signal.addEventListener('abort',cancel,{once:true});
    const timeout=setInterval(()=>{
     const t=performance.now();
     if(part!==checkpoint){left=45000;checkpoint=part}
     else if(!document.hidden)left-=Math.min(2500,t-clock);
     clock=t;if(left<=0)cancel()
    },1000);
    try{
     const r=await fetch(p,{signal:req.signal,cache:n?"reload":"default"});if(!r.ok)throw Error(r.status+' '+p);
     const ready=[];let q=[],bytes=0;
     d=r.body.getReader();
     for(;;){
      const {value,done}=await d.read();if(done)break;
      part+=value.length;got+=value.length;
      if(part>size)throw Error('too long '+p);
      q.push(value);bytes+=value.length;say();
      if(bytes>=524288){ready.push(snapshot78(q));q=[];bytes=0}
     }
     if(part!==size)throw Error('size of '+p);
     return new Blob(ready.concat(snapshot78(q)))
    }catch(e){
     if(d)try{await d.cancel()}catch(_){}
     got-=part;if(n>=2||stop.signal.aborted)throw e;
     await new Promise(y=>setTimeout(y,600*(n+1)))
    }finally{clearInterval(timeout);stop.signal.removeEventListener("abort",cancel);d?.releaseLock()}
   }
  })
 }
 const fetched=async s=>({raw:s.raw,blob:new Blob(await Promise.all(s.files.map(i=>file(PARTS.files[i],PARTS.sizes[i]))))});
 // Read exactly the declared layout, across arbitrary gzip chunk boundaries.
 // Drain through the trailer. A truncated or extra byte must never be accepted.
 // Read one verified-length part at a time. Gzip headers and mesh blocks may
 // cross file boundaries. Never construct the entire compressed mesh blob.
 function stream73(s,first86){
   let index=0,reader=null,cancelled=false;
   return {raw:s.raw,stream:new ReadableStream({
     async pull(controller){
       for(;;){
         if(cancelled)return;
         if(!reader){
           if(index===s.files.length){controller.close();return}
           const i=s.files[index++],slot=index===1&&first86;
           // The header reader cancels its stream. Reopen just its immutable Blob.
           const b=slot?.blob||await file(PARTS.files[i],PARTS.sizes[i]);
           if(slot){if(slot.blob){F.stats.reused86=b.size;slot.blob=null}else if(!cancelled)slot.blob=b}
           if(cancelled)return;
           reader=b.stream().getReader();
           F.stats.maxMeshPart73=Math.max(F.stats.maxMeshPart73||0,b.size);
           if(!F.stats.meshRead73&&!document.getElementById('loading')?.classList.contains('failed')){
             const el=document.getElementById('loadtext');
             if(el)el.textContent='Preparing scenery '+index+' / '+s.files.length+' \u00b7 85%'
           }
         }
         const q=await reader.read();if(cancelled)return;
         if(!q.done){controller.enqueue(q.value);return}
         reader.releaseLock();reader=null
       }
     },
     cancel(){cancelled=true;return reader?.cancel()}
   },{highWaterMark:0})}
 }
 async function read64(s,decode){
  const raw=s.raw,r=(s.stream||s.blob.stream()).pipeThrough(new DecompressionStream('gzip')).getReader();
  s.blob=null;
  let part=null,at=0,total=0;
  function check(n){if(!Number.isSafeInteger(n)||n<0||n>raw-total)throw Error('invalid world length')}
  async function take(dest){
   check(dest.byteLength);
   let off=0;
   while(off<dest.length){
    if(!part||at===part.length){
     const q=await r.read();if(q.done)throw Error('incomplete world file');
     part=q.value;at=0
    }
    const n=Math.min(part.length-at,dest.length-off);
    dest.set(part.subarray(at,at+n),off);at+=n;off+=n;total+=n;
   }
   return dest
  }
  async function bytes(n){check(n);return take(new Uint8Array(n))}
  try{
   const h=await bytes(4),n=new DataView(h.buffer).getUint32(0,true);
   const header=JSON.parse(new TextDecoder().decode(await bytes(n)));
   const out=await decode(header,take,bytes,raw-total);
   if(total!==raw||part&&at!==part.length)throw Error('world length mismatch');
   for(;;){const q=await r.read();if(q.done)break;if(q.value.length)throw Error('world file too long')}
   return out
  }catch(e){try{await r.cancel()}catch(_){}throw e}
  finally{r.releaseLock()}
 }
 // Fill the final typed arrays once, including the eight rows of transposed doubles.
 async function records64(s){
  return read64(s,async(tb,take,bytes,left)=>{
   const nd=tb.doubles;
   if(!Array.isArray(tb.buf)||![nd,tb.tape,...tb.buf].every(n=>Number.isSafeInteger(n)&&n>=0)||
    tb.tape+8*nd+tb.buf.reduce((t,v)=>t+v,0)!==left)throw Error('record layout');
   const T=await bytes(tb.tape),D=new Float64Array(nd),b=new Uint8Array(D.buffer);
   const row=new Uint8Array(Math.min(131072,nd));
   for(let k=0;k<8;k++)for(let start=0;start<nd;start+=row.length){
    const n=Math.min(nd-start,row.length);
    await take(row.subarray(0,n));
    for(let i=0,o=8*start+k;i<n;i++,o+=8)b[o]=row[i]
   }
   const BUF=[];for(const n of tb.buf)BUF.push((await bytes(n)).buffer);
   return {tb,T,D,BUF}
  })
 }
 async function pictures64(pics){
  let at=0;
  async function worker(){
   while(at<pics.length){const p=pics[at++];if(p)await open(p)}
  }
  await Promise.all(Array.from({length:4},worker))
 }
 let world=null,answers=null,meshes=[],pics=[];
 F.begin=async()=>{
  if(window.DF_STARTLOG?.now)window.DF_STARTLOG.now.v='IN89';
  F.why=allowed();if(F.why){DF43.record?.('Building the world: '+F.why);return false}
  const t=performance.now();want=PARTS.sizes.reduce((a,b)=>a+b,0)-PARTS.mesh.flatMap(m=>m.files).reduce((n,i)=>n+PARTS.sizes[i],0);stop=new AbortController();say();
  // IN73. Progress on a slow first visit is useful. Do not switch to the much
  // larger construction path solely because of an early bandwidth estimate.
  try{
   // Keep the mesh input off the heap until after scene placement. Verify and
   // open one picture bundle at a time, keeping the original dimensions.
   const [w,d]=await Promise.all([fetched(PARTS.world),fetched(PARTS.data)]);
   answers=d;
   await DF_THREE_ADDONS.MeshoptDecoder.ready;
   // IN88. Read at most one upcoming compressed bundle while decoding.
   // One digest, one decoded batch. The same file() handles aborts and retries.
   const pipeline88=DF_NEXT.room08.gb>=8&&!DF_NEXT.room08.hurt&&!DF43.report.tight44&&!document.hidden;
   let next88=null,index88=0;
   F.stats.overlap88=F.stats.wait88=F.stats.buffer88=0;
   for(const p of PARTS.pics){
     const begin88=performance.now(),n=PARTS.files[p.file],slot88=next88&&await next88;
     next88=null;
     if(slot88?.error)throw slot88.error;
     const b=slot88?.blob||await file(n,PARTS.sizes[p.file]);
     F.stats.wait88+=Math.round(performance.now()-begin88);
     if(window.crypto?.subtle)await verify64(async()=>{const buf=await b.arrayBuffer();let h;
       try{h=new Uint8Array(await crypto.subtle.digest('SHA-256',buf))}
       finally{free78(buf)}
       let s='';for(let i=0;i<10;i++)s+=h[i].toString(16).padStart(2,'0');if(!n.includes(s))throw Error('damaged: '+n)});      // (a file is named after its contents)
     const batch=[],solid86=new Set(window.crypto?.subtle&&opaque86[n]||[]);
     for(const [i,a,n,w,h] of p.list)batch.push(pics[i]={blob:b.slice(a,a+n,'image/webp'),w,h,solid86:solid86.has(i)});
     const following88=PARTS.pics[++index88];
     if(pipeline88&&following88&&!DF43.report.tight44&&!document.hidden&&!stop.signal.aborted){
       const i=following88.file,bytes=PARTS.sizes[i];
       if(bytes<=20*1048576){
         next88=file(PARTS.files[i],bytes).then(blob=>({blob}),error=>({error}));
         F.stats.overlap88++;F.stats.buffer88=Math.max(F.stats.buffer88,bytes)
       }
     }
     const pt=performance.now();await pictures64(batch);
     F.stats.pictures=(F.stats.pictures||0)+Math.round(performance.now()-pt);
   }
   F.stats.files=Math.round(performance.now()-t);
   world=await records64(w);
   F.stats.records73=Math.round(performance.now()-t)-F.stats.files;
   F.on=true;return true
  }catch(e){stop.abort();F.why=F.why||String(e&&e.message||e);console.warn('HF09: building the world here \u00b7 '+F.why);world=answers=null;meshes=[];pics=[];return false}
 };
 // Keep the original synchronous entry point for the castle.
 F.ready=async()=>{
  if(!F.on||F.stats.meshRead73)return;
  try{
   const t=performance.now();
   // Read the smaller, deferred castle first. Release the input before
   // allocating the main vertex buffers. All original mesh blocks are checked.
   meshes[1]=await mesh64(stream73(PARTS.mesh[1]),[],true);
   await DF43.pause();
   const first86={};meshes[0]={h:await head64(stream73(PARTS.mesh[0],first86)),direct:true,first86};
   F.stats.meshRead73=true;
   F.stats.read64=Math.round(performance.now()-t)
  }catch(e){return F.again('mesh \u00b7 '+(e&&e.message||e))}
 };
 // The restored world cannot be half used: start again and build.
 F.again=reason=>{console.warn('HF09: starting again, building the world \u00b7 '+reason);try{sessionStorage.setItem(OFF,'1')}catch(_){}location.reload();return new Promise(()=>{})};
 // --- pictures --------------------------------------------------------------------------------------------------------------------------------
 // They wait packed. The browser unpacks one when it is drawn for the first time.
 function open(p){return new Promise((ok,no)=>{const m=new Image();m.decoding='sync';m.onload=()=>{p.im=m;URL.revokeObjectURL(m.src);if(enabled78)p.blob=null;m.onload=m.onerror=null;ok()};m.onerror=()=>{URL.revokeObjectURL(m.src);m.onload=m.onerror=null;no(Error('picture'))};m.src=URL.createObjectURL(p.blob);p.blob=null})}
 const shown=new Map();
 const half=(()=>{let q='auto';try{q=JSON.parse(localStorage.getItem('darkfall-hud-prefs-v1')||'{}').graphics||'auto'}catch(_){}return q==='performance'||q==='auto'&&navigator.maxTouchPoints>0&&(navigator.deviceMemory||8)<=4})();
 function canvasOf(i,keep){let c=shown.get(i);if(c)return c;const p=pics[i];c=document.createElement('canvas');const k=half&&p.inn&&p.w>=384?2:1;c.width=p.w/k;c.height=p.h/k;
  const g=c.getContext('2d',{willReadFrequently:true});if(k>1){g.imageSmoothingQuality='high';g.drawImage(p.im,0,0,c.width,c.height)}else g.drawImage(p.im,0,0);if(keep)shown.set(i,c);p.im=null;return c}
 // --- the tape ------------------------------------------------------------------------------------------------------------------------------
 const TY=[Uint8Array,Int8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array];
 // [u32 length of the tables, tables as JSON, tape, doubles in eight byte rows, buffers]
 function reader({tb,T,D,BUF}){
  const S=tb.S;
  let p=0,dn=0,sn=0,n=0;const N=new Array(tb.nodes);
  const get=()=>{let b=T[p++];if(b<128)return b;let v=b&127,m=128;do{b=T[p++];v+=(b&127)*m;m*=128}while(b>127);return v};
  // where the things that exist already are
  const doors=F.doors,way=(d,k)=>(d.c[k]||d.v[k][0])();
  const K=tb.W.map(w=>{const r=w[0];let o;const c=r.indexOf('::');
   o=c>0?way(doors[r.slice(0,c)],r.slice(c+2)):r.startsWith('window.')?window[r.slice(7)]:(0,eval)(r);
   for(let i=1;i<w.length;i++){const k=w[i];o=typeof k==='object'?('m'in k?o.get(k.m):'mk'in k?[...o.keys()][k.mk]:'mv'in k?[...o.values()][k.mv]:[...o][k.s]):o[k]}
   if(o===undefined||o===null)throw Error('missing: '+w.join('.'));return o});
  const ACC={};
  function val(){let b=T[p++],v=b;if(b>127){v=b&127;let m=128;do{b=T[p++];v+=(b&127)*m;m*=128}while(b>127)}
   const x=(v-(v&7))/8;
   switch(v&7){
    case 0:return N[n-x];
    case 1:return x&1?-(x+1)/2:x/2;
    case 2:return (x&1?-(x+1)/2:x/2)/1e4;
    case 3:return D[x];
    case 4:return S[x];
    case 6:return K[x];
    case 5:switch(x){case 0:return undefined;case 1:return null;case 2:return true;case 3:return false;case 4:return NaN;case 5:return -0;case 6:return Infinity;case 7:return -Infinity;case 8:return D[dn++];case 10:return S[sn++];case 11:return ACC}}
   throw Error('tape '+v)}
  // one small maker for each form of thing: the browser lays such things out compactly
  const forms=tb.SH.map(([count,fl,...ks])=>{
   if(count>7&&!fl&&ks.length<60&&!ks.includes('__proto__'))return new Function('v','return ()=>({'+ks.map(k=>JSON.stringify(k)+':v()').join(',')+'})')(val);
   return ()=>{const o=fl&1?Object.create(null):{};for(const k of ks)o[k]=val();return o}});
  function node(){const h=get(),x=(h-(h&7))/8;
   switch(h&7){
    case 0:return forms[x]();
    case 1:switch(x){case 0:return [];case 1:return [val()];case 2:return [val(),val()];case 3:return [val(),val(),val()];case 4:return [val(),val(),val(),val()]}
     {const a=new Array(x);for(let i=0;i<x;i++)a[i]=val();return a}
    case 2:{const a=[];a.length=x;let m=get();while(m--){const k=val();a[k]=val()}return a}
    case 3:{const name=val(),a=[];for(let i=0;i<x;i++)a.push(val());return F.mk(name,a)}
    case 4:{const m=new Map();for(let i=0;i<x;i++){const k=val();m.set(k,val())}return m}
    case 5:{const s=new Set();for(let i=0;i<x;i++)s.add(val());return s}
    case 6:if(x===0)return ()=>{throw Error('HF09: only the builder could do this')};
     if(x===1){const y=get(),b=get(),o=get(),l=get();return new TY[y](BUF[b],o,l)}
     if(x===2){const s=val();return new RegExp(s,val())}
     if(x===3)return canvasOf(get(),true)}
   throw Error('thing '+h)}
  async function things(){
   const m=tb.nodes;let since=performance.now();
   for(n=0;n<m;n++){
    N[n]=node();
    if((n&16383)===16383&&performance.now()-since>12){await DF43.pause();since=performance.now()}
   }
   for(let c=get();c--;){const o=N[get()],k=get();if(k===5){const s=val();o[s]=N[get()]}else o[(k-1)/8]=N[get()]}
   for(let c=get();c--;)Object.freeze(N[get()])}
  function changes(){
   for(let c=get();c--;){const o=K[get()],k=get();let m=get();
    if(k===0||k===1){const ks=[],vs=[];for(let i=0;i<m;i++){ks.push(val());vs.push(val())}
     if(Object.isFrozen(o))continue;      // (made whole by its own script)
     const own=Object.keys(o);let same=own.length<=m;for(let i=0;same&&i<own.length;i++)same=own[i]===ks[i];
     if(!same&&k===1){const acc={};for(const q of own){const d=Object.getOwnPropertyDescriptor(o,q);if(vs[ks.indexOf(q)]===ACC)acc[q]=d;delete o[q]}for(let i=0;i<m;i++)if(vs[i]!==ACC)o[ks[i]]=vs[i];else if(acc[ks[i]])Object.defineProperty(o,ks[i],acc[ks[i]])}
     else for(let i=0;i<m;i++)if(vs[i]!==ACC)o[ks[i]]=vs[i]}
    else if(k===2){o.length=0;for(let i=0;i<m;i++)o.push(val())}
    else if(k===3){o.length=0;o.length=m;for(const q of Object.keys(o))delete o[q];for(let i=get();i--;){const q=val();o[q]=val()}}
    else if(k===4){o.clear();for(let i=0;i<m;i++){const q=val();o.set(q,val())}}
    else if(k===5){o.clear();for(let i=0;i<m;i++)o.add(val())}
    else if(k===6){const a=get(),l=get();o.set(new o.constructor(BUF[m],a,l))}
    else throw Error('change '+k)}}
  return {tb,val,things,changes,release73(){
    // No more indexed references are read once roots and faces are bound.
    // Clear the temporary reference array but not any of the referenced values.
    N.length=0;
    for(const x of [T,D])try{x.buffer.transferToFixedLength?.(0)}catch(_){}
    T=D=BUF=null
  },none(){if(get())throw Error('answers')},get at(){return p},N:()=>N}}
 // --- painted surfaces ---------------------------------------------------------------------------------------------------------------------
 // Keep metadata on the actual getter. Substitutions and overrides
 // can never inherit stale dimensions. Shared pictures keep their owner.
 const slots78=new WeakMap();
 // IN86. Full alpha checked offline, keyed by verified bank hash, then by slot.
 const opaque86={"assets/bank/29f83a00d7c55398d177.bin":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,48,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,105,106,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,139,141,142,143,144,145,146,147,148,149,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,186,187,190,199,200,137,188,189,191,192,193,194,195,196,197,198,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,451,582,584,643],"assets/bank/41fdb4257747bee03d0e.bin":[218,219,226,227,228,229,230,231,244,245,246,247,248,249,250,251,252,253,254,257,258,259,261,262,263,264,265,266,267,268,269,270,271],"assets/bank/4a61e842549a1145a431.bin":[272,275,276,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312],"assets/bank/0de363b2aa40bfc5b1c4.bin":[329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,351,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,393,394,397,399,400,401,402,403,404,405,406,407,408,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,448,449,452,453,454,455,456,461,462,463,495,496,497,498,398],"assets/bank/9ebed059616e49eb871d.bin":[514,515,516,517,518,519,520,539,540,541,542,543,544,545,546,547,548,549,550,556,564,566,568,569,571,572,573,574,575,576,577,578,583,585,586,587,588,590,592,594,595,596,597,600,601,602,603,604,605,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,589,591],"assets/bank/b4b1060fa54f08ef04bb.bin":[625,628,629,630,631,632,633,634,637,638,640,642,644,645,647,660,662,663,664,666,667,668,669,670,671,672,673,674,675,676,677],"assets/bank/84dfe9fff41f486273a2.bin":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,48,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,105,106,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,139,141,142,143,144,145,146,147,148,149,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,186,187,190,199,200,137,188,189,191,192,193,194,195,196,197,198,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,451,582,584,643],"assets/bank/c30b90a4e367b56c8722.bin":[218,219,226,227,228,229,230,231,244,245,246,247,248,249,250,251,252,253,254,257,258,259,261,262,263,264,265,266,267,268,269,270,271],"assets/bank/b50ec2bef6ff61603a82.bin":[272,275,276,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312],"assets/bank/9bdef8b1fe8eef839d59.bin":[329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,351,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,393,394,397,399,400,401,402,403,404,405,406,407,408,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,448,449,452,453,454,455,456,461,462,463,495,496,497,498,398],"assets/bank/51d950ccd95f7ecc6a96.bin":[514,515,516,517,518,519,520,539,540,541,542,543,544,545,546,547,548,549,550,556,564,566,568,569,571,572,573,574,575,576,577,578,583,585,586,587,588,590,592,594,595,596,597,600,601,602,603,604,605,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,589,591],"assets/bank/9709157a1c590c91f264.bin":[625,628,629,630,631,632,633,634,637,638,640,642,644,645,647,660,662,663,664,666,667,668,669,670,671,672,673,674,675,676,677]};
 F.size78=get=>slots78.get(get);
 F.backing86=get=>{
   const s=slots78.get(get);if(!F.on||!s||s.share)return;
   const p=pics[s.i],im=p?.im;
   if(!p?.solid86||!im?.complete||im.naturalWidth!==s.width||im.naturalHeight!==s.height)return;
   F.stats.shared86=(F.stats.shared86||0)+1;
   F.stats.avoided86=(F.stats.avoided86||0)+s.width*s.height*4;
   return im
 };
 F.retire78=get=>{
   const s=slots78.get(get);if(!s)return;
   slots78.delete(get);
   if(s.share||shown.has(s.i))return;
   const p=pics[s.i];
   if(p.im){p.im=null;F.stats.retired78=(F.stats.retired78||0)+1}
 };
 function surfaces(list,maps){
  const old=Object.getOwnPropertyDescriptors(worldTexture),own=Object.keys(old);let same=true;for(let i=0;same&&i<own.length;i++)same=list[i]?.[0]===own[i];
  if(!same)for(const k of own)delete worldTexture[k];
  const uses=new Map();for(const q of list)if(q[1]==='c'){uses.set(q[2],(uses.get(q[2])||0)+1);if(q[0].startsWith('rwV'))pics[q[2]].inn=true}
  const put=(key,value)=>Object.defineProperty(worldTexture,key,{value,configurable:true,enumerable:true,writable:true});
  const limits=maps.map(()=>new Map());
  for(const [key,how,...a] of list){
   if(how==='k'){if(!same)Object.defineProperty(worldTexture,key,old[key]);continue}
   if(how==='n'){put(key,undefined);continue}
   if(how==='c'){const [i,en]=a,share=uses.get(i)>1||F.keep.has(i);
    Object.defineProperty(worldTexture,key,{configurable:true,enumerable:!!en,get(){const c=canvasOf(i,share);Object.defineProperty(worldTexture,key,{value:c,configurable:true,enumerable:!!en,writable:true});F.stats.drawn=(F.stats.drawn||0)+1;return c},set(v){put(key,v)}});if(enabled78){
     const p=pics[i],k=half&&p.inn&&p.w>=384?2:1;
     slots78.set(Object.getOwnPropertyDescriptor(worldTexture,key).get,
       {i,share,width:Math.floor(p.w/k),height:Math.floor(p.h/k)})
    }
    F.note?.(key,['c',i,en]);continue}
   if(how==='s'){const [side,color,src]=a;substitute98(key,side,color,src?{i:src.c,get c(){return canvasOf(src.c,true)}}:src);continue}
   if(how==='r'){const [src,x,y,w,h,side,m,limit]=a;crop98(key,{i:src.c,get c(){return canvasOf(src.c,true)}},x,y,w,h,side,limits[m.m],limit);continue}
   if(how==='a'){const [name,src]=a;alias98(key,name,src?{i:src.c,get c(){return canvasOf(src.c,true)}}:src);continue}
   if(how==='A'){Object.defineProperty(worldTexture,key,{configurable:true,enumerable:true,get:()=>worldTexture[a[0]]||(a[1]?worldTexture[a[1]]:undefined)});F.note?.(key,['A',...a]);continue}
   throw Error('surface '+how)}}
 // --- everything back in its place -----------------------------------------------------------------------------------------------------------
 F.keep=new Set();
 F.restore=async()=>{
  const t=performance.now();
  try{
   const R=reader(world),tb=R.tb;world=null;F.stats.tables=Math.round(performance.now()-t);
   for(const q of tb.tex)for(const x of q)if(x&&typeof x==='object'&&'c'in x)F.keep.add(x.c);
   await R.things();F.stats.things=Math.round(performance.now()-t);
   surfaces(tb.tex,tb.maps);
   R.changes();
   for(const r of tb.roots){const v=R.val(),c=r.indexOf('::');if(c>0)F.doors[r.slice(0,c)].v[r.slice(c+2)][1](v);else F.set[r](v)}
   const faces=R.val();DF_FACES.finished09(faces.total,faces.faces,faces.lights);
   R.release73();
   await DF43.pause();
   {const A=reader(await records64(answers));answers=null;await A.things();A.none();F.data=A.val();A.release73()}
   F.stats.restore=Math.round(performance.now()-t)
  }catch(e){return F.again('restore \u00b7 '+(e&&e.stack||e))}
  await DF43.pause()
 };
 // one line for the reports
 F.line=()=>F.on?'HF09 \u00b7 finished world \u00b7 files '+(F.stats.files/1000).toFixed(1)+' s \u00b7 placed in '+(F.stats.restore/1000).toFixed(1)+' s':'HF09 \u00b7 world built on this device'+(F.why?' \u00b7 '+F.why:'');
 F.doors={};F.set={};F.canvasOf=canvasOf;
 // --- the meshes, in the order and to the bit as packing makes them ---------------------------------------------------------------------------
 // IN64. Stream each meshopt block to its final position. Keep the castle's
 // packed blocks only until the first synchronous build. Context restoration
 // reads only the requested output array and still checks the whole stream.
 const make64=(h,want)=>[0,1,2].map(k=>want.includes(k)?
   (k===0?new Float32Array(h.nv*5):k===1?new Int8Array(h.nv*4):new Uint32Array(h.ni)):null);
 function put64(dst,block,src){
  const [k,c,z]=block,M=DF_THREE_ADDONS.MeshoptDecoder;
  if(k===2)M.decodeIndexSequence(dst,c,z,src);else M.decodeVertexBuffer(dst,c,z,src)
 }
 function materialize64(h,blocks){
  const a=make64(h,[0,1,2]),at=[0,0,0];
  for(let i=0;i<h.blocks.length;i++){
   const b=h.blocks[i],[k,c,z]=b;
   put64(new Uint8Array(a[k].buffer,at[k],c*z),b,blocks[i]);at[k]+=c*z;blocks[i]=null
  }
  return a
 }
 async function mesh64(s,want,later=false,sink=null){
  return read64(s,async(h,take,bytes,left)=>{
   const expected=[h.nv*20,h.nv*4,h.ni*4],written=[0,0,0],offset=[0,0,0];
   let max=0,sum=0;
   if(![h.nv,h.ni].every(n=>Number.isSafeInteger(n)&&n>=0)||!Array.isArray(h.blocks))throw Error('mesh header');
   for(const [k,c,z,n] of h.blocks){
    if(![0,1,2].includes(k)||z!==(k===0?20:4)||!Number.isSafeInteger(c)||c<=0||
       !Number.isSafeInteger(n)||n<=0||n>left||c>(k===2?196608:131072))throw Error('mesh layout');
    written[k]+=c*z;sum+=n;max=Math.max(max,n)
   }
   if(sum!==left||expected.some((n,i)=>n!==written[i]))throw Error('mesh totals');
   if(later){
    const blocks=[];
    for(const b of h.blocks)blocks.push(await bytes(b[3]));
    return {h,blocks}
   }
   const scratch=new Uint8Array(max);
   if(sink){      // straight to the graphics chip, one block at a time
    const out=new Uint8Array(h.blocks.reduce((m,b)=>Math.max(m,b[1]*b[2]),0));let sent=0;
    for(const b of h.blocks){
     const [k,c,z,n]=b,src=await take(scratch.subarray(0,n)),size=c*z,part=out.subarray(0,size);
     put64(part,b,src);sink.put(k,offset[k],part);offset[k]+=size;
     if((sent+=size)>=16777216){sent=0;await sink.rest()}
    }
    F.stats.scratch64=Math.max(F.stats.scratch64||0,max+out.length);
    return {h}
   }
   const a=make64(h,want);
   for(const b of h.blocks){
    const [k,c,z,n]=b,src=await take(scratch.subarray(0,n));
    if(a[k]){put64(new Uint8Array(a[k].buffer,offset[k],c*z),b,src);offset[k]+=c*z}
   }
   F.stats.scratch64=Math.max(F.stats.scratch64||0,max);
   return {a}
  })
 }
 // --- IN73. The outdoor mesh goes from its files to the graphics chip in small pieces ----------------------------------------------------------
 // It used to wait in the page, 234 MB, from the start of the renderer to the first picture, and once more after lost graphics. Now the buffers
 // are made at their full size at once and filled while the loading screen waits. Nothing is left out: every block is read, checked and sent.
 async function head64(s){
  const r=s.stream.pipeThrough(new DecompressionStream('gzip')).getReader();let b=new Uint8Array(0),need=4;
  try{
   while(b.length<need){
    const q=await r.read();if(q.done)throw Error('incomplete world file');
    const c=new Uint8Array(b.length+q.value.length);c.set(b);c.set(q.value,b.length);b=c;
    if(need===4&&b.length>=4){const n=new DataView(b.buffer).getUint32(0,true);if(n>4e6)throw Error('mesh header');need=4+n}
   }
   return JSON.parse(new TextDecoder().decode(b.subarray(4,need)))
  }finally{r.cancel().catch(()=>{})}
 }
 const stand=(C,n)=>Object.defineProperties(new C(0),{length:{value:n},byteLength:{value:n*C.BYTES_PER_ELEMENT}});
 const D73={gl:null,h:null,own:null,turn:0,full:false};F.direct73=D73;
 // (WebGL keeps index buffers apart from all others: what it is bound to first decides)
 const first73=(gl,b)=>{const v=gl.getParameter(gl.VERTEX_ARRAY_BINDING);gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);gl.bindVertexArray(v)};
 function room73(){
  const gl=D73.gl,h=D73.h;D73.turn++;D73.full=false;
  D73.own=[h.nv*20,h.nv*4,h.ni*4].map((size,k)=>{const b=gl.createBuffer();if(!b)throw Error('outdoor buffer allocation failed');if(k===2)first73(gl,b);gl.bindBuffer(gl.COPY_WRITE_BUFFER,b);gl.bufferData(gl.COPY_WRITE_BUFFER,size,gl.STATIC_DRAW);return b});
  gl.bindBuffer(gl.COPY_WRITE_BUFFER,null)
 }
 // three.js takes a finished buffer as it is
 function adopt73(){
  const g=DF_NEXT.world.get(0)?.geometry,gl=D73.gl;if(!g)throw Error('no outdoor world');
  [[g.attributes.position.data,gl.FLOAT,4],[g.attributes.dfNormal.data,gl.BYTE,1],[g.index,gl.UNSIGNED_INT,4]].forEach(([a,type,size],i)=>{
   a.isGLBufferAttribute=true;a.buffer=D73.own[i];a.type=type;a.elementSize=size;a.version++;a.array=null})
 }
 // Pace the driver's staging queue without waiting on the main thread.
 async function pace86(gl,gone){
  const f=gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  try{
   gl.flush();
   for(let n=0;n<8;n++){
    await new Promise(y=>setTimeout(y,n?4:0));
    if(!f||gone()||gl.clientWaitSync(f,0,0)!==gl.TIMEOUT_EXPIRED)break;
    F.stats.waits86=(F.stats.waits86||0)+1
   }
  }finally{if(f&&!gone())gl.deleteSync(f)}
 }
 async function fill73(first86){
  const gl=D73.gl,turn=D73.turn,t=performance.now(),gone=()=>turn!==D73.turn||gl.isContextLost();
  const q=await mesh64(stream73(PARTS.mesh[0],first86),[],false,{
   put(k,at,part){if(gone())throw Error('graphics lost');gl.bindBuffer(gl.COPY_WRITE_BUFFER,D73.own[k]);gl.bufferSubData(gl.COPY_WRITE_BUFFER,at,part);gl.bindBuffer(gl.COPY_WRITE_BUFFER,null)},
   async rest(){await pace86(gl,gone);if(gone())throw Error('graphics lost')}});
  if(q.h.nv!==D73.h.nv||q.h.ni!==D73.h.ni)throw Error('mesh sizes');
  if(gone())throw Error('graphics lost');
  D73.full=true;F.stats.direct73=Math.round(performance.now()-t)
 }
 function start73(h,first86){
  D73.gl=DF_NEXT.renderer.getContext();D73.h=h;room73();
  const A=DF_NEXT.assets,models=A.models09;let ok;const filled=new Promise(r=>ok=r);
  A.models09=Promise.all([models,filled]).then(r=>r[0]);      // (the loading screen waits for this one)
  queueMicrotask(async()=>{
   if(!DF_NEXT.active)return ok();      // the painted renderer did not start: that way out has its own steps
   try{
    adopt73();
    // Lost graphics: the recovery asks for this entry like for any other buffer and gets the whole mesh sent again
    let named=false;const entry={again09:async()=>{room73();adopt73();await fill73();return new ArrayBuffer(16)}};
    const first=new Uint8Array(16);Object.defineProperty(entry,'array',{get:()=>named?null:first,set(){}});
    DF_RECOVERY.uploaded.call(entry);named=true;
    await fill73(first86)
   }catch(e){if(!D73.gl.isContextLost()&&!/graphics lost/.test(String(e))&&DF_NEXT.active)return F.again('mesh \u00b7 '+(e&&e.message||e));console.warn('IN73: the mesh waits for the graphics to return')}
   ok()
  });
  return [stand(Float32Array,h.nv*5),stand(Int8Array,h.nv*4),stand(Uint32Array,h.ni)]
 }
 F.again09=(scene,kind)=>async()=>{
  const q=await mesh64(stream73(PARTS.mesh[scene]),[kind]);
  return q.a[kind].buffer
 };
 F.mesh=scene=>{
  const t=performance.now(),N=DF_NEXT,q=F.data.mesh[scene],entry=meshes[scene];
  if(!entry||!entry.a&&!entry.blocks&&!entry.direct)throw Error('HF09: no mesh for '+scene);
  meshes[scene]=null;
  const [f32,i8,ix]=entry.direct?start73(entry.h,entry.first86):entry.a||materialize64(entry.h,entry.blocks);
  // what packing does on the way
  for(const c of WORLD_SCENES[scene])c.nextRanges=null;
  const alias=scene===0?F.data.alias:[],name=([k,s])=>{worldTexture[k]=worldTexture[s]};
  if(scene===0){N.roadsideReport=F.data.trees;alias.filter(a=>a[0]==='royalFieldBark').forEach(name)}
  if(N.water&&N.water.enabled)N.water.build(scene);
  if(scene===0&&N.cs01)N.cs01.face({mat:'royalStone',v:[[2300,0,50],[2300,1,50],[2301,0,50]],n:[0,0,1]});      // (the first castle wall it is asked about makes its three surfaces)
  alias.filter(a=>a[0]!=='royalFieldBark').forEach(name);
  for(const id of F.data.fires[scene])N.fire.take(scene,DF_FACES.at(id));
  const chunks=[...WORLD_CHUNKS.values()],mats=new Map();let o=0,r=0;
  for(const g of q.groups){const start=o,n=g.n;g.ranges=[];
   for(let i=0;i<n;i++,r++){const chunk=chunks[q.chunk[r]],range={chunk,first:q.first[r],count:q.num[r],group:g,offset:q.offset[r]};g.ranges.push(range);(chunk.nextRanges??=[]).push(range);o=range.first+range.count}
   g.stamp=0;g.n=0;g.list=new Array(n);
   let m=mats.get(g.mat);if(!m){m={name:g.mat,index:mats.size,first:start,count:0,ranges:0,groups:[],land:g.land,rock:g.rock,material:null,mesh:null,caster:null,info:null};mats.set(g.mat,m)}
   m.count+=o-start;m.ranges+=n;m.groups.push(g);g.m=m}
  if(o!==q.count)throw Error('HF09: mesh of '+scene);
  // The ranges and material groups now own everything the renderer uses.
  // No restore path uses these four source tables after the single build.
  F.stats.rangeBytes64=(F.stats.rangeBytes64||0)+[q.first,q.num,q.chunk,q.offset].reduce((n,x)=>n+(x.byteLength||0),0);
  q.first=q.num=q.chunk=q.offset=null;
  F.stats['mesh'+scene]=Math.round(performance.now()-t);
  return {scene,groups:q.groups,mats,count:q.count,rangeCount:q.rangeCount,boxes:q.boxes,f32,i8,indices45:ix,smoothed:q.smoothed,workspace104:q.workspace104,mp45:q.mp45,packMs:F.stats['mesh'+scene]}
 };
 F.towns=()=>{const q=F.data.towns;return q&&{n:q.n,at:new Map(q.at.map(([k,e])=>[WORLD_CHUNKS.get(k),e])),last:null,e:null,pos:q.pos,look:q.look,top:q.top,root:q.root,done:true}};
 return F
})();

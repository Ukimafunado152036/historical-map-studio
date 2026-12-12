import {effectiveTags} from './feature-catalog.mjs';
import {KINDS} from './history-model.mjs';
import {junctions,roundedFeature} from './corner-geometry.mjs';
import {roadWidth,waterWidth,ROAD_KINDS,WATER_KINDS,namesFromZoom,cartoCameraLayer} from './osm-carto-rules.mjs';
import {TRANSIT_STATION_KINDS,resolveTransitColor,readableTextColor,stationIconId,stationLabelId} from './transit-sprites.mjs';
// Cartographic rules adapted from openstreetmap-carto (CC0), including zoom tables.
// Rail, subway, and station rendering adopts Google Maps-inspired transit hierarchy & styling.
export const OSM_REFERENCE='https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const NATURAL_SOURCE='https://tiles.openfreemap.org/planet';
const font=['Noto Sans Regular'];
const match=(key,fallback)=>['match',['get','kind'],...Object.entries(KINDS).flatMap(([k,v])=>[k,v[key]??fallback]),fallback];
const width=extra=>['interpolate',['linear'],['zoom'],8,['*',['get','weight'],.08],12,['+',['*',['get','weight'],.24],extra],17,['+',['get','weight'],extra],20,['+',['*',['get','weight'],2.2],extra]];
const scaleExpr=['coalesce',['get','widthScale'],1];
const railW=(ratio=1,extra=0)=>['interpolate',['linear'],['zoom'],7,['+',['*',scaleExpr,.55*ratio],extra],10,['+',['*',scaleExpr,1.35*ratio],extra],12,['+',['*',scaleExpr,2.1*ratio],extra],14,['+',['*',scaleExpr,2.9*ratio],extra],16,['+',['*',scaleExpr,3.6*ratio],extra],18,['+',['*',scaleExpr,4.6*ratio],extra],20,['+',['*',scaleExpr,6.0*ratio],extra]];
const subwayW=(ratio=1,extra=0)=>['interpolate',['linear'],['zoom'],7,['+',['*',scaleExpr,.7*ratio],extra],10,['+',['*',scaleExpr,1.5*ratio],extra],12,['+',['*',scaleExpr,2.2*ratio],extra],14,['+',['*',scaleExpr,2.9*ratio],extra],16,['+',['*',scaleExpr,3.6*ratio],extra],18,['+',['*',scaleExpr,4.6*ratio],extra],20,['+',['*',scaleExpr,5.8*ratio],extra]];

export function historyStyle(){
 const line=['==',['geometry-type'],'LineString'],poly=['==',['geometry-type'],'Polygon'],point=['==',['geometry-type'],'Point'];
 const road=['in',['get','kind'],['literal',ROAD_KINDS]],water=['in',['get','kind'],['literal',WATER_KINDS]],landuse=['in',['get','kind'],['literal',['housing','industrial','farmland','commercial','retail','cemetery','orchard','meadow','grass','brownfield','construction','quarry','military','education','religious_area']]],building=['==',['get','kind'],'building'];
 const waterAreas=['in',['get','kind'],['literal',['water','lake','pond','reservoir','river_area']]],paths=['in',['get','kind'],['literal',['footway','path','track','cycleway','steps']]];
 const heavyRail=['==',['get','kind'],'rail'],subwayLine=['==',['get','kind'],'subway'],lightRailLine=['==',['get','kind'],'light_rail'],tramLine=['==',['get','kind'],'tram'];
 const rails=['in',['get','kind'],['literal',['rail','tram','subway','light_rail']]];
 const transitStation=['in',['get','kind'],['literal',TRANSIT_STATION_KINDS]];
 const nonRailStation=['in',['get','kind'],['literal',['subway_station','light_rail_station','tram_stop']]];
 const genericLines=['all',line,['!',road],['!',water],['!',paths],['!',rails]];
 const colors=part=>['step',['zoom'],['match',['get','kind'],...(part==='fill'?['motorway','#e66e89','trunk','#f6967a','primary','#f4c37d','secondary','#e7ed9d']:['motorway','#c24e6b','trunk','#d1684a','primary','#c78d2b','secondary','#a4b329']),part==='fill'?'#ffffff':'#b9b9b9'],12,match(part==='fill'?'fill':'stroke',part==='fill'?'#ffffff':'#b9b9b9')];
 const layers=[
  {id:'history-ground',type:'background',paint:{'background-color':'#f2efe9'}},
  {id:'natural-cover',type:'fill',source:'nature','source-layer':'landcover',filter:['in',['get','class'],['literal',['wood','grass','scrub','sand','ice']]],paint:{'fill-color':['match',['get','class'],'wood','#add19e','grass','#cdebb0','scrub','#c8d7ab','sand','#f5e9c6','ice','#ddecec','#f2efe9']}},
  {id:'natural-water',type:'fill',source:'nature','source-layer':'water',paint:{'fill-color':'#aad3df'}},
  {id:'natural-waterways',type:'line',source:'nature','source-layer':'waterway',minzoom:8,layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#aad3df','line-width':waterWidth('class')}},
  {id:'reference-osm',type:'raster',source:'reference',layout:{visibility:'none'},paint:{'raster-opacity':.8,'raster-fade-duration':0}},
  {id:'reference-satellite',type:'raster',source:'satellite',layout:{visibility:'none'},paint:{'raster-opacity':.8,'raster-fade-duration':0}},
  {id:'history-areas',type:'fill',source:'history',filter:['all',poly,['!',building],['!',landuse],['!',waterAreas]],layout:{'fill-sort-key':['get','order']},paint:{'fill-color':match('fill','#f2efe9'),'fill-opacity':1}},
  {id:'history-landuse',type:'fill',source:'history',minzoom:8,filter:['all',poly,landuse],paint:{'fill-color':match('fill','#e0dfdf')}},
  {id:'history-landuse-outlines',type:'line',source:'history',minzoom:16,filter:['all',poly,landuse],paint:{'line-color':match('stroke','#b9b9b9'),'line-width':.5}},
  {id:'history-waterareas',type:'fill',source:'history',filter:['all',poly,waterAreas],paint:{'fill-color':'#aad3df'}},
  {id:'history-buildings',type:'fill',source:'history',minzoom:14,filter:['all',poly,building],paint:{'fill-color':['step',['zoom'],'#d1c6bd',15,'#d9d0c9']}},
  {id:'history-area-outlines',type:'line',source:'history',minzoom:15,filter:['all',poly,building],paint:{'line-color':'#b9a99c','line-width':.75}},
  {id:'history-waterlines',type:'line',source:'history',minzoom:8,filter:['all',line,water],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#aad3df','line-width':waterWidth()}},
  {id:'history-line-casings',type:'line',source:'history',minzoom:6,filter:['all',line,road],layout:{'line-cap':'round','line-join':'round','line-sort-key':['get','order']},paint:{'line-color':colors('stroke'),'line-width':roadWidth('full'),'line-opacity':['case',['get','tunnel'],.55,1]}},
  {id:'history-lines',type:'line',source:'history',minzoom:6,filter:['all',line,road],layout:{'line-cap':'round','line-join':'round','line-sort-key':['get','order']},paint:{'line-color':colors('fill'),'line-width':roadWidth('fill'),'line-opacity':['case',['get','tunnel'],.55,1]}},
  {id:'history-footway-background',type:'line',source:'history',minzoom:14,filter:['all',line,paths],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#ffffff','line-width':['step',['zoom'],2.7,15,3,16,3.3,19,3.6]}},
  {id:'history-footway',type:'line',source:'history',minzoom:14,filter:['all',line,paths],layout:{'line-cap':'butt','line-join':'round'},paint:{'line-color':match('fill','#fa8072'),'line-width':['step',['zoom'],.7,15,1,16,1.3,19,1.6],'line-dasharray':[1,3]}},
  {id:'history-bridge-casing',type:'line',source:'history',minzoom:13,filter:['all',line,road,['==',['get','bridge'],true]],layout:{'line-cap':'butt','line-join':'round'},paint:{'line-color':'#000000','line-width':roadWidth('full')}},
  {id:'history-bridge-fill',type:'line',source:'history',minzoom:13,filter:['all',line,road,['==',['get','bridge'],true]],layout:{'line-cap':'butt','line-join':'round'},paint:{'line-color':match('fill','#ffffff'),'line-width':roadWidth('bridge-fill')}},

  // === Colored Subway / Metro Lines (Google Maps Transit style: crisp white casing + vibrant colored ribbon) ===
  {id:'history-subway-tunnel-casing',type:'line',source:'history',minzoom:7,filter:['all',line,subwayLine,['==',['get','tunnel'],true]],layout:{'line-cap':'butt','line-join':'round','line-sort-key':['get','order']},paint:{'line-color':'#ffffff','line-width':subwayW(1,3.0),'line-dasharray':[2.2,1.2],'line-opacity':.90}},
  {id:'history-subway-tunnel-core',type:'line',source:'history',minzoom:7,filter:['all',line,subwayLine,['==',['get','tunnel'],true]],layout:{'line-cap':'round','line-join':'round','line-sort-key':['get','order']},paint:{'line-color':['get','transitColor'],'line-width':subwayW(1,0),'line-opacity':.82}},
  {id:'history-subway-bridge',type:'line',source:'history',minzoom:11,filter:['all',line,subwayLine,['==',['get','bridge'],true]],layout:{'line-cap':'butt','line-join':'round','line-sort-key':['get','order']},paint:{'line-color':'#374151','line-width':subwayW(1,4.6),'line-opacity':.9}},
  {id:'history-subway-casing',type:'line',source:'history',minzoom:7,filter:['all',line,subwayLine,['!=',['get','tunnel'],true]],layout:{'line-cap':'round','line-join':'round','line-sort-key':['get','order']},paint:{'line-color':'#ffffff','line-width':subwayW(1,3.0),'line-opacity':.98}},
  {id:'history-subway-core',type:'line',source:'history',minzoom:7,filter:['all',line,subwayLine,['!=',['get','tunnel'],true]],layout:{'line-cap':'round','line-join':'round','line-sort-key':['get','order']},paint:{'line-color':['get','transitColor'],'line-width':subwayW(1,0),'line-opacity':1}},

  // === Colored Light Rail Lines (vibrant teal/custom ribbon + sleek fine white center guide) ===
  {id:'history-light-rail-casing',type:'line',source:'history',minzoom:8,filter:['all',line,lightRailLine],layout:{'line-cap':'round','line-join':'round','line-sort-key':['get','order']},paint:{'line-color':'#ffffff','line-width':subwayW(.85,2.2),'line-opacity':['case',['get','tunnel'],.75,.95]}},
  {id:'history-light-rail-core',type:'line',source:'history',minzoom:8,filter:['all',line,lightRailLine],layout:{'line-cap':'round','line-join':'round','line-sort-key':['get','order']},paint:{'line-color':['get','transitColor'],'line-width':subwayW(.85,0),'line-opacity':['case',['get','tunnel'],.72,1]}},
  {id:'history-light-rail-stripe',type:'line',source:'history',minzoom:11,filter:['all',line,lightRailLine],layout:{'line-cap':'round','line-join':'round','line-sort-key':['get','order']},paint:{'line-color':'#ffffff','line-width':subwayW(.2,0),'line-opacity':['case',['get','tunnel'],.45,.7]}},

  // === Colored Tram Lines (warm orange/custom sleek rail + crisp fine crossticks at high zoom) ===
  {id:'history-tram-casing',type:'line',source:'history',minzoom:10,filter:['all',line,tramLine],layout:{'line-cap':'round','line-join':'round','line-sort-key':['get','order']},paint:{'line-color':'#ffffff','line-width':subwayW(.68,2.0),'line-opacity':.9}},
  {id:'history-tram-core',type:'line',source:'history',minzoom:10,filter:['all',line,tramLine],layout:{'line-cap':'round','line-join':'round','line-sort-key':['get','order']},paint:{'line-color':['get','transitColor'],'line-width':subwayW(.68,0),'line-opacity':['case',['get','tunnel'],.65,.95]}},
  {id:'history-tram-ticks',type:'line',source:'history',minzoom:13.5,filter:['all',line,tramLine],layout:{'line-cap':'butt','line-join':'round','line-sort-key':['get','order']},paint:{'line-color':'#ffffff','line-width':subwayW(.38,0),'line-dasharray':[1.2,2.2],'line-opacity':.75}},

  // === Heavy Railway Track (Google Maps / JR proportional alternating charcoal-white rail with outer steel rails) ===
  {id:'history-rail-bridge-casing',type:'line',source:'history',minzoom:11,filter:['all',line,heavyRail,['==',['get','bridge'],true]],layout:{'line-cap':'butt','line-join':'round','line-sort-key':['get','order']},paint:{'line-color':'#1f262e','line-width':railW(1,3.8),'line-opacity':.92}},
  {id:'history-rail-halo',type:'line',source:'history',minzoom:8,filter:['all',line,heavyRail],layout:{'line-cap':'round','line-join':'round','line-sort-key':['get','order']},paint:{'line-color':'#ffffff','line-width':railW(1,2.0),'line-opacity':['case',['get','tunnel'],.5,.88]}},
  {id:'history-rail',type:'line',source:'history',minzoom:7,filter:['all',line,heavyRail],layout:{'line-cap':'butt','line-join':'round','line-sort-key':['get','order']},paint:{'line-color':['get','transitColor'],'line-width':railW(1,0),'line-opacity':['case',['get','tunnel'],.48,1]}},
  {id:'history-rail-bed',type:'line',source:'history',minzoom:10,filter:['all',line,heavyRail],layout:{'line-cap':'butt','line-join':'round','line-sort-key':['get','order']},paint:{'line-color':'#ffffff','line-width':railW(.66,0),'line-opacity':['case',['get','tunnel'],.55,1]}},
  {id:'history-rail-sleepers',type:'line',source:'history',minzoom:10,filter:['all',line,heavyRail],layout:{'line-cap':'butt','line-join':'round','line-sort-key':['get','order']},paint:{'line-color':['get','transitColor'],'line-width':railW(.66,0),'line-dasharray':[2.8,2.8],'line-opacity':['case',['get','tunnel'],.48,1]}},

  {id:'history-other-lines',type:'line',source:'history',minzoom:12,filter:genericLines,layout:{'line-join':'round'},paint:{'line-color':match('fill','#777777'),'line-width':width(0),'line-dasharray':[4,2]}},
  {id:'history-line-names',type:'symbol',source:'history',minzoom:13,filter:['all',line,road],layout:{'symbol-placement':'line','text-field':namesFromZoom({motorway:13,trunk:13,primary:13,secondary:13,tertiary:14,residential:16,service:17,unclassified:16,road:17,living_street:16,pedestrian:16}),'text-font':font,'text-size':['step',['zoom'],8,14,9,15,['case',['in',['get','kind'],['literal',['motorway','trunk','primary','secondary']]],10,9],17,['case',['==',['get','kind'],'service'],9,11],19,['case',['==',['get','kind'],'service'],11,12]],'text-max-angle':30,'symbol-spacing':300},paint:{'text-color':'#000000','text-halo-color':match('fill','#ffffff'),'text-halo-width':.75}},
  {id:'history-transit-line-names',type:'symbol',source:'history',minzoom:11,filter:['all',line,rails,['!=',['get','name'],'']],layout:{'symbol-placement':'line','text-field':['get','name'],'text-font':font,'text-size':['interpolate',['linear'],['zoom'],11,10,14,11.5,17,13],'text-max-angle':30,'symbol-spacing':280},paint:{'text-color':['get','transitTextColor'],'text-halo-color':'#ffffff','text-halo-width':1.5}},
  {id:'history-water-names',type:'symbol',source:'history',minzoom:13,filter:['all',line,water],layout:{'symbol-placement':'line','text-field':namesFromZoom({river:13,canal:13,stream:15}),'text-font':font,'text-size':['step',['zoom'],10,14,['case',['==',['get','kind'],'stream'],10,12]],'text-max-angle':30,'symbol-spacing':200},paint:{'text-color':'#4d80b3','text-halo-color':'#ffffff','text-halo-width':.75}},
  {id:'history-area-names',type:'symbol',source:'history',minzoom:13,filter:['all',poly,['!',building]],layout:{'text-field':['get','name'],'text-font':font,'text-size':['step',['zoom'],10,15,12],'text-max-width':8,'text-padding':3},paint:{'text-color':['case',waterAreas,'#4d80b3',['in',['get','kind'],['literal',['forest','wood','park']]],'#228b22','#666666'],'text-halo-color':'#ffffff','text-halo-width':.75}},
  {id:'history-building-names',type:'symbol',source:'history',minzoom:17,filter:['all',poly,building],layout:{'text-field':['get','name'],'text-font':font,'text-size':10,'text-max-width':7,'text-padding':3},paint:{'text-color':'#555555','text-halo-color':'#ffffff','text-halo-width':.5}},
  {id:'history-points',type:'circle',source:'history',minzoom:13,filter:['all',point,['!',transitStation],['!',['in',['get','kind'],['literal',['place','city','town','village','hamlet','suburb','neighbourhood']]]]],paint:{'circle-color':match('fill','#666666'),'circle-radius':3,'circle-stroke-color':'#ffffff','circle-stroke-width':1}},
  {id:'history-point-names',type:'symbol',source:'history',minzoom:5,filter:['all',point,['!',transitStation]],layout:{'text-field':namesFromZoom(Object.fromEntries(Object.entries(KINDS).filter(([k,v])=>v.geometry==='Point'&&!TRANSIT_STATION_KINDS.includes(k)).map(([k])=>[k,({city:5,town:10,village:12,hamlet:13,suburb:13,neighbourhood:15,place:11,bus_stop:16}[k]||16)]))),'text-font':font,'text-size':['step',['zoom'],['case',['==',['get','kind'],'city'],18,['==',['get','kind'],'town'],15,10],13,['case',['==',['get','kind'],'city'],20,['==',['get','kind'],'town'],17,11],15,13,17,14],'text-anchor':['case',['in',['get','kind'],['literal',['place','city','town','village','hamlet','suburb','neighbourhood']]],'center','top'],'text-offset':['case',['in',['get','kind'],['literal',['place','city','town','village','hamlet','suburb','neighbourhood']]],['literal',[0,0]],['literal',[0,.6]]],'text-padding':3,'symbol-sort-key':['match',['get','kind'],'city',0,'town',1,'place',2,'village',3,5]},paint:{'text-color':match('fill','#333333'),'text-halo-color':'#ffffff','text-halo-width':1}},

  // === Subway / Light Rail / Tram Station Badges & Labels (distinct circular colored M badges + matching labels) ===
  {id:'history-transit-station-icon',type:'symbol',source:'history',minzoom:11,filter:['all',point,nonRailStation],layout:{'icon-image':['get','stationIcon'],'icon-size':['interpolate',['linear'],['zoom'],11,['*',['coalesce',['get','stationIconScale'],1],.74],14,['*',['coalesce',['get','stationIconScale'],1],.92],17,['*',['coalesce',['get','stationIconScale'],1],1.08]],'icon-allow-overlap':true,'icon-ignore-placement':true,'symbol-sort-key':1}},
  {id:'history-transit-station-label',type:'symbol',source:'history',minzoom:11.5,filter:['all',point,nonRailStation,['!=',['get','stationLabel'],'']],layout:{'icon-image':['get','stationLabel'],'icon-anchor':'top','icon-offset':['array','number',2,['coalesce',['get','stationLabelOffset'],['literal',[0,11]]]],'icon-size':['interpolate',['linear'],['zoom'],11.5,.78,14,.94,17,1.06],'icon-allow-overlap':false,'icon-padding':2,'symbol-sort-key':1}},

  // === Heavy Railway Station Badges (Option B: Hollow Transparent CR centered on track) & Brush Calligraphy Labels ===
  {id:'history-rail-station-icon',type:'symbol',source:'history',minzoom:9,filter:['all',point,['==',['get','kind'],'station']],layout:{'icon-image':['get','stationIcon'],'icon-size':['interpolate',['linear'],['zoom'],9,['*',['coalesce',['get','stationIconScale'],1],.76],12,['*',['coalesce',['get','stationIconScale'],1],.92],15,['*',['coalesce',['get','stationIconScale'],1],1.06],18,['*',['coalesce',['get','stationIconScale'],1],1.20]],'icon-allow-overlap':true,'icon-ignore-placement':true,'symbol-sort-key':0}},
  {id:'history-rail-station-label',type:'symbol',source:'history',minzoom:9.5,filter:['all',point,['==',['get','kind'],'station'],['!=',['get','stationLabel'],'']],layout:{'icon-image':['get','stationLabel'],'icon-anchor':'top','icon-offset':['array','number',2,['coalesce',['get','stationLabelOffset'],['literal',[0,8.5]]]],'icon-size':['interpolate',['linear'],['zoom'],9.5,.76,12,.90,15,1.02,18,1.14],'icon-allow-overlap':false,'icon-padding':1,'symbol-sort-key':0}},

  {id:'history-selected-line',type:'line',source:'selection',filter:['!=',['geometry-type'],'Point'],paint:{'line-color':'#1463ce','line-width':3,'line-dasharray':[2,2]}},
  {id:'history-selected-point',type:'circle',source:'selection',filter:point,paint:{'circle-color':'#1463ce','circle-radius':['case',transitStation,17,9],'circle-opacity':.22,'circle-stroke-color':'#1463ce','circle-stroke-width':['case',transitStation,2,0]}},
  {id:'history-draft-fill',type:'fill',source:'draft',filter:poly,paint:{'fill-color':'#1463ce','fill-opacity':.16}},
  {id:'history-draft-line',type:'line',source:'draft',filter:['!=',['geometry-type'],'Point'],paint:{'line-color':'#1463ce','line-width':2,'line-dasharray':[3,2]}},
  {id:'history-draft-points',type:'circle',source:'draft',filter:point,paint:{'circle-radius':4,'circle-color':'#ffffff','circle-stroke-color':'#1463ce','circle-stroke-width':2}}
 ];
 // The contemporary map can be seen even inside an already painted area.
 const reference=layers.filter(l=>l.id==='reference-osm'||l.id==='reference-satellite');for(const l of reference)layers.splice(layers.indexOf(l),1);layers.splice(layers.findIndex(l=>l.id==='history-selected-line'),0,...reference);
 // These layers above are written in upstream Carto zooms. Editing overlays
 // and the rail/transit/station layers already use MapLibre camera zooms.
 for(let i=0;i<layers.length;i++)if(layers[i].id==='natural-waterways'||(layers[i].id.startsWith('history-')&&!/^history-(rail|subway|light-rail|tram|transit|selected|draft)/.test(layers[i].id)))layers[i]=cartoCameraLayer(layers[i]);
 return {version:8,glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',sources:{
  nature:{type:'vector',url:NATURAL_SOURCE,attribution:'<a href="https://openfreemap.org/" target="_blank">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> · © <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap contributors</a>'},
  reference:{type:'raster',tiles:[OSM_REFERENCE],tileSize:256,maxzoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap contributors</a>'},
  satellite:{type:'raster',tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],tileSize:256,maxzoom:19,attribution:'Tiles © Esri, Maxar, Earthstar Geographics'},
  history:{type:'geojson',data:{type:'FeatureCollection',features:[]}},selection:{type:'geojson',data:{type:'FeatureCollection',features:[]}},draft:{type:'geojson',data:{type:'FeatureCollection',features:[]}}
 },layers};
}

export function displayFeatures(project,{handwritten=true,stationFontStyle,stationIconScale=1}={}){
 const fontKey=stationFontStyle??handwritten;
 const globalIconScale=Number.isFinite(+stationIconScale)?Math.max(.3,Math.min(3,+stationIconScale)):1;
 const fixed=junctions(project.features);
 return {
  type:'FeatureCollection',
  features:project.features.filter(f=>f.properties.visible!==false).map(f=>{
   const tags=effectiveTags(f);
   const k=f.properties.kind;
   const transitColor=resolveTransitColor(k,tags);
   const transitTextColor=readableTextColor(transitColor);
   const isStation=f.geometry.type==='Point'&&TRANSIT_STATION_KINDS.includes(k);
   const name=String(f.properties.name||'').trim();
   const stIconScale=isStation?Number(Math.max(.25,Math.min(4,(Number(f.properties.widthScale)||1)*globalIconScale)).toFixed(3)):1;
   const stLabelOffset=isStation?[0,Number(((k==='station'?8.5:11)*stIconScale).toFixed(1))]:[0,0];
   return {
    ...roundedFeature(f,fixed),
    properties:{
     ...f.properties,
     ...(tags.layer?{zLayer:Number(tags.layer)||0}:{zLayer:0}),
     fid:f.id,
     weight:(KINDS[k].width||1)*f.properties.widthScale,
     transitColor,
     transitTextColor,
     ...(isStation?{stationIcon:stationIconId(k,transitColor),stationLabel:name?stationLabelId(k,transitColor,name,fontKey):'',stationIconScale:stIconScale,stationLabelOffset:stLabelOffset}:{}),
     order:f.geometry.type==='Polygon'?(k==='land'?0:k==='building'?30:10):(Number(tags.layer)||0)*100+(f.properties.bridge?30:f.properties.tunnel?-10:0)
    }
   };
  })
 };
}

export function setReferenceLayers(map,{reference=false,referenceType='osm',opacity=.8}={}){
 for(const id of ['reference-osm','reference-satellite']){map.setLayoutProperty(id,'visibility',reference&&id==='reference-'+referenceType?'visible':'none');map.setPaintProperty(id,'raster-opacity',opacity);}
}

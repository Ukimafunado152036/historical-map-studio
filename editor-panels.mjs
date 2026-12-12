import {KINDS} from './history-model.mjs';
import {effectiveTags} from './feature-catalog.mjs';
import {getPreset,matchingPreset,presetFields,presetCount,searchPresets} from './osm-presets.mjs';
import {COLORABLE_TRANSIT_KINDS,TRANSIT_STATION_KINDS,TRANSIT_PALETTE,DEFAULT_TRANSIT_COLORS,resolveTransitColor,normalizeHexColor} from './transit-sprites.mjs';
export const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const e=escapeHTML;
export function featurePreset(f){return getPreset(f.properties.presetId)||matchingPreset(effectiveTags(f),f.geometry.type);}
export function featureLabel(f){return featurePreset(f)?.name||KINDS[f.properties.kind].name;}
export function presetResults(query,geometry){
 const items=searchPresets(query,geometry,60);
 return items.length?items.map(p=>'<button class="hm-preset-result" data-preset="'+e(p.id)+'"><strong>'+e(p.name)+'</strong><small>'+e(Object.entries(p.tags).map(([k,v])=>k+'='+v).join(' · '))+'</small></button>').join(''):'<p class="hm-help">没有找到匹配项。可用英文标签搜索，或选择其他要素后自行添加标签。</p>';
}
export function presetPickerHTML(geometry){
 return '<p class="hm-help">来自 iD 的 '+presetCount()+' 种点、线、面预设。按中文名称或 OSM 标签搜索。</p><label class="hm-field">搜索要素<input id="hm-preset-search" placeholder="如：寺庙、学校、沟渠、shop=…" autocomplete="off"></label><div id="hm-preset-results" data-geometry="'+e(geometry||'')+'">'+presetResults('',geometry)+'</div><p class="hm-help">来源：<a href="https://github.com/openstreetmap/id-tagging-schema" target="_blank" rel="noopener">iD Tagging Schema · ISC</a>。关系类型暂不在此列表。</p>';
}
const commonLabels={ref:'编号',surface:'路面',width:'实际宽度（米）',lanes:'车道数',oneway:'单行',bridge:'桥梁',tunnel:'隧道',layer:'上下层级',colour:'线路 / 标识颜色',operator:'运营机构',religion:'宗教',denomination:'教派',building:'建筑类型',water:'水面类型',intermittent:'季节性',access:'通行权限',usage:'用途',admin_level:'行政等级'};
export function transitColorControl(kind,rawColor,scope){
 if(!COLORABLE_TRANSIT_KINDS.includes(kind))return '';
 const isStation=TRANSIT_STATION_KINDS.includes(kind);
 const active=normalizeHexColor(rawColor)||DEFAULT_TRANSIT_COLORS[kind]||'#1a73e8';
 const heading=kind==='rail'?'铁路轨道颜色':isStation?'车站标识颜色':'线路颜色（地铁 / 轨交）';
 const hint=kind==='subway'?'为不同地铁线路上色（自动写入 OSM colour 标签），与黑白铁路清晰区分。':isStation?'可设为与所属线路一致的颜色；地铁站落在彩色地铁线上时也会自动继承线路色。':'支持常用色快速切换或自定义取色。';
 return `<section class="hm-color-box"><div class="hm-color-head"><strong>${heading}</strong><span class="hm-color-preview"><i style="background:${active}"></i><code>${active}</code></span></div><div class="hm-color-swatches">${TRANSIT_PALETTE.map(c=>`<button type="button" class="hm-swatch" data-transit-color="${c.hex}" data-color-scope="${scope}" title="${c.name} ${c.hex}" aria-label="${c.name}" aria-pressed="${active===c.hex}" style="--swatch:${c.hex}"></button>`).join('')}</div><div class="hm-color-custom"><label>自定义<input type="color" value="${active}" data-transit-color-input data-color-scope="${scope}" aria-label="自定义颜色"></label><button type="button" data-transit-color="" data-color-scope="${scope}">默认色</button></div><p class="hm-help">${hint}</p></section>`;
}
export function fieldsHTML(f){
 const tags=effectiveTags(f),p=featurePreset(f),all=presetFields(p,f.geometry.type);
 const common=f.geometry.type==='LineString'?['ref','surface','width','lanes','oneway','layer']:['operator','religion','building','water','admin_level'];
 for(const key of common)if(!all.some(v=>v.key===key))all.push({key,label:commonLabels[key]});
 const fields=all.filter(v=>!['bridge','tunnel'].includes(v.key)).slice(0,35);
 return '<section class="hm-osm-fields"><h3>要素属性</h3>'+fields.map((v,i)=>{
  const options=Array.isArray(v.options)?v.options:[];
  return '<label class="hm-field">'+e(v.label||commonLabels[v.key]||v.key)+'<small class="hm-tag-key">'+e(v.key)+'</small><input data-osm-tag="'+e(v.key)+'" maxlength="255" value="'+e(tags[v.key]||'')+'"'+(options.length?' list="hm-options-'+i+'"':'')+' placeholder="未知可留空">'+(options.length?'<datalist id="hm-options-'+i+'">'+options.map(o=>'<option value="'+e(o)+'">'+e(v.optionLabels?.[o]||o)+'</option>').join('')+'</datalist>':'')+'</label>';
 }).join('')+'</section>';
}
export function tagsHTML(f,readonly=false){
 const tags=effectiveTags(f),rows=Object.entries(tags);
 if(readonly)return '<dl class="hm-read-tags">'+rows.map(([k,v])=>'<dt>'+e(k)+'</dt><dd>'+e(v)+'</dd>').join('')+'</dl>';
 return '<details class="hm-tags"><summary>全部标签 · '+rows.length+'</summary><p class="hm-help">标签与属性表同步保存。空值会移除；未知标签会保留。</p><div>'+rows.map(([k,v])=>'<div class="hm-tag-row"><label>'+e(k)+'<input data-osm-tag="'+e(k)+'" value="'+e(v)+'" maxlength="255" aria-label="'+e(k)+'"></label><button data-remove-tag="'+e(k)+'" title="移除此标签" aria-label="移除 '+e(k)+'">移除</button></div>').join('')+'</div><div class="hm-tag-add"><input id="hm-tag-key" maxlength="255" placeholder="键，如 name:zh" aria-label="新标签键"><input id="hm-tag-value" maxlength="255" placeholder="值" aria-label="新标签值"><button data-hm="add-tag">添加标签</button></div></details>';
}
export function viewerInspector(f){
 const isTransit=COLORABLE_TRANSIT_KINDS.includes(f.properties.kind);
 const badge=isTransit?`<i class="hm-viewer-dot" style="background:${resolveTransitColor(f.properties.kind,effectiveTags(f))}"></i>`:'';
 return '<button class="hm-back" data-hm="back">关闭详情</button><h2>'+e(f.properties.name||featureLabel(f))+'</h2><p class="hm-viewer-type">'+badge+e(featureLabel(f))+'</p>'+tagsHTML(f,true)+(f.properties.notes?'<p>'+e(f.properties.notes)+'</p>':'');
}

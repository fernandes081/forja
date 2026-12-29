import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync('LP - Gabriel.json','utf8'));
const scripts=[];
const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const ea=v=>esc(v).replace(/"/g,'&quot;');
const unit=v=>v==null||v===''?'':typeof v==='object'?(v.size==null||v.size===''?'':String(v.size)+(v.unit||'px')):typeof v==='number'?v+'px':String(v);
const sides=v=>v&&typeof v==='object'?['top','right','bottom','left'].map(k=>(v[k]??0)+(v.unit||'px')).join(' '):'';
const kebab=v=>v.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());
const css=o=>Object.entries(o).filter(([,v])=>v!==''&&v!=null).map(([k,v])=>kebab(k)+':'+v).join(';');
const attr=(k,v)=>v==null||v===''?'':' '+k+'="'+ea(v)+'"';
function style(s){
 const o={};
 const put=(k,v)=>{if(v!==''&&v!=null)o[k]=v};
 put('zIndex',s._z_index??s.z_index);put('position',s.position||s._position);put('opacity',s.opacity);put('overflow',s.overflow);
 put('width',unit(s.width));put('height',unit(s.height));put('minHeight',unit(s.min_height));put('maxWidth',unit(s.max_width));
 put('flexDirection',s.flex_direction);put('justifyContent',s.flex_justify_content);put('alignItems',s.flex_align_items);put('flexWrap',s.flex_wrap);put('alignContent',s.flex_align_content);put('gap',unit(s.flex_gap));
 put('padding',s._padding?sides(s._padding):sides(s.padding));put('margin',s._margin?sides(s._margin):sides(s.margin));
 if(s.content_width==='boxed'&&s.boxed_width){put('width','100%');put('maxWidth',unit(s.boxed_width));put('marginInline','auto')}else if(s.content_width==='full')put('width','100%');
 if(s._element_custom_width)put('width',unit(s._element_custom_width));
 put('alignSelf',s._flex_align_self);put('flexGrow',s._flex_grow);put('flexShrink',s._flex_shrink);put('order',s._flex_order);put('textAlign',s.align);
 put('color',s.color||s.title_color||s.text_color);
 const fam=s.typography_font_family;if(fam)put('fontFamily','"'+(fam==='Plus Jakarta'?'Plus Jakarta Sans':fam)+'",sans-serif');
 put('fontSize',unit(s.typography_font_size));put('fontWeight',s.typography_font_weight);put('lineHeight',unit(s.typography_line_height));put('letterSpacing',unit(s.typography_letter_spacing));
 put('textTransform',s.typography_text_transform);put('fontStyle',s.typography_font_style);
 const b=s._border_border||s.border_border,w=s._border_width||s.border_width,c=s._border_color||s.border_color;
 if(b&&b!=='none'){put('borderStyle',b);if(w)put('borderWidth',sides(w));if(c)put('borderColor',c)}
 const r=s._border_radius||s.border_radius||s.image_border_radius;if(r)put('borderRadius',sides(r));
 if(s.box_shadow_box_shadow_type==='yes'&&s.box_shadow_box_shadow){const x=s.box_shadow_box_shadow;put('boxShadow',[unit(x.horizontal),unit(x.vertical),unit(x.blur),unit(x.spread),x.color].filter(Boolean).join(' '))}
 if(s.background_background==='classic'){if(s.background_color)put('backgroundColor',s.background_color);if(s.background_image?.url){put('backgroundImage','url("'+s.background_image.url+'")');put('backgroundPosition',s.background_position||'center center');put('backgroundSize',s.background_size||'cover');put('backgroundRepeat',s.background_repeat||'no-repeat');put('backgroundAttachment',s.background_attachment)}}
 if(s.background_background==='gradient')put('backgroundImage','linear-gradient('+(s.background_gradient_angle?.size??180)+'deg,'+(s.background_color||'transparent')+' '+(s.background_color_stop?.size??0)+'%,'+(s.background_color_b||s.background_color||'transparent')+' '+(s.background_color_b_stop?.size??100)+'%)');
 const vars=[];
 const pairs=[['_element_custom_width','width'],['width','width'],['boxed_width','max-width'],['min_height','min-height'],['height','height'],['padding','padding'],['_padding','padding'],['margin','margin'],['_margin','margin'],['flex_gap','gap'],['flex_direction','flex-direction'],['flex_justify_content','justify-content'],['flex_align_items','align-items'],['align','text-align'],['typography_font_size','font-size'],['typography_line_height','line-height'],['typography_letter_spacing','letter-spacing']];
 for(const [suffix,media] of [['_widescreen','wide'],['_laptop','laptop'],['_tablet','tablet'],['_mobile','mobile']])for(const [key,prop] of pairs){const v=s[key+suffix];if(v!=null&&v!=='')vars.push('--e-'+media+'-'+prop+':'+(['padding','margin'].includes(prop)?sides(v):unit(v))+';')}
 for(const [key,prop] of [['padding_mobile','padding'],['_padding_mobile','padding'],['margin_mobile','margin'],['_margin_mobile','margin'],['flex_gap_mobile','gap'],['flex_direction_mobile','flex-direction'],['flex_justify_content_mobile','justify-content'],['flex_align_items_mobile','align-items'],['align_mobile','text-align'],['typography_font_size_mobile','font-size'],['typography_line_height_mobile','line-height'],['typography_letter_spacing_mobile','letter-spacing']])if(s[key]!=null)vars.push('--e-mobile-'+prop+':'+(['padding','margin'].includes(prop)?sides(s[key]):unit(s[key]))+';');
 return css(o)+(vars.length?';'+vars.join(''):'');
}
function classes(s){return [s._css_classes||s.css_classes,...['mobile','tablet','desktop','laptop','widescreen'].filter(x=>s['hide_'+x]==='yes').map(x=>'elementor-hidden-'+x)].filter(Boolean).join(' ')}
function base(tag,cls,n,extra){const s=n.settings||{};return '<'+tag+' class="'+ea(cls+' elementor-element-'+n.id+' '+classes(s))+'" data-element-id="'+ea(n.id)+'" data-id="'+ea(n.id)+'"'+attr('style',style(s))+(extra||'')+'>'}
function custom(n){
 const s=n.settings||{},selector='.elementor-element[data-element-id="'+n.id+'"]';
 const c=s.custom_css? s.custom_css.replace(/selector/g,selector).replace(/"Plus Jakarta"/g,'"Plus Jakarta Sans"'):'';
 const maps={
  width:'width',height:'height',min_height:'min-height',max_width:'max-width',boxed_width:'max-width',
  padding:'padding',_padding:'padding',margin:'margin',_margin:'margin',
  flex_direction:'flex-direction',flex_justify_content:'justify-content',flex_align_items:'align-items',
  flex_align_content:'align-content',flex_wrap:'flex-wrap',flex_gap:'gap',
  background_color:'background-color',background_image:'background-image',background_position:'background-position',
  background_size:'background-size',background_repeat:'background-repeat',background_attachment:'background-attachment',
  background_gradient_angle:'--responsive-gradient-angle',background_color_b_stop:'--responsive-gradient-stop',
  border_radius:'border-radius',border_width:'border-width',border_color:'border-color',z_index:'z-index',
  typography_font_size:'font-size',typography_line_height:'line-height',typography_letter_spacing:'letter-spacing',
  typography_font_weight:'font-weight',align:'text-align'
 };
 const val=(key,v)=>{
  if(v==null||v==='')return '';
  if(key==='background_image')return v.url?'url("'+v.url+'")':'';
  if(key==='padding'||key==='_padding'||key==='margin'||key==='_margin'||key==='border_radius'||key==='border_width')return sides(v);
  if(key==='background_gradient_angle'||key==='background_color_b_stop')return v.size!=null?String(v.size)+(v.unit||'deg'):'';
  return unit(v);
 };
 const breakpoints=[['mobile','max-width:767px'],['tablet','min-width:768px) and (max-width:1024px'],['laptop','min-width:1025px) and (max-width:1440px'],['widescreen','min-width:1441px']];
 let responsive='';
 for(const [suffix,query] of breakpoints){
  const declarations=[];
  for(const [key,prop] of Object.entries(maps)){
   const raw=s[key+'_'+suffix];
   const value=val(key,raw);
   if(value)declarations.push(prop+':'+value+' !important');
  }
  if(declarations.length)responsive+='@media ('+query+(query.includes(')')?'':'')+' ){'+selector+'{'+declarations.join(';')+'}}';
 }
 return c||responsive?'<style>'+c+responsive+'</style>':'';
}
function bgvideo(s){return s.background_background==='video'&&s.background_video_link?'<video class="elementor-background-video-container" src="'+ea(s.background_video_link)+'" autoplay muted loop playsinline aria-hidden="true"></video>':''}
function render(n){
 if(!n)return '';
 const s=n.settings||{};
 if(n.elType==='container'){
  let cl='elementor-element e-con e-flex elementor-container';
  if(s.background_overlay_background==='classic'&&s.background_overlay_color)cl+=' has-background-overlay';
  if(s.background_overlay_background==='gradient')cl+=' has-background-overlay has-gradient-overlay';
  let overlay='';
  if(s.background_overlay_background==='classic'&&s.background_overlay_color)overlay='<style>.elementor-element[data-element-id="'+n.id+'"]{--elementor-overlay-color:'+s.background_overlay_color+';--elementor-overlay-opacity:'+(s.background_overlay_opacity?.size??1)+'}</style>';
  if(s.background_overlay_background==='gradient')overlay='<style>.elementor-element[data-element-id="'+n.id+'"]{--elementor-overlay-image:linear-gradient('+(s.background_overlay_gradient_angle?.size??180)+'deg,'+(s.background_overlay_color||'transparent')+','+(s.background_overlay_color_b||s.background_overlay_color||'transparent')+');--elementor-overlay-opacity:'+(s.background_overlay_opacity?.size??1)+'}</style>';
  return '<section class="'+ea(cl+' elementor-element-'+n.id+' '+classes(s))+'" data-element-id="'+ea(n.id)+'" data-id="'+ea(n.id)+'" style="'+ea(style(s)+';display:flex;flex-direction:'+(s.flex_direction||'column')+';align-items:'+(s.flex_align_items||'stretch'))+'">'+bgvideo(s)+(n.elements||[]).map(render).join('')+custom(n)+overlay+'</section>';
 }
 const t=n.widgetType;
 if(t==='image'){const im=s.image||{};const img='<img src="'+ea(im.url||'')+'" alt="'+ea(im.alt||'')+'" loading="lazy" decoding="async"'+attr('style',css({width:unit(s.width),height:unit(s.height),objectFit:s.object_fit,objectPosition:s.object_position,borderRadius:s.image_border_radius?sides(s.image_border_radius):''}))+'>';const a=s.link_to==='custom'?s.link?.url:'';return base('div','elementor-element elementor-widget elementor-widget-image',n)+(a?'<a href="'+ea(a)+'"'+(s.link?.is_external?' target="_blank"':'')+(s.link?.nofollow?' rel="nofollow"':'')+'>'+img+'</a>':img)+custom(n)+'</div>'}
 if(t==='heading'){const tag=/^h[1-6]$/.test(s.header_size)?s.header_size:'h2';return base('div','elementor-element elementor-widget elementor-widget-heading',n)+'<'+tag+' class="elementor-heading-title elementor-size-'+ea(s.size||'default')+'"'+attr('style',css({color:s.title_color,fontFamily:s.typography_font_family?'"'+(s.typography_font_family==='Plus Jakarta'?'Plus Jakarta Sans':s.typography_font_family)+'",sans-serif':'',fontSize:unit(s.typography_font_size),fontWeight:s.typography_font_weight,lineHeight:unit(s.typography_line_height),letterSpacing:unit(s.typography_letter_spacing)}))+'>'+(s.title||'')+'</'+tag+'>'+custom(n)+'</div>'}
 if(t==='text-editor')return base('div','elementor-element elementor-widget elementor-widget-text-editor',n)+(s.editor||'')+custom(n)+'</div>';
 if(t==='button'){const l=s.link||{},ic=s.selected_icon?.value?.url?'<img class="elementor-button-icon" src="'+ea(s.selected_icon.value.url)+'" alt="">':'';return base('div','elementor-element elementor-widget elementor-widget-button',n)+'<a class="elementor-button elementor-button-link" href="'+ea(l.url||'#')+'"'+(l.is_external?' target="_blank"':'')+(l.nofollow?' rel="nofollow"':'')+attr('style',css({backgroundColor:s.button_background_color,color:s.button_text_color,borderRadius:s.border_radius?sides(s.border_radius):'',padding:s.text_padding?sides(s.text_padding):'',fontFamily:s.typography_font_family?'"'+(s.typography_font_family==='Plus Jakarta'?'Plus Jakarta Sans':s.typography_font_family)+'",sans-serif':'',fontSize:unit(s.typography_font_size),fontWeight:s.typography_font_weight}))+'><span class="elementor-button-content-wrapper">'+ic+'<span class="elementor-button-text">'+(s.text||'Saiba mais')+'</span></span></a>'+custom(n)+'</div>'}
 if(t==='video'){let u=s.youtube_url||s.vimeo_url||s.dailymotion_url||s.videopress_url||'';if(!u)return base('div','elementor-element elementor-widget elementor-widget-video',n)+custom(n)+'</div>';let src=u;if(s.youtube_url){const id=(u.match(/[?&]v=([^&]+)/)||[])[1]||u.split('/').filter(Boolean).pop();src='https://www.youtube-nocookie.com/embed/'+id}else if(s.vimeo_url)src='https://player.vimeo.com/video/'+u.split('/').filter(Boolean).pop();else if(s.dailymotion_url)src='https://www.dailymotion.com/embed/video/'+u.split('/').filter(Boolean).pop();else src=u.replace('/v/','/embed/');return base('div','elementor-element elementor-widget elementor-widget-video',n)+'<iframe src="'+ea(src)+'" title="Vídeo" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>'+custom(n)+'</div>'}
 if(t==='icon'){const u=s.selected_icon?.value?.url;return base('div','elementor-element elementor-widget elementor-widget-icon',n)+(u?'<img src="'+ea(u)+'" alt=""'+attr('style',css({width:unit(s.size)}))+'>' : s.selected_icon?.value?'<i class="'+ea(s.selected_icon.value)+'"></i>':'')+custom(n)+'</div>'}
 if(t==='image-carousel'){const items=Array.isArray(s.carousel)?s.carousel:[],rep=items.length>1?items.concat(items):items;const imgs=rep.map(x=>'<div class="swiper-slide"><img src="'+ea(x.url||'')+'" alt="'+ea(x.alt||'')+'" loading="lazy" decoding="async"'+attr('style',s.image_border_radius?'border-radius:'+sides(s.image_border_radius):'')+'></div>').join('');return base('div','elementor-element elementor-widget elementor-image-carousel swiper',n)+'<div class="elementor-image-carousel-wrapper carousel-track swiper-wrapper'+(s.direction==='rtl'?' carousel-reverse':'')+'" style="--carousel-duration:'+Math.max(12,Number(s.speed||s.autoplay_speed||45000)/1000)+'s;--carousel-gap:'+unit(s.image_spacing_custom)+';--e-mobile-carousel-gap:'+unit(s.image_spacing_custom_mobile)+'">'+imgs+'</div>'+custom(n)+'</div>'}
 if(t==='nested-accordion'){const items=s.items||s.tabs||[],panels=n.elements||[];const html=items.map((it,i)=>{const p=panels[i],body=p?(p.elements||[]).map(render).join(''):(it.tab_content||it.content||'');return '<details class="e-n-accordion-item"'+(i===0&&(s.default_state==='expanded'||s.default_state==='open')?' open':'')+'><summary class="e-n-accordion-item-title">'+(it.item_title||it.tab_title||it.title||'Detalhes')+'<span class="e-n-accordion-item-title-icon"><span><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span></span></summary><div class="e-n-accordion-item-content">'+body+'</div></details>'}).join('');return base('div','elementor-element elementor-widget elementor-widget-nested-accordion e-n-accordion',n)+html+custom(n)+'</div>'}
 if(t==='html'){let h=s.html||'';h=h.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi,(_,a,code)=>{const src=(a.match(/\bsrc\s*=\s*["']([^"']+)["']/i)||[])[1],type=(a.match(/\btype\s*=\s*["']([^"']+)["']/i)||[])[1];scripts.push(src?'<script src="'+ea(src)+'"'+(type?' type="'+ea(type)+'"':'')+'></script>':'<script'+(type?' type="'+ea(type)+'"':'')+'>'+code+'</script>');return ''});return base('div','elementor-element elementor-widget elementor-widget-html',n)+h+custom(n)+'</div>'}
 return base('div','elementor-element elementor-widget elementor-widget-'+(t||'unknown'),n)+(n.elements||[]).map(render).join('')+custom(n)+'</div>';
}
const body=(data.content||[]).map(render).join('\n');
const title=esc(data.title||'FORJA');
const pageCss=data.page_settings?.custom_css||'';
const html='<!doctype html>\n<html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><meta name="theme-color" content="'+ea(data.page_settings?.background_color||'#0C0911')+'"><title>'+title+'</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Roboto:wght@400;500;700&display=swap" rel="stylesheet"><link rel="stylesheet" href="/src/style.css"><style>'+pageCss+'</style></head><body><main class="elementor elementor-page elementor-page-'+ea(data.page_settings?.post_id||'forja')+'" style="background:'+ea(data.page_settings?.background_color||'#0C0911')+'">'+body+'</main>\n'+scripts.join('\n')+'\n</body></html>';
fs.writeFileSync('index.html',html);
console.log('HTML estático gerado: '+html.length+' caracteres; '+scripts.length+' scripts preservados; '+(data.content||[]).length+' seções.');

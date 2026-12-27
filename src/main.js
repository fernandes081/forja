import './style.css';

const app = document.querySelector('#app');
const BREAKPOINTS = { mobile: 767, tablet: 1024 };

const unit = v => {
  if (v == null || v === '') return '';
  if (typeof v === 'object') {
    if (v.size == null || v.size === '') return '';
    return String(v.size) + (v.unit || 'px');
  }
  return typeof v === 'number' ? v + 'px' : String(v);
};
const sides = v => {
  if (!v || typeof v !== 'object') return '';
  const u = v.unit || 'px';
  return ['top','right','bottom','left'].map(k => (v[k] ?? 0) + u).join(' ');
};
const set = (el, key, value) => {
  if (value !== undefined && value !== null && value !== '') el.style[key] = value;
};
const kebab = s => s.replace(/[A-Z]/g, m => '-' + m.toLowerCase());

function background(s, el) {
  if (s.background_background === 'classic') {
    if (s.background_color) el.style.backgroundColor = s.background_color;
    const img = s.background_image?.url;
    if (img) {
      el.style.backgroundImage = 'url("' + img + '")';
      el.style.backgroundPosition = s.background_position || 'center center';
      el.style.backgroundSize = s.background_size || 'cover';
      el.style.backgroundRepeat = s.background_repeat || 'no-repeat';
    }
  } else if (s.background_background === 'gradient') {
    const a = s.background_color || 'transparent';
    const b = s.background_color_b || a;
    const angle = s.background_gradient_angle?.size ?? 180;
    el.style.backgroundImage = 'linear-gradient(' + angle + 'deg,' + a + ' ' + (s.background_color_stop?.size ?? 0) + '%,' + b + ' ' + (s.background_color_b_stop?.size ?? 100) + '%)';
  }
  if (s.background_overlay_background === 'classic' && s.background_overlay_color) {
    el.style.setProperty('--elementor-overlay', s.background_overlay_color);
    el.classList.add('has-elementor-overlay');
    if (s.background_overlay_opacity?.size != null) el.style.setProperty('--elementor-overlay-opacity', s.background_overlay_opacity.size);
  }
}
function applyBase(s, el) {
  const map = {
    flex_direction:'flexDirection',
    flex_justify_content:'justifyContent',
    flex_align_items:'alignItems',
    flex_wrap:'flexWrap',
    flex_align_content:'alignContent',
    align:'textAlign',
    title_color:'color',
    text_color:'color',
    _z_index:'zIndex',
    z_index:'zIndex',
    opacity:'opacity',
    position:'position',
    overflow:'overflow',
    object_fit:'objectFit',
    object_position:'objectPosition'
  };
  for (const [k, css] of Object.entries(map)) set(el, css, s[k]);
  if (s.flex_gap) set(el, 'gap', unit(s.flex_gap));
  if (s.padding) set(el, 'padding', sides(s.padding));
  if (s.margin) set(el, 'margin', sides(s.margin));
  if (s._margin) set(el, 'margin', sides(s._margin));
  if (s._padding) set(el, 'padding', sides(s._padding));
  if (s.min_height) set(el, 'minHeight', unit(s.min_height));
  if (s.height) set(el, 'height', unit(s.height));
  if (s.width && typeof s.width === 'object') set(el, 'width', unit(s.width));
  if (s._element_custom_width?.size) set(el, 'width', unit(s._element_custom_width));
  if (s.content_width === 'boxed' && s.boxed_width?.size) set(el, 'maxWidth', unit(s.boxed_width));
  if (s._flex_align_self) set(el, 'alignSelf', s._flex_align_self);
  if (s._element_vertical_align) set(el, 'alignItems', s._element_vertical_align);
  if (s.typography_font_family) set(el, 'fontFamily', '"' + s.typography_font_family + '", sans-serif');
  if (s.typography_font_size) set(el, 'fontSize', unit(s.typography_font_size));
  if (s.typography_font_weight) set(el, 'fontWeight', s.typography_font_weight);
  if (s.typography_line_height) set(el, 'lineHeight', unit(s.typography_line_height));
  if (s.typography_letter_spacing) set(el, 'letterSpacing', unit(s.typography_letter_spacing));
  if (s.typography_text_transform) set(el, 'textTransform', s.typography_text_transform);
  if (s.typography_font_style) set(el, 'fontStyle', s.typography_font_style);
  if (s._border_border && s._border_border !== 'none') {
    el.style.borderStyle = s._border_border;
    if (s._border_width) el.style.borderWidth = sides(s._border_width);
    if (s._border_color) el.style.borderColor = s._border_color;
  }
  if (s.border_border && s.border_border !== 'none') {
    el.style.borderStyle = s.border_border;
    if (s.border_width) el.style.borderWidth = sides(s.border_width);
    if (s.border_color) el.style.borderColor = s.border_color;
  }
  if (s._border_radius) set(el, 'borderRadius', sides(s._border_radius));
  if (s.border_radius) set(el, 'borderRadius', sides(s.border_radius));
  if (s.image_border_radius) set(el, 'borderRadius', sides(s.image_border_radius));
  if (s.box_shadow_box_shadow_type === 'yes' && s.box_shadow_box_shadow) {
    const b = s.box_shadow_box_shadow;
    el.style.boxShadow = [unit(b.horizontal), unit(b.vertical), unit(b.blur), unit(b.spread), b.color].filter(Boolean).join(' ');
  }
  background(s, el);
}
function applyResponsive(s, el) {
  const pairs = [
    ['_element_custom_width_mobile','width'], ['width_mobile','width'],
    ['min_height_mobile','minHeight'], ['padding_mobile','padding'],
    ['_padding_mobile','padding'], ['_margin_mobile','margin'],
    ['typography_font_size_mobile','fontSize'],
    ['typography_line_height_mobile','lineHeight'],
    ['typography_letter_spacing_mobile','letterSpacing'],
    ['flex_gap_mobile','gap'], ['flex_direction_mobile','flexDirection'],
    ['flex_justify_content_mobile','justifyContent'], ['flex_align_items_mobile','alignItems'],
    ['align_mobile','textAlign']
  ];
  for (const [key, css] of pairs) {
    const v = s[key];
    if (v == null || v === '') continue;
    const value = ['padding','margin'].includes(css) ? sides(v) : unit(v);
    el.style.setProperty('--mobile-' + kebab(css), value);
  }
  if (s.hide_mobile === 'yes') el.classList.add('hide-on-mobile');
  if (s.hide_tablet === 'yes') el.classList.add('hide-on-tablet');
}
function addCustomCss(node) {
  const css = node.settings?.custom_css;
  if (!css) return;
  const style = document.createElement('style');
  style.textContent = css.replace(/selector/g, '[data-element-id="' + node.id + '"]');
  document.head.append(style);
}
function make(tag, cls, node) {
  const el = document.createElement(tag);
  el.className = cls;
  el.dataset.elementId = node.id || '';
  const s = node.settings || {};
  applyBase(s, el);
  applyResponsive(s, el);
  const classes = s._css_classes || s.css_classes;
  if (classes) classes.split(/\s+/).filter(Boolean).forEach(c => el.classList.add(c));
  addCustomCss(node);
  return el;
}
function render(node) {
  const s = node.settings || {};
  const kids = node.elements || [];
  if (s.hide_desktop === 'yes') return document.createComment('hidden element');
  if (node.elType === 'container') {
    const el = make('section', 'elementor-element elementor-container', node);
    el.style.display = 'flex';
    if (!s.flex_direction) el.style.flexDirection = 'column';
    if (s.content_width === 'boxed' && s.boxed_width?.size) el.style.maxWidth = unit(s.boxed_width);
    if (s.background_video_link) {
      const video = document.createElement('video');
      video.className = 'container-bg-video';
      video.src = s.background_video_link;
      video.autoplay = true; video.muted = true; video.loop = true; video.playsInline = true;
      el.prepend(video);
      el.classList.add('has-bg-video');
      if (s.background_overlay_color) el.style.setProperty('--overlay-color', s.background_overlay_color);
    }
    kids.forEach(child => el.append(render(child)));
    return el;
  }

  const type = node.widgetType;
  if (type === 'image') {
    const el = make('div', 'elementor-widget elementor-widget-image', node);
    const image = document.createElement('img');
    image.src = s.image?.url || '';
    image.alt = s.image?.alt || '';
    image.loading = 'lazy';
    if (s.image_size && s.image_size !== 'full') image.dataset.imageSize = s.image_size;
    if (s.width?.size) image.style.width = unit(s.width);
    if (s.height?.size) image.style.height = unit(s.height);
    if (s.object_fit) image.style.objectFit = s.object_fit;
    if (s.image_border_radius) image.style.borderRadius = sides(s.image_border_radius);
    if (s.link_to === 'custom' && s.link?.url) {
      const a = document.createElement('a'); a.href = s.link.url;
      if (s.link.is_external) a.target = '_blank';
      a.append(image); el.append(a);
    } else el.append(image);
    return el;
  }
  if (type === 'heading') {
    const el = make('div', 'elementor-widget elementor-widget-heading', node);
    const heading = document.createElement(/^h[1-6]$/.test(s.header_size) ? s.header_size : 'h2');
    heading.className = 'elementor-heading-title';
    heading.innerHTML = s.title || '';
    el.append(heading); return el;
  }
  if (type === 'text-editor') {
    const el = make('div', 'elementor-widget elementor-widget-text-editor', node);
    el.innerHTML = s.editor || ''; return el;
  }
  if (type === 'button') {
    const el = make('div', 'elementor-widget elementor-widget-button', node);
    const a = document.createElement('a');
    a.className = 'elementor-button';
    a.href = s.link?.url || '#';
    if (s.link?.is_external) a.target = '_blank';
    if (s.link?.nofollow) a.rel = 'nofollow';
    a.innerHTML = '<span class="elementor-button-text">' + (s.text || 'Saiba mais') + '</span>';
    if (s.button_background_color) a.style.backgroundColor = s.button_background_color;
    if (s.button_text_color) a.style.color = s.button_text_color;
    if (s.border_radius) a.style.borderRadius = sides(s.border_radius);
    if (s.text_padding) a.style.padding = sides(s.text_padding);
    el.append(a); return el;
  }
  if (type === 'video') {
    const el = make('div', 'elementor-widget elementor-widget-video', node);
    const url = s.youtube_url || s.vimeo_url || s.dailymotion_url || s.videopress_url || '';
    const id = (url.match(/[?&]v=([^&]+)/) || [])[1] || url.split('/').filter(Boolean).pop();
    const frame = document.createElement('iframe');
    frame.src = s.youtube_url ? 'https://www.youtube-nocookie.com/embed/' + id : url;
    frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    frame.allowFullscreen = true; el.append(frame); return el;
  }
  if (type === 'icon') {
    const el = make('div', 'elementor-widget elementor-widget-icon', node);
    const url = s.selected_icon?.value?.url;
    if (url) { const img = document.createElement('img'); img.src = url; img.alt = ''; el.append(img); }
    else if (s.selected_icon?.value) { const i = document.createElement('i'); i.className = s.selected_icon.value; el.append(i); }
    return el;
  }
  if (type === 'image-carousel') {
    const el = make('div', 'elementor-widget elementor-image-carousel', node);
    const track = document.createElement('div'); track.className = 'carousel-track';
    (s.carousel || []).forEach(item => {
      const img = document.createElement('img'); img.src = item.url; img.alt = item.alt || '';
      track.append(img);
    });
    el.append(track); return el;
  }
  if (type === 'nested-accordion') {
    const el = make('div', 'elementor-widget elementor-accordion', node);
    (s.tabs || s.items || []).forEach(item => {
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      const body = document.createElement('div');
      summary.textContent = item.tab_title || item.title || 'Detalhes';
      body.innerHTML = item.tab_content || item.content || '';
      details.append(summary, body); el.append(details);
    });
    return el;
  }
  if (type === 'html') {
    const el = make('div', 'elementor-widget elementor-widget-html', node);
    el.innerHTML = s.html || '';
    el.querySelectorAll('script').forEach(old => {
      const script = document.createElement('script');
      Array.from(old.attributes).forEach(a => script.setAttribute(a.name, a.value));
      script.textContent = old.textContent; old.replaceWith(script);
    });
    return el;
  }
  const el = make('div', 'elementor-widget elementor-widget-' + (type || 'unknown'), node);
  kids.forEach(child => el.append(render(child)));
  return el;
}
async function start() {
  try {
    const response = await fetch('/LP%20FORJA.json');
    if (!response.ok) throw new Error('JSON original não encontrado');
    const data = await response.json();
    const root = document.createElement('main');
    root.className = 'elementor elementor-page';
    root.style.backgroundColor = data.page_settings?.background_color || '#0C0911';
    if (data.page_settings?.custom_css) {
      const style = document.createElement('style');
      style.textContent = data.page_settings.custom_css;
      document.head.append(style);
    }
    (data.content || []).forEach(node => root.append(render(node)));
    app.replaceChildren(root);
  } catch (error) {
    app.innerHTML = '<p class="error">Não foi possível carregar a página original. Confira o arquivo JSON.</p>';
    console.error(error);
  }
}
start();

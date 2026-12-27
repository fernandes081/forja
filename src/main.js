import './style.css';

const app = document.querySelector('#app');
const scriptsToRun = [];
const loadedScripts = new Set();
const BP = { mobile: 767, tablet: 1024, laptop: 1440 };

const unit = value => {
  if (value == null || value === '') return '';
  if (typeof value === 'object') {
    if (value.size === '' || value.size == null) return '';
    return String(value.size) + (value.unit || 'px');
  }
  return typeof value === 'number' ? value + 'px' : String(value);
};
const sides = value => {
  if (!value || typeof value !== 'object') return '';
  const u = value.unit || 'px';
  return ['top','right','bottom','left'].map(k => (value[k] ?? 0) + u).join(' ');
};
const set = (el, key, value) => {
  if (value !== undefined && value !== null && value !== '') el.style[key] = value;
};
const cssVar = (el, name, value) => {
  if (value !== undefined && value !== null && value !== '') el.style.setProperty(name, value);
};
const kebab = value => value.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
const truthy = value => value === 'yes' || value === true;

function addClassNames(el, names) {
  if (typeof names === 'string') names.split(/\s+/).filter(Boolean).forEach(name => el.classList.add(name));
}
function background(settings, el) {
  const s = settings;
  if (s.background_background === 'classic') {
    if (s.background_color) el.style.backgroundColor = s.background_color;
    if (s.background_image?.url) {
      el.style.backgroundImage = 'url("' + s.background_image.url + '")';
      el.style.backgroundPosition = s.background_position || 'center center';
      el.style.backgroundSize = s.background_size || 'cover';
      el.style.backgroundRepeat = s.background_repeat || 'no-repeat';
      if (s.background_attachment) el.style.backgroundAttachment = s.background_attachment;
    }
  } else if (s.background_background === 'gradient') {
    const a = s.background_color || 'transparent';
    const b = s.background_color_b || a;
    const angle = s.background_gradient_angle?.size ?? 180;
    const start = s.background_color_stop?.size ?? 0;
    const end = s.background_color_b_stop?.size ?? 100;
    el.style.backgroundImage = 'linear-gradient(' + angle + 'deg,' + a + ' ' + start + '%,' + b + ' ' + end + '%)';
  } else if (s.background_background === 'video' && s.background_video_link) {
    const video = document.createElement('video');
    video.className = 'elementor-background-video-container';
    video.src = s.background_video_link;
    video.autoplay = true;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute('aria-hidden', 'true');
    if (s.background_play_on_mobile !== 'yes') video.classList.add('hide-on-mobile');
    el.prepend(video);
    el.classList.add('has-background-video');
  }
  if (s.background_overlay_background === 'classic' && s.background_overlay_color) {
    cssVar(el, '--elementor-overlay-color', s.background_overlay_color);
    cssVar(el, '--elementor-overlay-opacity', s.background_overlay_opacity?.size ?? 1);
    el.classList.add('has-background-overlay');
  } else if (s.background_overlay_background === 'gradient') {
    const a = s.background_overlay_color || 'transparent';
    const b = s.background_overlay_color_b || a;
    const angle = s.background_overlay_gradient_angle?.size ?? 180;
    cssVar(el, '--elementor-overlay-image', 'linear-gradient(' + angle + 'deg,' + a + ',' + b + ')');
    cssVar(el, '--elementor-overlay-opacity', s.background_overlay_opacity?.size ?? 1);
    el.classList.add('has-background-overlay', 'has-gradient-overlay');
  }
}
function applyTypography(s, el, prefix = '') {
  const family = s[prefix + 'typography_font_family'];
  const size = s[prefix + 'typography_font_size'];
  const weight = s[prefix + 'typography_font_weight'];
  const line = s[prefix + 'typography_line_height'];
  const letter = s[prefix + 'typography_letter_spacing'];
  if (family) set(el, 'fontFamily', '"' + (family === 'Plus Jakarta' ? 'Plus Jakarta Sans' : family) + '", sans-serif');
  if (size) set(el, 'fontSize', unit(size));
  if (weight) set(el, 'fontWeight', weight);
  if (line) set(el, 'lineHeight', unit(line));
  if (letter) set(el, 'letterSpacing', unit(letter));
  if (s[prefix + 'typography_text_transform']) set(el, 'textTransform', s[prefix + 'typography_text_transform']);
  if (s[prefix + 'typography_font_style']) set(el, 'fontStyle', s[prefix + 'typography_font_style']);
}
function applyBorder(s, el) {
  const border = s._border_border || s.border_border;
  const width = s._border_width || s.border_width;
  const color = s._border_color || s.border_color;
  if (border && border !== 'none') {
    el.style.borderStyle = border;
    if (width) el.style.borderWidth = sides(width);
    if (color) el.style.borderColor = color;
  }
  const radius = s._border_radius || s.border_radius || s.image_border_radius;
  if (radius) el.style.borderRadius = sides(radius);
  if (s.box_shadow_box_shadow_type === 'yes' && s.box_shadow_box_shadow) {
    const b = s.box_shadow_box_shadow;
    el.style.boxShadow = [unit(b.horizontal), unit(b.vertical), unit(b.blur), unit(b.spread), b.color].filter(Boolean).join(' ');
  }
}
function responsiveValue(s, key, suffix) {
  const direct = s[key + suffix];
  return direct == null ? null : direct;
}
function applyResponsive(s, el) {
  const props = [
    ['_element_custom_width','width'], ['width','width'], ['boxed_width','max-width'],
    ['min_height','min-height'], ['height','height'], ['padding','padding'], ['_padding','padding'],
    ['margin','margin'], ['_margin','margin'], ['flex_gap','gap'],
    ['flex_direction','flex-direction'], ['flex_justify_content','justify-content'],
    ['flex_align_items','align-items'], ['flex_wrap','flex-wrap'], ['align','text-align'],
    ['typography_font_size','font-size'], ['typography_line_height','line-height'],
    ['typography_letter_spacing','letter-spacing']
  ];
  for (const [key, prop] of props) {
    for (const [suffix, media] of [['_widescreen','wide'],['_laptop','laptop'],['_tablet','tablet'],['_mobile','mobile']]) {
      const value = responsiveValue(s, key, suffix);
      if (value == null || value === '') continue;
      const formatted = ['padding','margin'].includes(prop) ? sides(value) : unit(value);
      cssVar(el, '--e-' + media + '-' + prop, formatted);
    }
  }
  if (s.padding_mobile) cssVar(el, '--e-mobile-padding', sides(s.padding_mobile));
  if (s._padding_mobile) cssVar(el, '--e-mobile-padding', sides(s._padding_mobile));
  if (s.margin_mobile) cssVar(el, '--e-mobile-margin', sides(s.margin_mobile));
  if (s._margin_mobile) cssVar(el, '--e-mobile-margin', sides(s._margin_mobile));
  if (s.flex_gap_mobile) cssVar(el, '--e-mobile-gap', unit(s.flex_gap_mobile));
  if (s.flex_direction_mobile) cssVar(el, '--e-mobile-flex-direction', s.flex_direction_mobile);
  if (s.flex_justify_content_mobile) cssVar(el, '--e-mobile-justify-content', s.flex_justify_content_mobile);
  if (s.flex_align_items_mobile) cssVar(el, '--e-mobile-align-items', s.flex_align_items_mobile);
  if (s.align_mobile) cssVar(el, '--e-mobile-text-align', s.align_mobile);
  if (s.typography_font_size_mobile) cssVar(el, '--e-mobile-font-size', unit(s.typography_font_size_mobile));
  if (s.typography_line_height_mobile) cssVar(el, '--e-mobile-line-height', unit(s.typography_line_height_mobile));
  if (s.typography_letter_spacing_mobile) cssVar(el, '--e-mobile-letter-spacing', unit(s.typography_letter_spacing_mobile));
  if (s.hide_mobile === 'yes') el.classList.add('elementor-hidden-mobile');
  if (s.hide_tablet === 'yes') el.classList.add('elementor-hidden-tablet');
  if (s.hide_desktop === 'yes') el.classList.add('elementor-hidden-desktop');
  if (s.hide_laptop === 'yes') el.classList.add('elementor-hidden-laptop');
  if (s.hide_widescreen === 'yes') el.classList.add('elementor-hidden-widescreen');
}
function applyCustomCss(node, el) {
  const css = node.settings?.custom_css;
  if (!css) return;
  const style = document.createElement('style');
  const selector = '.elementor-element[data-element-id="' + node.id + '"]';
  style.textContent = css.replace(/selector/g, selector).replace(/"Plus Jakarta"/g, '"Plus Jakarta Sans"');
  document.head.append(style);
}
function applyMotionFx(s, el) {
  if (s.motion_fx_motion_fx_scrolling !== 'yes') return;
  const data = {};
  ['translateX','translateY','rotateZ','scale','tilt'].forEach(type => {
    if (s['motion_fx_' + type + '_effect'] === 'yes') {
      data[type] = {
        speed: s['motion_fx_' + type + '_speed']?.size ?? 1,
        direction: s['motion_fx_' + type + '_direction'] || 'positive'
      };
    }
  });
  if (Object.keys(data).length) {
    el.dataset.motionFx = JSON.stringify(data);
    motionElements.push(el);
  }
}
const motionElements = [];
function make(tag, cls, node) {
  const el = document.createElement(tag);
  el.className = cls;
  el.dataset.elementId = node.id || '';
  el.dataset.id = node.id || '';
  const s = node.settings || {};
  applyResponsive(s, el);
  if (s._z_index != null || s.z_index != null) el.style.zIndex = s._z_index ?? s.z_index;
  if (s.position) el.style.position = s.position;
  if (s._position) el.style.position = s._position;
  if (s.opacity != null) el.style.opacity = s.opacity;
  if (s.overflow) el.style.overflow = s.overflow;
  if (s.width) set(el, 'width', unit(s.width));
  if (s.height) set(el, 'height', unit(s.height));
  if (s.min_height) set(el, 'minHeight', unit(s.min_height));
  if (s.max_width) set(el, 'maxWidth', unit(s.max_width));
  if (s.flex_direction) set(el, 'flexDirection', s.flex_direction);
  if (s.flex_justify_content) set(el, 'justifyContent', s.flex_justify_content);
  if (s.flex_align_items) set(el, 'alignItems', s.flex_align_items);
  if (s.flex_wrap) set(el, 'flexWrap', s.flex_wrap);
  if (s.flex_align_content) set(el, 'alignContent', s.flex_align_content);
  if (s.flex_gap) set(el, 'gap', unit(s.flex_gap));
  if (s.padding) set(el, 'padding', sides(s.padding));
  if (s._padding) set(el, 'padding', sides(s._padding));
  if (s.margin) set(el, 'margin', sides(s.margin));
  if (s._margin) set(el, 'margin', sides(s._margin));
  if (s.content_width === 'boxed') {
    set(el, 'width', '100%');
    if (s.boxed_width) set(el, 'maxWidth', unit(s.boxed_width));
  } else if (s.content_width === 'full') set(el, 'width', '100%');
  if (s._element_custom_width) set(el, 'width', unit(s._element_custom_width));
  if (s._flex_align_self) set(el, 'alignSelf', s._flex_align_self);
  if (s._flex_grow != null) set(el, 'flexGrow', s._flex_grow);
  if (s._flex_shrink != null) set(el, 'flexShrink', s._flex_shrink);
  if (s._flex_order != null) set(el, 'order', s._flex_order);
  if (s.align) set(el, 'textAlign', s.align);
  if (s.color) set(el, 'color', s.color);
  if (s.title_color) set(el, 'color', s.title_color);
  if (s.text_color) set(el, 'color', s.text_color);
  applyTypography(s, el);
  applyBorder(s, el);
  background(s, el);
  addClassNames(el, s._css_classes || s.css_classes);
  applyMotionFx(s, el);
  if (s.sticky === 'top') {
    el.style.position = 'sticky';
    el.style.top = unit(s.sticky_offset || 0);
  }
  applyCustomCss(node, el);
  return el;
}

function renderContainer(node) {
  const s = node.settings || {};
  const el = make('section', 'elementor-element elementor-element-' + node.id + ' e-con e-flex elementor-container', node);
  el.style.display = 'flex';
  el.style.flexDirection = s.flex_direction || 'column';
  el.style.alignItems = s.flex_align_items || 'stretch';
  if (s.content_width === 'boxed' && s.boxed_width) {
    el.style.width = '100%';
    el.style.maxWidth = unit(s.boxed_width);
    el.style.marginInline = 'auto';
  } else if (!s.content_width) el.style.width = '100%';
  (node.elements || []).forEach(child => {
    const rendered = render(child);
    if (rendered) el.append(rendered);
  });
  return el;
}
function renderImage(node) {
  const s = node.settings || {};
  const el = make('div', 'elementor-element elementor-widget elementor-widget-image', node);
  const image = document.createElement('img');
  image.src = s.image?.url || '';
  image.alt = s.image?.alt || '';
  image.loading = 'lazy';
  image.decoding = 'async';
  if (s.width) image.style.width = unit(s.width);
  if (s.height) image.style.height = unit(s.height);
  if (s.object_fit) image.style.objectFit = s.object_fit;
  if (s.object_position) image.style.objectPosition = s.object_position;
  if (s.image_border_radius) image.style.borderRadius = sides(s.image_border_radius);
  const link = s.link_to === 'custom' ? s.link?.url : '';
  if (link) {
    const a = document.createElement('a');
    a.href = link;
    if (s.link?.is_external) a.target = '_blank';
    if (s.link?.nofollow) a.rel = 'nofollow';
    a.append(image);
    el.append(a);
  } else el.append(image);
  return el;
}
function renderHeading(node) {
  const s = node.settings || {};
  const el = make('div', 'elementor-element elementor-widget elementor-widget-heading', node);
  const heading = document.createElement(/^h[1-6]$/.test(s.header_size) ? s.header_size : 'h2');
  heading.className = 'elementor-heading-title elementor-size-' + (s.size || 'default');
  heading.innerHTML = s.title || '';
  if (s.title_color) heading.style.color = s.title_color;
  applyTypography(s, heading);
  for (const [suffix, media] of [['_widescreen','wide'],['_laptop','laptop'],['_tablet','tablet'],['_mobile','mobile']]) {
    if (s['typography_font_size' + suffix]) cssVar(heading, '--e-' + media + '-font-size', unit(s['typography_font_size' + suffix]));
    if (s['typography_line_height' + suffix]) cssVar(heading, '--e-' + media + '-line-height', unit(s['typography_line_height' + suffix]));
    if (s['typography_letter_spacing' + suffix]) cssVar(heading, '--e-' + media + '-letter-spacing', unit(s['typography_letter_spacing' + suffix]));
  }
  el.append(heading);
  return el;
}
function renderText(node) {
  const s = node.settings || {};
  const el = make('div', 'elementor-element elementor-widget elementor-widget-text-editor', node);
  el.innerHTML = s.editor || '';
  return el;
}
function renderButton(node) {
  const s = node.settings || {};
  const el = make('div', 'elementor-element elementor-widget elementor-widget-button', node);
  const a = document.createElement('a');
  a.className = 'elementor-button elementor-button-link';
  a.href = s.link?.url || '#';
  if (s.link?.is_external) a.target = '_blank';
  if (s.link?.nofollow) a.rel = 'nofollow';
  if (s.button_background_color) a.style.backgroundColor = s.button_background_color;
  if (s.button_text_color) a.style.color = s.button_text_color;
  if (s.border_radius) a.style.borderRadius = sides(s.border_radius);
  if (s.text_padding) a.style.padding = sides(s.text_padding);
  applyTypography(s, a);
  const label = document.createElement('span');
  label.className = 'elementor-button-content-wrapper';
  if (s.selected_icon?.value?.url) {
    const icon = document.createElement('img');
    icon.className = 'elementor-button-icon';
    icon.src = s.selected_icon.value.url;
    icon.alt = '';
    label.append(icon);
  }
  const text = document.createElement('span');
  text.className = 'elementor-button-text';
  text.innerHTML = s.text || 'Saiba mais';
  label.append(text);
  a.append(label);
  el.append(a);
  return el;
}
function renderVideo(node) {
  const s = node.settings || {};
  const el = make('div', 'elementor-element elementor-widget elementor-widget-video', node);
  const url = s.youtube_url || s.vimeo_url || s.dailymotion_url || s.videopress_url || '';
  if (!url) return el;
  let src = url;
  if (s.youtube_url) {
    const id = (url.match(/[?&]v=([^&]+)/) || [])[1] || url.split('/').filter(Boolean).pop();
    src = 'https://www.youtube-nocookie.com/embed/' + id;
  } else if (s.vimeo_url) {
    const id = url.split('/').filter(Boolean).pop();
    src = 'https://player.vimeo.com/video/' + id;
  } else if (s.dailymotion_url) {
    const id = url.split('/').filter(Boolean).pop();
    src = 'https://www.dailymotion.com/embed/video/' + id;
  } else if (s.videopress_url) {
    src = url.replace('/v/', '/embed/');
  }
  const frame = document.createElement('iframe');
  frame.src = src;
  frame.title = 'Vídeo';
  frame.loading = 'lazy';
  frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  frame.allowFullscreen = true;
  el.append(frame);
  return el;
}
function renderIcon(node) {
  const s = node.settings || {};
  const el = make('div', 'elementor-element elementor-widget elementor-widget-icon', node);
  const url = s.selected_icon?.value?.url;
  if (url) {
    const img = document.createElement('img');
    img.src = url;
    img.alt = '';
    if (s.size) img.style.width = unit(s.size);
    if (s.size_mobile) cssVar(img, '--e-mobile-icon-size', unit(s.size_mobile));
    el.append(img);
  } else if (s.selected_icon?.value) {
    const i = document.createElement('i');
    i.className = s.selected_icon.value;
    el.append(i);
  }
  return el;
}
function renderCarousel(node) {
  const s = node.settings || {};
  const el = make('div', 'elementor-element elementor-widget elementor-image-carousel swiper', node);
  const track = document.createElement('div');
  track.className = 'elementor-image-carousel-wrapper carousel-track swiper-wrapper';
  const images = Array.isArray(s.carousel) ? s.carousel : [];
  const repeats = images.length > 1 ? [...images, ...images] : images;
  repeats.forEach(item => {
    const slide = document.createElement('div');
    slide.className = 'swiper-slide';
    const img = document.createElement('img');
    img.src = item.url || '';
    img.alt = item.alt || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    if (s.image_border_radius) img.style.borderRadius = sides(s.image_border_radius);
    slide.append(img);
    track.append(slide);
  });
  const duration = Number(s.speed || s.autoplay_speed || 45000);
  cssVar(el, '--carousel-duration', Math.max(12, duration / 1000) + 's');
  if (s.image_spacing_custom) cssVar(el, '--carousel-gap', unit(s.image_spacing_custom));
  if (s.image_spacing_custom_mobile) cssVar(el, '--e-mobile-carousel-gap', unit(s.image_spacing_custom_mobile));
  if (s.pause_on_hover === 'yes') el.classList.add('pause-on-hover');
  if (s.direction === 'rtl') track.classList.add('carousel-reverse');
  el.append(track);
  return el;
}
function renderAccordion(node) {
  const s = node.settings || {};
  const el = make('div', 'elementor-element elementor-widget elementor-widget-nested-accordion e-n-accordion', node);
  const items = s.items || s.tabs || [];
  const panels = node.elements || [];
  items.forEach((item, index) => {
    const details = document.createElement('details');
    details.className = 'e-n-accordion-item';
    if (index === 0 && (s.default_state === 'expanded' || s.default_state === 'open')) details.open = true;
    const summary = document.createElement('summary');
    summary.className = 'e-n-accordion-item-title';
    summary.innerHTML = item.item_title || item.tab_title || item.title || 'Detalhes';
    const icon = document.createElement('span');
    icon.className = 'e-n-accordion-item-title-icon';
    icon.innerHTML = '<span><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>';
    summary.append(icon);
    const body = document.createElement('div');
    body.className = 'e-n-accordion-item-content';
    const panel = panels[index];
    if (panel) {
      (panel.elements || []).forEach(child => {
        const rendered = render(child);
        if (rendered) body.append(rendered);
      });
    } else {
      body.innerHTML = item.tab_content || item.content || '';
    }
    details.append(summary, body);
    el.append(details);
  });
  return el;
}
function renderHtmlWidget(node) {
  const s = node.settings || {};
  const el = make('div', 'elementor-element elementor-widget elementor-widget-html', node);
  const template = document.createElement('template');
  template.innerHTML = s.html || '';
  template.content.querySelectorAll('script').forEach(script => {
    scriptsToRun.push({
      src: script.src || '',
      text: script.textContent || '',
      attrs: Array.from(script.attributes).filter(a => a.name !== 'src').map(a => [a.name, a.value])
    });
    script.remove();
  });
  template.content.querySelectorAll('style').forEach(styleNode => { styleNode.textContent = styleNode.textContent.replace(/"Plus Jakarta"/g, '"Plus Jakarta Sans"'); });
  template.content.querySelectorAll('link[rel="stylesheet"]').forEach(link => {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = link.href;
    document.head.append(css);
    link.remove();
  });
  el.append(template.content.cloneNode(true));
  return el;
}
function render(node) {
  if (!node) return null;
  if (node.elType === 'container') return renderContainer(node);
  const type = node.widgetType;
  const renderers = {
    image: renderImage,
    heading: renderHeading,
    'text-editor': renderText,
    button: renderButton,
    video: renderVideo,
    icon: renderIcon,
    'image-carousel': renderCarousel,
    'nested-accordion': renderAccordion,
    html: renderHtmlWidget
  };
  const renderer = renderers[type];
  if (renderer) return renderer(node);
  const el = make('div', 'elementor-element elementor-widget elementor-widget-' + (type || 'unknown'), node);
  (node.elements || []).forEach(child => {
    const rendered = render(child);
    if (rendered) el.append(rendered);
  });
  return el;
}
async function loadScript(src) {
  if (loadedScripts.has(src)) return;
  loadedScripts.add(src);
  await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = false;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}
async function executeHtmlScripts() {
  const originalAdd = document.addEventListener.bind(document);
  document.addEventListener = function(type, listener, options) {
    if (type === 'DOMContentLoaded' && document.readyState !== 'loading') {
      queueMicrotask(() => {
        if (typeof listener === 'function') listener.call(document, new Event('DOMContentLoaded'));
        else listener?.handleEvent?.(new Event('DOMContentLoaded'));
      });
      return;
    }
    return originalAdd(type, listener, options);
  };
  try {
    for (const item of scriptsToRun) {
      try {
        if (item.src) {
          await loadScript(item.src);
        } else if (item.text.trim()) {
          const script = document.createElement('script');
          item.attrs.forEach(([name, value]) => script.setAttribute(name, value));
          script.textContent = item.text;
          document.body.append(script);
          script.remove();
        }
      } catch (error) {
        console.warn('Script complementar não carregado; continuando os demais:', item.src || 'script inline', error);
      }
    }
  } finally {
    document.addEventListener = originalAdd;
  }
}
function initMotionFx() {
  if (!motionElements.length) return;
  let ticking = false;
  const update = () => {
    const viewport = window.innerHeight || 1;
    motionElements.forEach(el => {
      if (!el.isConnected) return;
      const rect = el.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const progress = Math.max(-1, Math.min(1, (viewport / 2 - center) / viewport));
      const fx = JSON.parse(el.dataset.motionFx || '{}');
      const x = fx.translateX ? progress * fx.translateX.speed * 100 * (fx.translateX.direction === 'negative' ? -1 : 1) : 0;
      const y = fx.translateY ? progress * fx.translateY.speed * 100 * (fx.translateY.direction === 'negative' ? -1 : 1) : 0;
      const rotate = fx.rotateZ ? progress * fx.rotateZ.speed * 100 * (fx.rotateZ.direction === 'negative' ? -1 : 1) : 0;
      const scale = fx.scale ? 1 + progress * fx.scale.speed * .04 : 1;
      const tilt = fx.tilt ? progress * fx.tilt.speed * 5 * (fx.tilt.direction === 'negative' ? -1 : 1) : 0;
      el.style.setProperty('--motion-transform', 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + rotate + 'deg) rotateY(' + tilt + 'deg) scale(' + scale + ')');
    });
    ticking = false;
  };
  const requestUpdate = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  requestUpdate();
}
async function start() {
  try {
    const response = await fetch('/LP%20FORJA.json');
    if (!response.ok) throw new Error('Não foi possível localizar LP FORJA.json');
    const data = await response.json();
    const root = document.createElement('main');
    root.className = 'elementor elementor-page elementor-page-' + (data.page_settings?.post_id || 'forja');
    root.style.backgroundColor = data.page_settings?.background_color || '#0C0911';
    if (data.page_settings?.custom_css) {
      const style = document.createElement('style');
      style.textContent = data.page_settings.custom_css;
      document.head.append(style);
    }
    (data.content || []).forEach(node => {
      const rendered = render(node);
      if (rendered) root.append(rendered);
    });
    app.replaceChildren(root);
    await executeHtmlScripts();
    initMotionFx();
    window.dispatchEvent(new Event('resize'));
  } catch (error) {
    app.innerHTML = '<p class="error">Não foi possível carregar a página original. Confira o arquivo JSON.</p>';
    console.error(error);
  }
}
start();

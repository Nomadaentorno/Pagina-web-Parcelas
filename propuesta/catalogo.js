const $ = id => document.getElementById(id);
const currency = value => '$' + value.toLocaleString('es-CL');
const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
const icons = {
  leaf: '<path d="M20 4c-2 1-3 2-6 2-6 0-10 3-10 8a6 6 0 0 0 6 6c6 0 10-5 10-16Z"/><path d="M3 21c2-5 6-8 11-10"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5 2 2 4-4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  sliders: '<path d="M4 7h7m4 0h5M4 17h3m4 0h9"/><circle cx="13" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  size: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m8 16 8-8m-5 0h5v5"/>',
  'arrow-right': '<path d="M5 12h14m-7-7 7 7-7 7"/>',
  'arrow-down': '<path d="M12 5v14m-7-7 7 7 7-7"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12 4 4L19 6"/>'
};
const icon = name => `<span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24">${icons[name]}</svg></span>`;
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[el.dataset.icon]}</svg>`; });
const whatsapp = message => `https://wa.me/56962492363?text=${encodeURIComponent(message)}`;
document.querySelectorAll('[data-contact]').forEach(a => a.href = whatsapp('Hola Diego, me gustaría conocer las parcelas disponibles y agendar una visita.'));
let region = '';
const regions = ['', 'Biobío', 'Ñuble', 'Maule', 'Los Lagos'];
const badgeClass = status => ({'Últimas parcelas':'last','Próximamente':'soon','Casa en venta':'house'}[status] || '');
function renderRegions() {
  $('regions').innerHTML = regions.map(r => `<button class="region ${r === region ? 'active' : ''}" data-region="${r}" aria-pressed="${r === region}">${r || 'Todas las regiones'} <span>${projects.filter(p => !r || p.region === r).length}</span></button>`).join('');
}
function render() {
  const query = normalize($('search').value.trim());
  const budget = $('budget').value;
  const list = projects.filter(p => (!region || p.region === region) && (!$('type').value || p.type === $('type').value) && (!$('status').value || p.status === $('status').value) && (!budget || (budget.endsWith('+') ? p.price > Number(budget.slice(0,-1)) : p.price <= Number(budget))) && normalize(`${p.name} ${p.town} ${p.region}`).includes(query));
  list.sort((a,b) => $('sort').value === 'name' ? a.name.localeCompare(b.name,'es') : $('sort').value === 'high' ? b.price-a.price : a.price-b.price);
  $('result-count').textContent = `${list.length} ${list.length === 1 ? 'propiedad' : 'propiedades'}`;
  $('empty').hidden = !!list.length;
  const activeFilters = ['type','status','budget'].filter(id => $(id).value).length;
  $('filters-count').hidden = !activeFilters;
  $('filters-count').textContent = activeFilters;
  $('clear-filters').hidden = !(activeFilters || region || query);
  $('project-grid').innerHTML = list.map((p,i) => `<article class="project-card"><button class="card-picture" data-detail="${p.slug}" aria-label="Ver ${p.name}"><img src="${p.cover}" alt="${p.name}" loading="${i<3?'eager':'lazy'}" decoding="async"><span class="badge ${badgeClass(p.status)}">${p.status}</span><span class="photo-arrow" aria-hidden="true">${icon('arrow-right')}</span></button><div class="card-body"><div class="location">${icon('pin')}${p.town}, ${p.region}</div><h3><button class="card-title" data-detail="${p.slug}">${p.name}</button></h3><div class="card-size">${icon('size')}${p.size}</div><p class="card-feature">${p.features[0]}</p><div class="card-bottom"><div class="price"><small>${p.type === 'casa' ? 'Precio' : 'Desde'}</small><strong>${currency(p.price)}</strong></div><button class="details-button" data-detail="${p.slug}">Ver ficha ${icon('arrow-right')}</button></div></div></article>`).join('');
}
$('regions').addEventListener('click', e => { const b = e.target.closest('[data-region]'); if (!b) return; region = b.dataset.region; renderRegions(); render(); });
['search','type','status','budget','sort'].forEach(id => $(id).addEventListener(id==='search'?'input':'change',render));
function resetFilters(){ region=''; ['search','type','status','budget'].forEach(id=>$(id).value=''); renderRegions(); render(); }
$('reset').addEventListener('click',resetFilters);
$('clear-filters').addEventListener('click',resetFilters);
$('toggle-filters').addEventListener('click',()=>{const open=$('filter-bar').classList.toggle('filters-open');$('toggle-filters').setAttribute('aria-expanded',String(open));});
let activeProject, photoIndex = 0;
const detail = $('detail'), viewer = $('viewer');
function openDetail(p) {
  activeProject=p; photoIndex=0;
  $('detail-content').innerHTML = `<div class="detail-gallery"><img class="detail-photo" id="detail-photo" src="${p.photos[0]}" alt="${p.name}">${p.photos.length>1 ? `<button class="icon-button gallery-prev" data-photo="-1" aria-label="Foto anterior">‹</button><button class="icon-button gallery-next" data-photo="1" aria-label="Foto siguiente">›</button><span class="photo-counter" id="photo-counter">1 / ${p.photos.length}</span>` : ''}</div><div class="detail-body"><div class="location">${icon('pin')}${p.town}, ${p.region} · ${p.status}</div><h2 id="detail-title">${p.name}</h2><p class="description">${p.description}</p><div class="detail-facts"><div class="price"><small>${p.type==='casa' ? 'Precio' : 'Precio desde'}</small><strong>${currency(p.price)}</strong></div><div class="card-size">${icon('size')}${p.size}</div></div><h3>Características</h3><ul class="features">${p.features.map(f=>`<li>${icon('check')}${f}</li>`).join('')}</ul><div class="payment"><strong>Forma de pago</strong>${p.payment}</div><div class="detail-actions"><a class="button primary" href="${whatsapp(`Hola Diego, me interesa ${p.name}. ¿Me puedes confirmar disponibilidad y valores para agendar una visita?`)}" target="_blank" rel="noopener">${icon('calendar')} Consultar con Diego</a>${p.plan || p.plans.length ? '<button class="button outline" id="open-plan">Ver masterplan</button>' : ''}<a class="button outline" href="${p.location}" target="_blank" rel="noopener">${icon('pin')} Ubicación</a><a class="button outline" href="${p.brochure}" target="_blank" rel="noopener">Ver Brochure</a></div><p class="detail-note">Valores, disponibilidad y condiciones de pago sujetos a confirmación con el asesor.</p><a class="source-link" href="${p.source}" target="_blank" rel="noopener">Ficha oficial de Soy Nativo ↗</a></div>`;
  detail.showModal(); detail.scrollTop=0;
}
$('project-grid').addEventListener('click',e=>{const b=e.target.closest('[data-detail]'); if(b) openDetail(projects.find(p=>p.slug===b.dataset.detail));});
$('hero-project').addEventListener('click',()=>openDetail(projects.find(p=>p.slug==='cumbres-de-yumbel-2')));
$('close-detail').addEventListener('click',()=>detail.close());
detail.addEventListener('click',e=>{
  if(e.target===detail) detail.close();
  const b=e.target.closest('[data-photo]');
  if(b) { photoIndex=(photoIndex+Number(b.dataset.photo)+activeProject.photos.length)%activeProject.photos.length; $('detail-photo').src=activeProject.photos[photoIndex]; $('photo-counter').textContent=`${photoIndex+1} / ${activeProject.photos.length}`; }
  if(e.target.closest('#open-plan')) openPlans();
});
const planKeys = {
  'cumbres-de-yumbel-2': ['cumbres-de-yumbel-ii'],
  'verde-praderas': ['verde-pradera-1','verde-pradera-2']
};
const codedPlans = new Set(['reserva-florida','hacienda-los-alamos','valle-san-alfonso']);
const planBrandGroup = {
  'aires-de-alerce':2,'altos-de-nahuelcura':2,'cumbres-de-yumbel-ii':2,'el-dorado':5,
  'estancia-victoria':2,'fundo-del-itata':2,'hacienda-los-alamos':2,'praderas-de-pemuco':56,
  'reserva-florida':9,'reserva-loma-clara':2,'riberas-de-antuco':5,'valle-san-alfonso':3,
  'valle-san-andres':2,'verde-pradera-1':8,'verde-pradera-2':4,'vive-riviera':2
};
const lotStates = { disponible: ['Disponible','#ffffff'], reservada: ['Reservada','#eaa905'], vendida: ['Vendida','#84b37b'], 'en modificacion': ['En modificación','url(#lot-modified)'] };
const svgNS = 'http://www.w3.org/2000/svg';
const svgTags = new Set('svg defs style g circle clipPath feComposite feFlood feGaussianBlur feOffset filter line path polygon polyline rect text textPath tspan'.split(' '));
let planIndex=0, scale=1, x=0, y=0, selectedLot=null, dragged=false, aspect=1;
const stage=$('plan-stage'), drawing=$('plan-drawing'), shadow=drawing.attachShadow({mode:'open'}), pointers=new Map();
function keysFor(p){return planKeys[p.slug] || [p.slug];}
function svgNode(name,attrs={}){const el=document.createElementNS(svgNS,name);Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,value));return el;}
function fitDrawing(){const w=Math.min(stage.clientWidth,stage.clientHeight*aspect);drawing.style.width=`${w}px`;drawing.style.height=`${w/aspect}px`;transform();}
function transform(){
  const limitX=Math.max(0,(drawing.clientWidth*scale-stage.clientWidth)/2),limitY=Math.max(0,(drawing.clientHeight*scale-stage.clientHeight)/2);
  x=Math.max(-limitX,Math.min(limitX,x));y=Math.max(-limitY,Math.min(limitY,y));
  drawing.style.transform=`translate(${x}px,${y}px) scale(${scale})`; $('zoom-reset').textContent=`${Math.round(scale*100)}%`;
  $('zoom-out').disabled=scale<=1;$('zoom-in').disabled=scale>=6;
}
function zoom(value,cx=stage.clientWidth/2,cy=stage.clientHeight/2){const next=Math.max(1,Math.min(6,value));const ratio=next/scale;x=(x-(cx-stage.clientWidth/2))*ratio+(cx-stage.clientWidth/2);y=(y-(cy-stage.clientHeight/2))*ratio+(cy-stage.clientHeight/2);scale=next;transform();}
function resetZoom(){scale=1;x=y=0;transform();}
function closeLot(){if(selectedLot)selectedLot.classList.remove('selected-lot');selectedLot=null;$('lot-detail').hidden=true;}
function selectLot(el){
  closeLot();selectedLot=el;el.classList.add('selected-lot');
  const key=keysFor(activeProject)[planIndex], status=el.dataset.lotState, info=officialPlans.states._d?.[key]?.[el.dataset.lot] || {};
  const title=document.createElement('h3');title.textContent=`Parcela ${el.dataset.lotLabel}`;
  const badge=document.createElement('p');badge.className='lot-state';badge.textContent=lotStates[status][0];
  const content=$('lot-content');content.replaceChildren(title,badge);
  if(status==='vendida'){
    const note=document.createElement('p');note.textContent='Esta parcela figura como vendida.';content.append(note);
  }else{
    const rows=[['Superficie',info.sup?`${Number(info.sup).toLocaleString('es-CL')} m²`:null],['Precio contado',info.con?currency(Number(info.con)):null],['Crédito directo',info.cre?currency(Number(info.cre)):null],['Pie',info.pie?currency(Number(info.pie)):null],['Cuotas',info.cuo?`Hasta ${info.cuo}`:null]];
    for(const [label,value] of rows){if(!value)continue;const row=document.createElement('div');row.className='lot-row';const l=document.createElement('span'),v=document.createElement('strong');l.textContent=label;v.textContent=value;row.append(l,v);content.append(row);}
    const action=document.createElement('a');action.className='button primary';action.textContent='Consultar con Diego';action.target='_blank';action.rel='noopener';action.href=whatsapp(`Hola Diego, me interesa la parcela ${el.dataset.lotLabel} de ${activeProject.name}${keysFor(activeProject).length>1?` (etapa ${planIndex+1})`:''}. ¿Me confirmas disponibilidad y precio?`);content.append(action);
  }
  $('lot-detail').hidden=false;
}
function showPlan(index){
  const keys=keysFor(activeProject);planIndex=(index+keys.length)%keys.length;
  const key=keys[planIndex], raw=officialPlans.artwork[key];closeLot();
  const parsed=new DOMParser().parseFromString(raw,'image/svg+xml');
  const svg=parsed.documentElement;
  if(svg.localName!=='svg')throw new Error(`Plano no válido: ${key}`);
  // Only static SVG drawing elements are allowed. Isolate the artwork's classes.
  for(const el of [...svg.querySelectorAll('*')]){
    if(!svgTags.has(el.localName)){el.remove();continue;}
    for(const attr of [...el.attributes])if(/^on/i.test(attr.name)||(/href$/i.test(attr.name)&&!attr.value.startsWith('#')))el.removeAttribute(attr.name);
    if(el.localName==='style'&&(/@import|url\(\s*['"]?(?!#)/i.test(el.textContent)))el.remove();
  }
  svg.removeAttribute('width');svg.removeAttribute('height');
  if(key==='praderas-de-pemuco')svg.setAttribute('viewBox','-48 -46 1080.1 1077.74');
  const box=svg.getAttribute('viewBox').trim().split(/\s+/).map(Number);aspect=box[2]/box[3];
  svg.setAttribute('width','100%');svg.setAttribute('height','100%');svg.setAttribute('aria-label',`Masterplan de ${activeProject.name}`);
  const defs=svg.querySelector('defs')||svg.insertBefore(svgNode('defs'),svg.firstChild);
  const pattern=svgNode('pattern',{id:'lot-modified',width:14,height:14,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'});pattern.append(svgNode('rect',{width:14,height:14,fill:'#fff'}),svgNode('rect',{width:6,height:14,fill:'#f2b084'}));defs.append(pattern);
  const layer=svg.querySelector('[id="Modificación"]') || (key==='aires-de-alerce'?svg.querySelector('[id="Capa_4"]'):null);
  const states=officialPlans.states[key];
  if(!layer||!states)throw new Error(`Faltan datos del plano ${key}`);
  for(const el of layer.querySelectorAll('polygon,polyline,path,rect,circle,ellipse')){
    const rawId=el.getAttribute('data-name')||el.id;if(!rawId)continue;
    const label=rawId.replace(/_x([0-9a-f]{2})_/gi,(_,h)=>String.fromCharCode(parseInt(h,16))).replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'');
    const lot=codedPlans.has(key)?label.toUpperCase().replace(/[^A-Z0-9Ñ]/g,''):String(Number(label.match(/\d+/)?.[0]));
    if(!lot||lot==='NaN')continue;
    const status=Object.hasOwn(lotStates,states[lot])?states[lot]:'vendida';
    el.style.setProperty('fill',lotStates[status][1],'important');el.dataset.lot=lot;el.dataset.lotLabel=label;el.dataset.lotState=status;el.setAttribute('tabindex','0');el.setAttribute('role','button');el.setAttribute('aria-label',`Parcela ${label}, ${lotStates[status][0]}`);
  }
  const style=document.createElement('style');style.textContent='svg{display:block;width:100%;height:100%;pointer-events:none} svg text,svg tspan{font-weight:700!important;font-family:Arial,Helvetica,sans-serif!important} svg [data-lot]{pointer-events:auto;cursor:pointer} svg [data-lot]:hover,svg [data-lot]:focus-visible,svg .selected-lot{stroke:#173f27!important;stroke-width:3px!important;outline:none}';
  shadow.replaceChildren(style,document.importNode(svg,true));
  // Hide the shared footer logo in the viewer, leaving the original files and
  // the official source link on the property detail intact.
  const mark=shadow.querySelectorAll('g')[planBrandGroup[key]];
  if(mark&&!mark.id&&mark.children.length===4){
    const bounds=mark.getBBox();
    if(Math.abs(bounds.width-196)<2&&Math.abs(bounds.height-115)<2&&bounds.x>750&&bounds.y>800)mark.style.display='none';
  }
  $('plan-modes').innerHTML=keys.map((_,i)=>`<button type="button" data-plan-index="${i}" aria-pressed="${i===planIndex}">${keys.length>1?`Etapa ${i+1}`:'Masterplan'}</button>`).join('');
  $('plan-modes').hidden=keys.length<2;
  resetZoom();fitDrawing();
}
function openPlans(){
  $('viewer-title').textContent=activeProject.name;
  $('plan-contact').href=whatsapp(`Hola Diego, estoy revisando el masterplan de ${activeProject.name}. ¿Me puedes confirmar los lotes disponibles?`);
  $('plan-date').textContent=`Disponibilidad consultada el ${new Date(officialPlans.capturedAt).toLocaleDateString('es-CL',{day:'numeric',month:'short',year:'numeric'})}. Confirma con Diego.`;
  viewer.showModal();
  showPlan(0);
}
$('plan-modes').addEventListener('click',e=>{const b=e.target.closest('[data-plan-index]');if(b)showPlan(Number(b.dataset.planIndex));});
$('close-lot').addEventListener('click',closeLot);
$('zoom-in').addEventListener('click',()=>zoom(scale*1.3));$('zoom-out').addEventListener('click',()=>zoom(scale/1.3));$('zoom-reset').addEventListener('click',resetZoom);$('close-viewer').addEventListener('click',()=>viewer.close());viewer.addEventListener('close',()=>{pointers.clear();closeLot();shadow.replaceChildren();});
stage.addEventListener('wheel',e=>{e.preventDefault();const rect=stage.getBoundingClientRect();zoom(scale*Math.exp(-e.deltaY*.002),e.clientX-rect.left,e.clientY-rect.top);},{passive:false});
stage.addEventListener('pointerdown',e=>{if(e.button!==0)return;if(!pointers.size)dragged=false;else dragged=true;stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,lot:e.composedPath().find(el=>el.dataset?.lot)});});
stage.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const old=pointers.get(e.pointerId);const next={...old,x:e.clientX,y:e.clientY};if(Math.hypot(next.x-old.startX,next.y-old.startY)>5)dragged=true;if(pointers.size===2){const other=[...pointers.entries()].find(([id])=>id!==e.pointerId)[1];const oldDistance=Math.hypot(old.x-other.x,old.y-other.y);const newDistance=Math.hypot(next.x-other.x,next.y-other.y);const rect=stage.getBoundingClientRect();if(oldDistance>0)zoom(scale*newDistance/oldDistance,(next.x+other.x)/2-rect.left,(next.y+other.y)/2-rect.top);}else if(pointers.size===1&&dragged){x+=next.x-old.x;y+=next.y-old.y;transform();}pointers.set(e.pointerId,next);});
stage.addEventListener('pointerup',e=>{const point=pointers.get(e.pointerId);if(point&&!dragged&&pointers.size===1&&point.lot)selectLot(point.lot);pointers.delete(e.pointerId);});
['pointercancel','lostpointercapture'].forEach(event=>stage.addEventListener(event,e=>pointers.delete(e.pointerId)));
shadow.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset?.lot){e.preventDefault();selectLot(e.target);}});
viewer.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('lot-detail').hidden){e.preventDefault();closeLot();return;}if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(scale>1){if(e.key==='ArrowUp')y+=60;if(e.key==='ArrowDown')y-=60;if(e.key==='ArrowLeft')x+=60;if(e.key==='ArrowRight')x-=60;transform();}else if(e.key==='ArrowLeft'||e.key==='ArrowRight')showPlan(planIndex+(e.key==='ArrowLeft'?-1:1));}else if(e.key==='+')zoom(scale*1.3);else if(e.key==='-')zoom(scale/1.3);});
window.addEventListener('resize',()=>{if(viewer.open)fitDrawing();});
renderRegions();render();

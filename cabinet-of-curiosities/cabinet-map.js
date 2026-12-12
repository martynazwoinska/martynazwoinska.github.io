(() => {
  'use strict';
  // Approved drawer map is available on the normal Cabinet URL.
  const places = window.CABINET_MAP_PLACES;
  const scene = document.getElementById('scene-upper') || document.getElementById('scene-space');
  if (!places?.length || !scene) return;
  const drawer = document.createElement('button');
  drawer.type = 'button'; drawer.className = 'map-drawer'; drawer.id = 'map-drawer';
  drawer.setAttribute('aria-label', 'Open the chocolate map of Uppsala');
  drawer.setAttribute('aria-haspopup', 'dialog'); drawer.setAttribute('aria-controls', 'chocolate-map-dialog');
  drawer.setAttribute('aria-expanded', 'false');
  drawer.innerHTML = '<img class="map-drawer-paper" src="assets/uppsala-map-corner-v110.svg" width="180" height="100" alt="" aria-hidden="true">';
  scene.append(drawer);
  const movingDrawer=document.createElement('div');
  movingDrawer.className='map-drawer-motion';movingDrawer.setAttribute('aria-hidden','true');
  movingDrawer.innerHTML='<div class="map-drawer-cavity"></div><div class="map-drawer-front"></div>';
  scene.append(movingDrawer);
  const dialog = document.createElement('dialog');
  dialog.id = 'chocolate-map-dialog'; dialog.className = 'chocolate-map-dialog';
  dialog.setAttribute('aria-labelledby', 'chocolate-map-title');
  dialog.innerHTML = `
    <div class="map-heading"><h2 id="chocolate-map-title">Chocolate maps</h2><button type="button" class="map-close" autofocus>Close</button></div>
    <details class="map-about">
      <summary>How I choose the chocolate</summary>
      <p class="map-disclaimer map-introduction">A personal guide to chocolate in Uppsala and online, with a focus on bean-to-bar and tree-to-bar producers. Bean-to-bar makers turn cocoa beans into chocolate. Tree-to-bar producers also grow the cacao. Others work with couverture, chocolate already made by another producer, which they temper, mould or combine with other ingredients.</p>
      <p class="map-disclaimer map-introduction">While I focus on bean-to-bar and tree-to-bar brands, I occasionally include others that use high-quality couverture but not those using standard industrial couverture. Some brands use different approaches across their range: Malmö Chokladfabrik, for example, makes some products bean-to-bar (their craft range) and others with chocolate made by other producers.</p>
    </details>
    <div class="map-groups" role="group" aria-label="Shop categories"><button type="button" data-group="uppsala" aria-pressed="true">In Uppsala</button><button type="button" data-group="online" aria-pressed="false">Online shops</button><button type="button" data-group="makers" aria-pressed="false">Swedish makers</button></div>
    <div class="map-groups map-regions" role="group" aria-label="Online shop regions" hidden><button type="button" data-region="all" aria-pressed="false">All regions</button><button type="button" data-region="sweden" aria-pressed="true">Sweden</button><button type="button" data-region="nordics" aria-pressed="false">Other Nordics</button><button type="button" data-region="europe" aria-pressed="false">Rest of Europe</button></div>
    <div class="map-picker">
      <div class="map-brand">
        <label for="map-brand">Find a brand</label>
        <div class="map-brand-controls">
          <select id="map-brand" class="map-select"></select>
          <button type="button" class="map-clear" hidden>Clear</button>
        </div>
      </div>
      <div class="map-choice">
        <label for="map-select"><span class="map-choice-label">Choose a shop</span><span class="map-count" role="status"></span></label>
        <select id="map-select" class="map-select"></select>
      </div>
    </div>
    <p class="map-disclaimer map-makers-credit" hidden>With thanks to <a href="https://www.chokladakademien.org/hantverkschoklad2/" target="_blank" rel="noopener noreferrer">Chokladakademien</a> for the maker directory.</p>
    <div class="map-layout"><div class="map-canvas"><div class="map-frame"></div><p class="map-attribution">Map and coordinates © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a> <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener noreferrer">ODbL</a></p></div>
    <div class="map-maker-canvas" hidden><div class="map-frame map-maker-frame"></div><p class="map-attribution">Map and coordinates © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a> <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener noreferrer">ODbL</a></p><p class="map-disclaimer">Pins show towns or areas, not exact factory addresses.</p></div>
    <section class="map-details" aria-label="Selected shop">
      <h3 class="map-place-name"></h3>
      <p class="map-address"></p>
      <p class="map-maker-town" hidden></p>
      <p class="map-selection"></p>
      <p class="map-caution" hidden></p>
      <div class="map-links"></div>
      <p class="map-discovery" hidden></p>
      <button type="button" class="map-shelf" aria-haspopup="dialog" aria-controls="map-photo-dialog" hidden>
        <img alt="">
        <span><span class="map-photo-link">View photo</span><time></time></span>
      </button>
    </section></div>`;
  document.querySelector('main').append(dialog);
  const $ = s => dialog.querySelector(s);
  const select = $('#map-select');
  const shelf = $('.map-shelf');
  const viewer = document.createElement('dialog');
  viewer.id = 'map-photo-dialog';
  viewer.setAttribute('aria-labelledby', 'map-photo-title');
  viewer.innerHTML = `
    <div class="map-photo-heading">
      <div><h2 id="map-photo-title"></h2><time></time></div>
      <button type="button" class="map-photo-zoom" aria-controls="map-photo-view">Zoom in</button>
      <button type="button" class="map-close" autofocus>Close</button>
    </div>
    <div id="map-photo-view" tabindex="0" role="region" aria-labelledby="map-photo-title"><img alt=""></div>`;
  dialog.after(viewer);
  const photoView = viewer.querySelector('#map-photo-view');
  const fullImage = photoView.querySelector('img');
  const zoom = viewer.querySelector('.map-photo-zoom');
  const photoDate = new Intl.DateTimeFormat('en-GB', { day:'numeric', month:'long', year:'numeric', timeZone:'UTC' });

  function showShelf(photo) {
    shelf.hidden = !photo;
    if (!photo) return;
    const thumb = shelf.querySelector('img');
    thumb.width = photo.width;
    thumb.height = photo.height;
    thumb.src = 'assets/shop-shelves/'+photo.file+'-small.webp';
    const date = shelf.querySelector('time');
    date.dateTime = photo.date;
    date.textContent = photoDate.format(new Date(photo.date));
  }
  function setZoom(enlarged, x = .5, y = 0) {
    photoView.classList.toggle('is-enlarged', enlarged);
    zoom.textContent = enlarged ? 'Zoom out' : 'Zoom in';
    photoView.scrollLeft = enlarged ? x*photoView.scrollWidth - photoView.clientWidth/2 : 0;
    photoView.scrollTop = enlarged ? y*photoView.scrollHeight - photoView.clientHeight/2 : 0;
  }
  shelf.addEventListener('click', () => {
    const photo = current.photo;
    viewer.querySelector('h2').textContent = current.name;
    const date = viewer.querySelector('time');
    date.dateTime = photo.date;
    date.textContent = shelf.querySelector('time').textContent;
    fullImage.alt = photo.alt;
    fullImage.width = photo.width;
    fullImage.height = photo.height;
    fullImage.src = 'assets/shop-shelves/'+photo.file+'.webp';
    viewer.showModal();
    setZoom(false);
  });
  zoom.addEventListener('click', () => setZoom(!photoView.classList.contains('is-enlarged')));
  fullImage.addEventListener('click', event => {
    const r = fullImage.getBoundingClientRect();
    setZoom(!photoView.classList.contains('is-enlarged'), (event.clientX-r.left)/r.width, (event.clientY-r.top)/r.height);
  });
  viewer.querySelector('.map-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => {
    fullImage.removeAttribute('src');
    if (dialog.open) shelf.focus({preventScroll:true});
  });

  const physical = places.filter(p=>p.group==='uppsala');
  const shopMap = window.createCabinetShopMap($('.map-frame'), physical, id=>{
    select.value = id;
    showPlace();
  }, {revealSelection:true, onShowAll:()=>findBrand('')});
  const makerLocations = window.CABINET_MAKER_LOCATIONS || {};
  const makers = places.filter(p=>p.group==='makers').sort((a,b)=>a.name.localeCompare(b.name,'sv'));
  const mappedMakers = makers.filter(p=>makerLocations[p.id]).map((p,i)=>({...p,...makerLocations[p.id],number:i+1}));
  const makerMap = window.createCabinetShopMap($('.map-maker-frame'),mappedMakers,id=>{select.value=id;showPlace();}, {
    minZoom:3, maxZoom:10, padding:{x:72,y:120}, revealSelection:true, clusters:true,
    fitLabel:'All makers', label:'Map of Swedish chocolate makers. Pins show towns or areas. Use arrow keys to pan, plus and minus to zoom.'
  });
  let current = places[0]; let group = 'uppsala'; let region = 'all';
  const remembered = {};
  const selectionKey = () => group === 'online' ? 'online:'+region : group;
  const brandFilter = $('#map-brand');
  const clearBrand = $('.map-clear');
  const online = places.filter(p=>p.group === 'online' || (p.onlineName && p.shop));
  const names = new Map([
    ['Auro','Auro Chocolate'], ['Baiani','Baianí'], ['Dandelion','Dandelion Chocolate'],
    ['Fu Wan','Fu Wan Chocolate'], ['Höganäs','Höganäs Chocolate'], ['Latitude','Latitude Craft Chocolate'],
    ['Pure Chocolate','PURE Chocolate'], ['Ritual','Ritual Chocolate']
  ]);
  const brandName = name => names.get(name) || name;
  const shopBrands = (place, channel) => channel === 'online' ? (place.onlineBrands ?? place.brands) : place.brands;
  const shopsFor = channel => channel === 'online' ? online : physical;
  let brand = '';
  function matches(place) {
    return !brand || shopBrands(place, group)?.some(name=>brandName(name) === brand);
  }
  function updateBrandFilter() {
    const brands = new Set(shopsFor(group).flatMap(p=>shopBrands(p, group) || []).map(brandName));
    // Keep an active search when moving between the shelves and the webshops.
    if (brand) brands.add(brand);
    const sorted = [...brands].sort((a,b)=>a.localeCompare(b,'sv'));
    brandFilter.replaceChildren(new Option('All brands',''), ...sorted.map(b=>new Option(b,b)));
    brandFilter.value = brand;
    clearBrand.hidden = !brand;
  }
  function findBrand(value) {
    brand = value;
    if (group === 'online' && value) region = 'all';
    setGroup(group);
  }
  brandFilter.addEventListener('change', () => findBrand(brandFilter.value));
  clearBrand.addEventListener('click', () => {
    findBrand('');
    brandFilter.focus({preventScroll:true});
  });
  function showBrands() {
    const selection = $('.map-selection');
    const brands = shopBrands(current, group);
    selection.replaceChildren();
    if (brands?.length) {
      const label = document.createElement('strong');
      label.textContent = group === 'online' ? 'Online' : current.catalogueOnly ? 'Shop catalogue' : 'In store';
      selection.append(label, ' ');
      brands.forEach((name, i) => {
        if (i) selection.append(', ');
        if (brandName(name) === brand) {
          const match = document.createElement('mark');
          match.textContent = name;
          selection.append(match);
        } else selection.append(name);
      });
      selection.append('.');
    } else selection.textContent = current.selection || '';
    selection.hidden = !selection.textContent;
  }

  function link(label, url) {
    const a = document.createElement('a'); a.textContent = label; a.href = url;
    a.target = '_blank'; a.rel = 'noopener noreferrer'; $('.map-links').append(a);
  }
  function showPlace() {
    current = places.find(p => p.id === select.value);
    remembered[selectionKey()] = current.id;
    $('.map-place-name').textContent = group === 'online' ? (current.onlineName || current.name) : current.name;
    $('.map-address').textContent = group === 'uppsala' ? current.address : (group === 'online' ? (current.country || 'Sweden') : current.makerType);
    const makerTown = group === 'makers' ? makerLocations[current.id]?.town : '';
    $('.map-maker-town').textContent = makerTown || '';
    $('.map-maker-town').hidden = !makerTown;
    showBrands();
    const inStore = group === 'uppsala';
    $('.map-discovery').textContent = inStore ? (current.discovery || '') : '';
    $('.map-discovery').hidden = !$('.map-discovery').textContent;
    showShelf(inStore && current.photo);
    $('.map-caution').hidden = !current.publicNote; $('.map-caution').textContent = current.publicNote || '';
    $('.map-links').replaceChildren(); link(current.urlLabel || 'Website', current.url);
    if (group !== 'makers') {
      if (current.shop && current.shop !== current.url) link('Shop online', current.shop);
      if (current.catalogue && current.catalogue !== current.shop && current.catalogue !== current.url) link('Product details', current.catalogue);
      if (current.process) link('How it is made', current.process);
      if (current.terms) link('Delivery information', current.terms);
      if (current.addressSource) link('Address source', current.addressSource);
    }
    if (group === 'uppsala' && current.node) {
      link('Open location', `https://www.openstreetmap.org/node/${current.node}`);
      shopMap.select(current.id);
    }
    if (group === 'makers') makerMap.select(current.id);
  }
  function setGroup(next) {
    const previous = dialog.open ? select.value : '';
    const changedGroup = group !== next;
    group = next;
    const isMaker = group === 'makers';
    const isOnline = group === 'online';
    if (isOnline && changedGroup && brand) region = 'all';
    dialog.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.group === group)));
    $('.map-canvas').hidden = group !== 'uppsala';
    $('.map-layout').classList.toggle('is-online', isOnline);
    $('.map-maker-canvas').hidden = !isMaker;
    $('.map-brand').hidden = isMaker;
    $('.map-choice-label').textContent = isMaker ? 'Choose a maker' : 'Choose a shop';
    $('.map-details').setAttribute('aria-label', isMaker ? 'Selected maker' : 'Selected shop');
    $('.map-makers-credit').hidden = !isMaker;
    $('.map-regions').hidden = !isOnline;
    if (!isMaker) updateBrandFilter();
    const available = isMaker ? makers : shopsFor(group).filter(matches);
    const inRegion = (p, key) => key === 'all' || (p.region || 'sweden') === key;
    if (isOnline) {
      dialog.querySelectorAll('[data-region]').forEach(b=>{
        b.setAttribute('aria-pressed', String(b.dataset.region === region));
        b.disabled = !available.some(p=>inRegion(p, b.dataset.region));
      });
    }
    const choices = isOnline ? available.filter(p=>inRegion(p,region)) : available;
    const name = p => isOnline ? (p.onlineName || p.name) : p.name;
    if (isOnline) choices.sort((a,b)=>name(a).localeCompare(name(b),'sv'));
    const number = p => isMaker ? mappedMakers.find(m=>m.id===p.id)?.number : physical.indexOf(p)+1;
    select.replaceChildren(...choices.map(p=>new Option(isOnline ? name(p) : ((number(p) || '')+' '+p.name).trim(), p.id)));
    select.disabled = !choices.length;
    $('.map-count').textContent = isMaker || !brand ? '' : choices.length === 1 ? '1 shop' : choices.length + ' shops';
    $('.map-layout').hidden = !choices.length;
    if (group === 'uppsala') shopMap.filter(brand ? new Set(choices.map(p=>p.id)) : null);
    if (!choices.length) {
      select.add(new Option('No matching shops',''));
      shopMap.hide();
      makerMap.hide();
      return;
    }
    // When possible, keep the same shop while comparing shelf and online ranges.
    const preferred = changedGroup && choices.some(p=>p.id===previous) ? previous : remembered[selectionKey()];
    if (choices.some(p=>p.id===preferred)) select.value = preferred;
    else if (choices.some(p=>p.id===previous)) select.value = previous;
    showPlace();
    if (dialog.open && group === 'uppsala') shopMap.show(); else shopMap.hide();
    if (dialog.open && isMaker) makerMap.show(); else makerMap.hide();
  }
  let opening=false, timer=0, stopSound=()=>{};
  let mapTrigger = drawer;
  function resetDrawer() {
    clearTimeout(timer);opening=false;stopSound();stopSound=()=>{};
    scene.classList.remove('map-drawer-opening');drawer.removeAttribute('aria-busy');
    drawer.setAttribute('aria-expanded','false');
  }
  function reveal() {
    opening=false;drawer.removeAttribute('aria-busy');setGroup(group);dialog.showModal();
    dialog.scrollTop = 0;
    drawer.setAttribute('aria-expanded','true');$('.map-close').focus();
    if(group==='uppsala' && !select.disabled)shopMap.show();
    if(group==='makers')makerMap.show();
  }
  function creak() {
    // Quiet, original friction sound. Created only inside the initiating click.
    const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return ()=>{};
    let context;
    try {
      context=new Audio();let cancelled=false;
      const start=()=>{
        if(cancelled||!opening){context.close().catch(()=>{});return;}
        const time=context.currentTime, length=.76, buffer=context.createBuffer(1,context.sampleRate*length,context.sampleRate), values=buffer.getChannelData(0);
        let smooth=0;
        for(let i=0;i<values.length;i++){smooth=.8*smooth+.2*(Math.random()*2-1);values[i]=smooth;}
        const source=context.createBufferSource();source.buffer=buffer;
        const filter=context.createBiquadFilter();filter.type='bandpass';filter.Q.value=6;
        filter.frequency.setValueAtTime(420,time);filter.frequency.exponentialRampToValueAtTime(190,time+.55);filter.frequency.linearRampToValueAtTime(280,time+.7);
        const gain=context.createGain();gain.gain.setValueAtTime(0,time);
        for(const [t,v] of [[.04,.13],[.13,.025],[.23,.12],[.36,.035],[.47,.1],[.64,.02],[.76,0]])gain.gain.linearRampToValueAtTime(v,time+t);
        source.connect(filter).connect(gain).connect(context.destination);source.start(time);source.stop(time+length);
        source.onended=()=>context.close().catch(()=>{});
      };
      if(context.state==='running')start();else context.resume().then(start).catch(()=>{});
      return ()=>{cancelled=true;if(context.state!=='closed')context.close().catch(()=>{});};
    } catch(_){if(context&&context.state!=='closed')context.close().catch(()=>{});return ()=>{};}
  }
  drawer.addEventListener('click', () => {
    if(opening||dialog.open)return;
    mapTrigger = drawer;
    group = 'uppsala';
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){reveal();return;}
    opening=true;drawer.setAttribute('aria-busy','true');scene.classList.add('map-drawer-opening');
    stopSound=creak();timer=setTimeout(reveal,940);
  });
  drawer.addEventListener('pointerdown',e=>e.stopPropagation());
  document.querySelectorAll('[data-open-chocolate-map]').forEach(button => {
    button.addEventListener('click', () => {
      if (dialog.open) return;
      resetDrawer();
      mapTrigger = button;
      group = button.dataset.openChocolateMap === 'makers' ? 'makers' : 'uppsala';
      reveal();
    });
  });
  $('.map-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close', () => {
    shopMap.hide();
    makerMap.hide();
    resetDrawer();
    $('.map-about').open = false;
    brand = '';
    region = 'all';
    const fallback = document.querySelector('#portrait-collection [data-open-chocolate-map="uppsala"]');
    const trigger = mapTrigger.getClientRects().length ? mapTrigger : (fallback?.getClientRects().length ? fallback : drawer);
    trigger.focus({preventScroll:true});
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opening){e.preventDefault();resetDrawer();drawer.focus({preventScroll:true});}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&opening)resetDrawer();});
  window.addEventListener('pagehide',resetDrawer);
  document.getElementById('scene-reset')?.addEventListener('click',()=>{if(opening)resetDrawer();});
  dialog.querySelectorAll('[data-group]').forEach(b=>b.addEventListener('click',()=>setGroup(b.dataset.group)));
  dialog.querySelectorAll('[data-region]').forEach(b=>b.addEventListener('click',()=>{region=b.dataset.region;setGroup('online');}));
  select.addEventListener('change',showPlace);
})();

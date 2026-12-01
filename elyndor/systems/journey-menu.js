// A shared shell for the journey screens. Existing renderers still own the
// atlas, settings controls and gameplay actions.
const journeyMenuLabels = {map:'World Map', journal:'Journal', inventory:'Inventory', party:'Party', equipment:'Equipment', settings:'Settings'};
const journeyMenuPages = new Set([...primaryTabs26, 'abilities', 'guide', 'bestiary', 'requests']);
const journeyMenuFocusAttributes = ['id', 'data-tab', 'data-select', 'data-slot26', 'data-candidate26', 'data-inspect27',
  'data-use', 'data-equip', 'data-category', 'data-journal26', 'data-quest26', 'data-journey-request',
  'data-journey-track', 'data-journey-join', 'data-journey-fitting', 'data-party-swap96', 'data-party-out96', 'data-journey-items'];
let journeyMenuInput = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keyboard';

function journeyParentTab(tab) {
  if (tab === 'abilities') return 'party';
  if (['guide', 'bestiary', 'requests'].includes(tab)) return 'journal';
  return tab;
}

function journeyMenuClock() {
  const total = Math.max(0, Math.floor(Number(state.elapsed) || 0));
  return [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60].map(n => String(n).padStart(2,'0')).join(':');
}

function journeyMenuHeader() {
  const coin = $('#menu-gold span:last-child') ?? $('#menu-gold');
  coin.textContent = state.gold.toLocaleString();
  $('#menu-playtime').textContent = journeyMenuClock();
}

function journeyFocusSnapshot(root) {
  const target = document.activeElement;
  if (!root.contains(target)) return null;
  const field = journeyMenuFocusAttributes.find(attribute => target.hasAttribute(attribute));
  if (!field) return null;
  const selector = '[' + field + '="' + CSS.escape(target.getAttribute(field)) + '"]';
  return [selector, [...root.querySelectorAll(selector)].indexOf(target)];
}

function journeyFocus(target) {
  if (!target?.getClientRects().length || target.matches(':disabled')) return false;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'nearest', inline:'nearest'});
  return true;
}

function openJourneyHelp() {
  if (battle) return;
  if (menu?.tab !== 'journal') openMenu('journal');
  if (menu?.tab === 'journal') {
    menu.journal26 = 'help';
    renderMenu();
    journeyFocus($('[data-journal26="help"]'));
  }
}

function journeyMenuBack() {
  if (menu.tab === 'map' && menu.mapScale === 'local') {
    openMenu('map');
  } else if (journeyParentTab(menu.tab) !== menu.tab) {
    openMenu(journeyParentTab(menu.tab));
  } else closeMenu();
}

function journeyMenuPrompts() {
  const footer = $('.menu-shell.journey-menu226 .journey-prompts226');
  if (!footer) return;
  const controller = journeyMenuInput === 'controller';
  const touch = journeyMenuInput === 'touch';
  footer.dataset.input = journeyMenuInput;
  footer.closest('.journey-menu226').dataset.journeyInput = journeyMenuInput;
  const resumeKey = $('#journey-resume226 kbd');
  if (resumeKey) resumeKey.textContent = controller ? '☰' : 'Esc';
  footer.innerHTML = (touch ? '' : '<span><kbd>' + (controller ? 'D-pad' : '↑ ↓ ← →') + '</kbd> Select</span>' +
    '<span><kbd>' + (controller ? 'A' : 'Enter') + '</kbd> Confirm</span>') +
    '<button type="button" data-journey-back><kbd>' + (controller ? 'B' : 'Esc') + '</kbd> Back</button>' +
    (battle ? '' : '<button type="button" data-journey-help><kbd>' + (controller ? 'Y' : '?') + '</kbd> Help</button>');
}

function journeySetInput(kind) {
  if (kind === journeyMenuInput) return;
  journeyMenuInput = kind;
  journeyMenuPrompts();
}

function journeyMenuPortrait(id) {
  const portrait = menuPortrait27(id);
  return '<div class="journey-portrait226"><img alt="" src="' + esc(portrait) + '"></div>';
}

function journeyCharacterStrip(ids) {
  return '<div class="journey-character-strip226">' + ids.map(id =>
    '<button type="button" data-select="' + id + '"' + (menu.selected === id ? ' class="active" aria-pressed="true"' : ' aria-pressed="false"') +
    '><img src="' + esc(journeyCharacterFace(id)) + '" alt=""><span>' + esc(CAST[id].name) + '</span></button>'
  ).join('') + '</div>';
}

function journeyCharacterFace(id) {
  return assets.images['ui27_portrait_'+id] ?? face26(id);
}

function journeyStyleCharacterTabs(strip) {
  strip.classList.add('journey-character-strip226');
  for (const button of strip.querySelectorAll('[data-select]')) {
    const selected = button.classList.contains('active');
    button.setAttribute('aria-pressed',String(selected));
    button.querySelector('img').src = journeyCharacterFace(button.dataset.select);
  }
}

function journeyCharacterFacts(id) {
  const character = state.characters[id], hero = CAST[id], values = stats(id);
  return '<section class="journey-facts226"><div class="journey-identity226"><span>' + esc(hero.role) +
    '</span><h3>' + esc(hero.name) + ' <small>/ Lv ' + character.level + '</small></h3><p>' + esc(hero.description) +
    '</p></div>' + bars26(id) + '<dl class="journey-stats226">' +
    [['⚔ Attack',values.atk],['◇ Defense',values.def],['♥ Max HP',values.hp],['◆ Max MP',values.mp]].map(([label,value]) =>
      '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>').join('') + '</dl></section>';
}

function journeyCharacterLayout(el, id, nodes) {
  const pane = document.createElement('div');
  pane.className = 'journey-character226';
  pane.innerHTML = journeyMenuPortrait(id) + '<div class="journey-character-content226"></div>';
  pane.lastElementChild.append(...nodes);
  el.replaceChildren(pane);
}

function journeyEquipment(el) {
  const id = menu.selected, equipped = el.querySelector('.equipped-panel27'), catalog = el.querySelector('.gear-catalog27');
  if (!equipped || !catalog) return;
  const key = menu.candidate26, character = state.characters[id], slot = menu.equipSlot26;
  const comparison = equipped.querySelector('.comparison-stats27');
  if (key && comparison) {
    const before = stats(id), after = characterStats(id, {...character, gear:{...character.gear, [slot]:character.gear[slot] === key ? null : key}});
    comparison.innerHTML = [['atk','Attack'],['def','Defense'],['hp','Max HP'],['mp','Max MP']]
      .filter(([field]) => [ITEMS[key].stat, ITEMS[character.gear[slot]]?.stat].includes(field))
      .map(([field,label]) => {
        const change = after[field] - before[field];
        return '<span>' + label + '</span><b>' + before[field] + ' → ' + after[field] +
          '</b><strong class="' + (change < 0 ? 'downgrade26' : 'upgrade') + '">' + (change > 0 ? '+' : '') + change + '</strong>';
      }).join('');
  }
  const strip = el.querySelector('.character-tabs26');
  journeyStyleCharacterTabs(strip);
  const grid = el.querySelector('.equipment-layout27');
  grid.querySelector('.equipment-person27')?.remove();
  const facts = document.createElement('div');
  facts.innerHTML = journeyCharacterFacts(id);
  journeyCharacterLayout(el, id, [strip, facts.firstElementChild, grid]);
}

function journeyInventory(el) {
  const id = menu.selected, header = el.querySelector('.inventory-heading27'), grid = el.querySelector('.inventory-layout27');
  if (!header || !grid) return;
  const strip = header.querySelector('.character-tabs26'), detail = grid.querySelector('.item-detail27');
  journeyStyleCharacterTabs(strip);
  strip.setAttribute('role','group');
  strip.setAttribute('aria-label','Item recipient');
  const instructions = header.querySelector('p.desc');
  if (instructions) instructions.parentElement.prepend(instructions);
  const recipient = detail.querySelector('.recipient27 img');
  if (recipient) recipient.src = journeyCharacterFace(id);
  detail.insertAdjacentHTML('afterbegin','<button type="button" data-journey-items>← Items</button>');
  for (const row of grid.querySelectorAll('[data-inspect27]')) {
    row.setAttribute('role','button');
    row.setAttribute('aria-pressed', String(row.classList.contains('active')));
    row.querySelector('button')?.remove();
  }
  const use = detail.querySelector('[data-use]');
  if (use && !battle) {
    const eligibility = itemUseEligibility(use.dataset.use,id);
    use.disabled = !eligibility.allowed;
    if (eligibility.message) {
      const reason = document.createElement('small');
      reason.className = 'journey-item-reason226';
      reason.textContent = eligibility.message;
      use.after(reason);
    }
  }
  const compare = detail.querySelector('[data-tab="equipment"]');
  if (compare) compare.dataset.journeyCompare = menu.inspect27;
  journeyCharacterLayout(el, id, [strip, header, el.querySelector('.inventory-tools27'), grid]);
}

function journeyOpenEquipment(slot, candidate) {
  openMenu('equipment');
  if (menu?.tab !== 'equipment') return;
  menu.equipSlot26 = slot;
  menu.candidate26 = candidate ?? null;
  renderMenu();
  journeyFocus(candidate ? $('.catalog-item27.active') : $('.gear-slot27.active'));
}

function journeyParty(el) {
  const id = menu.selected, reserve = state.reserveMembers ?? [], details = el.querySelector('.party-details26');
  if (!details) return;
  const roster = document.createElement('div');
  roster.className = 'journey-roster226';
  roster.innerHTML = '<section><h4>Active party <small>' + state.members.length + ' / ' + MAX_ACTIVE_PARTY96 + '</small></h4>' +
    journeyCharacterStrip(state.members) + '</section><section><h4>Reserve members <small>' + reserve.length + '</small></h4>' +
    (reserve.length ? journeyCharacterStrip(reserve) : '<p>No reserve members</p>') + '</section>';
  const actions = document.createElement('div');
  actions.className = 'journey-party-actions226';
  const [equipment, combat] = details.children;
  equipment.querySelector('header h4').textContent = 'Equipment';
  combat.querySelector('header h4').textContent = 'Combat Abilities';
  const chosenReserve = reserve.includes(id) ? id : reserve[0];
  if (chosenReserve) {
    const full = state.members.length >= MAX_ACTIVE_PARTY96;
    const eligible = state.members.filter(member => member !== 'bren' || devConsole60.active);
    const allowed = canManageParty96() && (!full || eligible.length);
    actions.innerHTML = '<div class="party-reserve96">' +
      (full ? '<label>Replace <select data-party-out96="' + chosenReserve + '">' + eligible.map(member =>
        '<option value="' + member + '"' + (menu.partyOut96 === member ? ' selected' : '') + '>' + esc(CAST[member].name) + '</option>').join('') + '</select></label>' : '') +
      '<button type="button" ' + (full ? 'data-party-swap96' : 'data-journey-join') + '="' + chosenReserve + '"' +
      (allowed ? '' : ' disabled') + '><span aria-hidden="true">⇄</span>' +
      (full ? 'Replace with ' + esc(CAST[chosenReserve].name) : 'Join active party') + '</button></div>';
  }
  const abilities = details.querySelector('[data-tab="abilities"]');
  if (abilities) {
    abilities.insertAdjacentHTML('afterbegin',icon26('journal'));
    abilities.insertAdjacentHTML('beforeend','<span aria-hidden="true">›</span>');
    actions.append(abilities);
  }
  const facts = document.createElement('div');
  facts.innerHTML = journeyCharacterFacts(id);
  // The roster presents a short preview; the existing detail screen retains
  // every skill and its full description.
  const skills = combat.querySelectorAll(':scope > article');
  if (id === 'bren') [...skills].slice(0,2).forEach((row,i) => {
    const source = assets.combatSkillArt65?.[BREN_SKILLS[i].key];
    if (source) row.querySelector('.ability-icon26').innerHTML = '<img src="' + esc(source) + '" alt="">';
  });
  [...skills].slice(2).forEach(row => row.remove());
  const gear = state.characters[id].gear;
  const worn = equipment.querySelectorAll(':scope > article');
  const canOpenGear = state.members.includes(id);
  ['weapon','armor','accessory','offhand'].forEach((slot,index) => {
    const row = worn[index];
    if (!row) return;
    if (index>1 && !gear[slot]) {
      row.remove();
      return;
    }
    if (!canOpenGear) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'journey-party-fitting226';
    button.dataset.journeyFitting = slot;
    button.innerHTML = row.querySelector('.item-icon').outerHTML + '<span><b>' + esc(row.querySelector('h5').textContent) +
      '</b><small>' + esc(row.querySelector('p').textContent) + '</small></span><span aria-hidden="true">›</span>';
    row.replaceWith(button);
  });
  if (canOpenGear && equipment.querySelector('.journey-party-fitting226')) equipment.querySelector('[data-tab="equipment"]')?.remove();
  details.querySelector('.ascension26')?.remove();
  journeyCharacterLayout(el, id, [roster, facts.firstElementChild, details, actions]);
}

function journeyRequestDetail(panel, key) {
  const spec = LOCAL_REQUESTS16[key], request = state.localRequests16?.[key], poi = POIS[key];
  const fromBoard = requestSource95(key) === 'board';
  const tracked = state.trackedRequest16 === key;
  const canTrack = request?.accepted && !request.claimed;
  const localActions = key === activeScene?.key && requestsUnlocked16() && !request?.claimed;
  panel.innerHTML = '<section class="journal-banner26"><p class="eyebrow">' + (fromBoard ? 'Board request' : 'NPC request') + '</p><h3>' + esc(spec.title) +
    '</h3><p>' + esc(spec.text) + '</p>' + (canTrack ? '<button type="button" class="quest-tracking48" data-journey-track="' + key +
    '" aria-pressed="' + tracked + '">' + (tracked ? 'Stop tracking' : 'Track quest') + '</button>' : '') +
    '</section><h4>Objectives</h4>' + spec.tasks.map((task,i) => '<article class="objective-entry26"><span>' +
      (request?.done.includes(i) ? '✓' : '◇') + '</span><div><h5>' + esc(task.label) + '</h5></div></article>').join('') +
    '<h4>Location</h4><div class="journey-quest-location226"><p>' + esc(poi.name) + ' · ' + esc(spec.author) +
    '</p><button type="button" data-tab="map">Open World Map</button>' +
    (localActions ? ' <button type="button" data-source-request95="' + key + '">Request actions</button>' : '') + '</div>';
}

function journeyJournal(el) {
  const list = el.querySelector('.quest-list26'), panel = el.querySelector('.journal-detail26');
  if (!list || !panel) return;
  const requests = Object.keys(LOCAL_REQUESTS16).filter(key => state.localRequests16?.[key]?.accepted ||
    requestsUnlocked16() && activeScene?.key === key);
  const active = requests.filter(key => !state.localRequests16?.[key]?.claimed);
  const complete = requests.filter(key => state.localRequests16?.[key]?.claimed);
  if (menu.journeyRequest && !requests.includes(menu.journeyRequest)) delete menu.journeyRequest;
  const requestButton = key => '<button type="button" data-journey-request="' + key + '"' +
    (menu.journeyRequest === key ? ' class="active"' : '') + '><span>' + (complete.includes(key) ? '✓' : '◇') +
    '</span><b>' + esc(LOCAL_REQUESTS16[key].title) + '</b><small>' +
    esc(requestSource95(key) === 'board' ? POIS[key].name + ' notice board' : LOCAL_REQUESTS16[key].author) + '</small></button>';
  const [main,...story] = list.querySelectorAll('[data-quest26]');
  const heading = label => '<p class="eyebrow">' + label + '</p>';
  list.innerHTML = heading('Main quests');
  if (main) list.append(main);
  for (const [type,label] of [['board','Board requests'],['npc','NPC requests']]) {
    const items = active.filter(key=>requestSource95(key) === type);
    list.insertAdjacentHTML('beforeend',heading(label + ' · ' + items.length) + items.map(requestButton).join(''));
  }
  list.insertAdjacentHTML('beforeend',heading('Completed · ' + (story.length + complete.length)));
  list.append(...story);
  list.insertAdjacentHTML('beforeend',complete.map(requestButton).join(''));
  if (menu.journeyRequest) {
    list.querySelector('[data-quest26].active')?.classList.remove('active');
    journeyRequestDetail(panel,menu.journeyRequest);
  }
  for (const image of panel.querySelectorAll('.journal-location26 > img')) {
    const figure = document.createElement('figure');
    figure.className = 'journey-journal-print226';
    image.before(figure);
    figure.append(image);
  }
  list.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.classList.contains('active'))));
}

function journeySettings(el) {
  const accessibility = el.querySelector('[data-settings26="accessibility"]');
  if (accessibility) {
    for (const row of accessibility.querySelectorAll('.setting-row')) {
      const group = row.querySelector('#setting-voices') || /voice/i.test(row.querySelector('label')?.textContent ?? '') ? 'audio' : 'display';
      el.querySelector('[data-settings26="' + group + '"] .settings-fields26').append(row);
    }
    accessibility.remove();
  }
  const top = document.createElement('div');
  top.className = 'journey-settings-header226';
  const resume = document.createElement('button');
  resume.type = 'button';
  resume.id = 'journey-resume226';
  resume.innerHTML = 'Resume game <kbd aria-hidden="true">' + (journeyMenuInput === 'controller' ? '☰' : 'Esc') + '</kbd>';
  resume.onclick = resumeJourneySettings;
  const description = el.querySelector('.settings-subtitle26');
  if (description) top.append(description);
  top.append(resume);
  el.querySelector('#pause-actions69')?.remove();
  el.prepend(top);
  for (const row of el.querySelectorAll('.setting-row')) {
    const control = row.querySelector('input, select'), label = row.querySelector('label');
    if (control?.id && label) label.htmlFor = control.id;
    if (!control?.matches('input[type="range"]')) continue;
    const updateFill = () => {
      const min = Number(control.min || 0), max = Number(control.max || 100);
      control.style.setProperty('--journey-range-fill', clamp((control.valueAsNumber-min)/(max-min)*100 || 0,0,100) + '%');
    };
    control.addEventListener('input',updateFill);
    control.addEventListener('change',updateFill);
    updateFill();
  }
}

function resumeJourneySettings() {
  if (mainPause70.open) resumeMainPause70();
  else closeMenu();
}

const renderBeforeJourneyMenu = renderMenu;
renderMenu = function(...args) {
  if (!menu || menu.tab === 'main70') return renderBeforeJourneyMenu(...args);
  const root = $('#menu'), shell = root.querySelector('.menu-shell'), el = $('#menu-content');
  const active = journeyMenuPages.has(menu.tab), focus = journeyFocusSnapshot(root);
  // Reserve selection is available on Party and its details only.
  const members = ['party','abilities'].includes(menu.tab) ? [...state.members,...(state.reserveMembers ?? [])] : state.members;
  if (!members.includes(menu.selected)) menu.selected = state.members[0];
  const result = renderBeforeJourneyMenu(...args);
  const header = shell.querySelector('.menu-header'), nav = $('#menu-nav'), footer = shell.querySelector('.menu-footer');
  shell.classList.toggle('journey-menu226',active);
  if (active) {
    shell.dataset.journeyPage = journeyParentTab(menu.tab);
    if (nav.parentElement !== header) header.insertBefore(nav,header.querySelector('.menu-meta'));
    nav.setAttribute('aria-label','Journey screens');
    for (const tab of nav.querySelectorAll('[data-tab]')) {
      const label = tab.querySelector('span');
      if (label) label.textContent = journeyMenuLabels[tab.dataset.tab] ?? label.textContent;
      tab.toggleAttribute('aria-current',tab.dataset.tab === journeyParentTab(menu.tab));
      if (tab.hasAttribute('aria-current')) tab.setAttribute('aria-current','page');
      tab.disabled = !!battle && !['settings','inventory'].includes(tab.dataset.tab);
    }
    $('#menu-title').textContent = journeyMenuLabels[menu.tab] ?? $('#menu-title').textContent;
    $('#menu-gold').setAttribute('aria-label','Coins');
    $('#menu-playtime').setAttribute('aria-label','Play time');
    journeyMenuHeader();
    footer.firstElementChild.className = 'journey-prompts226';
    journeyMenuPrompts();
    if (menu.tab === 'equipment') journeyEquipment(el);
    if (menu.tab === 'inventory') journeyInventory(el);
    if (menu.tab === 'party') journeyParty(el);
    if (menu.tab === 'journal') journeyJournal(el);
    if (menu.tab === 'settings') journeySettings(el);
    if (menu.tab === 'abilities') {
      const tabs = el.querySelector('.tabs:has(>button[data-select])');
      if (tabs) tabs.outerHTML = journeyCharacterStrip(members);
      if (!el.querySelector('[data-tab="party"]')) {
        el.insertAdjacentHTML('afterbegin','<button type="button" data-tab="party">Back to Party</button>');
      }
    }
    const prior = focus && root.querySelectorAll(focus[0])[focus[1]];
    if (prior && (!nav.contains(prior) || prior.hasAttribute('aria-current')) && journeyFocus(prior)) return result;
    if (prior && nav.contains(prior)) journeyFocus(nav.querySelector('[aria-current]'));
    if (!root.contains(document.activeElement)) journeyFocus(nav.querySelector('[aria-current]'));
  } else {
    delete shell.dataset.journeyPage;
    delete shell.dataset.journeyInput;
    shell.querySelector('.menu-layout').prepend(nav);
    footer.firstElementChild.className = '';
    footer.firstElementChild.textContent = 'Click to choose · ↑ ↓ to navigate · Enter to confirm';
  }
  return result;
};

document.addEventListener('click',event => {
  if (!menu || !event.target.closest('.journey-menu226')) return;
  const target = event.target.closest('button');
  if (target?.hasAttribute('data-journey-items')) return journeyFocus($('#menu-content [data-inspect27].active'));
  if (menu.tab === 'inventory' && journeyMenuInput === 'touch' && document.body.classList.contains('compact33') &&
      event.target.closest('[data-inspect27]')) {
    queueMicrotask(() => {
      if (journeyFocus($('#menu-content [data-journey-items]'))) {
        $('#menu-content [data-journey-items]').scrollIntoView({block:'start'});
      }
    });
  }
  if (target?.hasAttribute('data-journey-help')) return openJourneyHelp();
  if (target?.hasAttribute('data-journey-back')) return journeyMenuBack();
  if (target?.dataset.journeyJoin) return joinReserve96(target.dataset.journeyJoin);
  if (target?.dataset.journeyFitting) return journeyOpenEquipment(target.dataset.journeyFitting);
  if (target?.dataset.journeyCompare) {
    const key = target.dataset.journeyCompare;
    event.stopImmediatePropagation();
    journeyOpenEquipment(ITEMS[key].slot,key);
  } else if (target?.dataset.journeyRequest || target?.hasAttribute('data-quest26')) {
    if (target.dataset.journeyRequest) menu.journeyRequest = target.dataset.journeyRequest;
    else delete menu.journeyRequest;
    if (target.dataset.journeyRequest) renderMenu();
  } else if (target?.dataset.journeyTrack) {
    const key = target.dataset.journeyTrack, request = state.localRequests16?.[key];
    if (request?.accepted && !request.claimed) {
      state.trackedRequest16 = state.trackedRequest16 === key ? null : key;
      if (state.trackedRequest16) state.storyTracked48 = false;
      updateTrackedGuidance48();
      renderMenu();
    }
  }
},true);

function journeyFocusStep(direction) {
  const panel = $('.journey-menu226');
  const controls = [...panel.querySelectorAll('button:not(:disabled), select:not(:disabled), input:not(:disabled), [data-inspect27], #atlas3d-view')]
    .filter(node => node.getClientRects().length && !node.closest('[hidden]') && !node.matches('button.atlas-pin[style*="display: none"]'));
  const focus = document.activeElement, index = controls.indexOf(focus);
  if (!controls.length) return;
  if (index < 0) return journeyFocus(controls[0]);
  const box = focus.getBoundingClientRect(), axis = direction === 'left' || direction === 'right' ? 'x' : 'y';
  const cross = axis === 'x' ? 'y' : 'x', sign = direction === 'left' || direction === 'up' ? -1 : 1;
  const center = r => ({x:r.left+r.width/2,y:r.top+r.height/2});
  const origin = center(box);
  let best = null, score = Infinity;
  for (const other of controls) {
    if (other === focus) continue;
    const point = center(other.getBoundingClientRect()), along = (point[axis] - origin[axis]) * sign;
    if (along < 4) continue;
    const distance = along + Math.abs(point[cross] - origin[cross]) * 3;
    if (distance < score) {best = other;score = distance;}
  }
  journeyFocus(best ?? controls[(index + sign + controls.length) % controls.length]);
}

function cycleJourneyTab(direction) {
  const tabs = [...$('#menu-nav').querySelectorAll('button:not(:disabled)')];
  const i = tabs.findIndex(tab => tab.hasAttribute('aria-current'));
  if (!tabs.length) return;
  const target = tabs[(i + direction + tabs.length) % tabs.length].dataset.tab;
  openMenu(target);
  journeyFocus($('#menu-nav [aria-current]'));
}

window.addEventListener('pointerdown',event => {
  if (event.target.closest('.journey-menu226')) journeySetInput(event.pointerType === 'touch' ? 'touch' : 'keyboard');
},{passive:true,capture:true});

window.addEventListener('keydown',event => {
  if (!menu || !$('.journey-menu226')?.contains(event.target) || $('#minimap-legend51')?.open) return;
  journeySetInput('keyboard');
  const direction = {ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[event.key];
  const edit = event.target.matches('input, select, textarea');
  if (event.target.closest('.atlas-picker50') && !['PageUp','PageDown','F1','?'].includes(event.key)) return;
  if (event.key === 'Escape' && (menu.tab === 'settings' || journeyParentTab(menu.tab) !== menu.tab || menu.tab === 'map' && menu.mapScale === 'local')) {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!event.repeat) {
      if (menu.tab === 'settings') resumeJourneySettings();
      else journeyMenuBack();
    }
    return;
  }
  const activate = ['Enter',' '].includes(event.key) && event.target.matches('button,[data-inspect27]');
  if (direction && (edit || event.target.closest('#atlas3d-view,.atlas-picker50'))) return;
  if (edit && !['PageUp','PageDown'].includes(event.key)) return;
  if (!activate && !direction && !['PageUp','PageDown','F1','?'].includes(event.key)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (activate && !event.repeat) event.target.click();
  if (direction) journeyFocusStep(direction);
  if (event.key === 'PageUp' || event.key === 'PageDown') cycleJourneyTab(event.key === 'PageUp' ? -1 : 1);
  if (!event.repeat && ['F1','?'].includes(event.key)) openJourneyHelp();
},true);

let journeyPadIndex = -1, journeyPadButtons = [], journeyPadDirection = '', journeyPadRepeatsAt = 0;
function adjustJourneyControl(control, amount) {
  if (control.matches('input[type="range"]:enabled')) {
    if (amount < 0) control.stepDown(); else control.stepUp();
    control.dispatchEvent(new Event('input',{bubbles:true}));
  } else if (control.matches('select:enabled')) {
    const options = [...control.options].filter(option => !option.disabled);
    const index = options.indexOf(control.selectedOptions[0]);
    const option = options[clamp(index+amount,0,options.length-1)];
    if (option) control.value = option.value;
  } else return false;
  control.dispatchEvent(new Event('change',{bubbles:true}));
  return true;
}
function pollJourneyController() {
  if (document.hidden || !navigator.getGamepads) return;
  const controller = [...navigator.getGamepads()].find(pad => pad?.connected && pad.mapping === 'standard');
  if (!controller) {journeyPadIndex = -1;journeyPadButtons = [];journeyPadDirection = '';return;}
  if (journeyPadIndex !== controller.index) {journeyPadIndex = controller.index;journeyPadButtons = [];}
  const pressed = controller.buttons.map(button => button.pressed);
  const edge = i => pressed[i] && !journeyPadButtons[i];
  const now = performance.now(), [x,y] = controller.axes;
  const direction = pressed[12] || y < -.65 ? 'up' : pressed[13] || y > .65 ? 'down' :
    pressed[14] || x < -.65 ? 'left' : pressed[15] || x > .65 ? 'right' : '';
  const active = menu && $('.journey-menu226') && !$('#menu').classList.contains('hidden');
  const legend = $('#minimap-legend51');
  if (!active && edge(9) && !menu && typeof player !== 'undefined' && player && !devFlight.session && departureControlAvailable()) {
    journeySetInput('controller');
    openMenu('settings');
  } else if (active && legend?.open) {
    if (edge(1) || edge(0)) legend.querySelector('header button')?.click();
  } else if (active && !devConsole60.open) {
    if (direction || pressed.some(Boolean)) journeySetInput('controller');
    const focus = document.activeElement;
    if (edge(1)) journeyMenuBack();
    else if (edge(9)) {
      if (menu.tab === 'settings') resumeJourneySettings();
      else closeMenu();
    }
    else if (edge(3)) openJourneyHelp();
    else if (edge(4) || edge(5)) cycleJourneyTab(edge(4) ? -1 : 1);
    else if (edge(0) && $('.journey-menu226').contains(focus)) {
      if (focus.matches('button,[data-inspect27],input[type="checkbox"]')) focus.click();
      else if (focus.matches('select,input[type="range"]')) adjustJourneyControl(focus,1);
    } else if (direction && (direction !== journeyPadDirection || now >= journeyPadRepeatsAt)) {
      const horizontal = direction === 'left' || direction === 'right';
      if (!horizontal || !adjustJourneyControl(focus,direction === 'left' ? -1 : 1)) journeyFocusStep(direction);
      journeyPadRepeatsAt = now + (direction === journeyPadDirection ? 115 : 310);
    }
  }
  journeyPadDirection = direction;
  journeyPadButtons = pressed;
}
setInterval(pollJourneyController, 60);
setInterval(() => {
  if (menu && $('.journey-menu226') && !$('#menu').classList.contains('hidden')) journeyMenuHeader();
}, 500);

const games = [
  {id:'switchyard', name:'Switchyard', genre:'Routing', color:'#81cffb', tint:'#daeffd',
   hook:'Flip the switches to guide each train to its matching station.'},
  {id:'drift', name:'Slipstream', genre:'Racing', color:'#ffa3cb', tint:'#ffe0ee',
   hook:'Chain blue gates for speed and dodge the red barriers.'},
  {id:'canopy', name:'Canopy', genre:'Puzzle', color:'#a5dd78', tint:'#def4cb',
   hook:'Plant in groups of three to grow a tiny sprout into a cherry tree.'}
];
const $ = selector => document.querySelector(selector);
const dialog = $('dialog');
let active, filtered = false;
let stored = true;
const key = 'playroom-01';
let feedback = {};
try { feedback = JSON.parse(localStorage.getItem(key)) || {}; }
catch { stored = false; }
for (const g of games) feedback[g.id] ??= {star:false,note:''};
function save() {
  try { localStorage.setItem(key,JSON.stringify(feedback)); stored = true; }
  catch { stored = false; }
  showStatus();
}
function showStatus() {
  $('#status').textContent = stored ? 'Saved in this browser. Copy to share in chat.' : 'Storage unavailable. Copy before leaving this page.';
}
function star(button, g) {
  const selected = feedback[g.id].star;
  button.setAttribute('aria-pressed',String(selected));
  button.setAttribute('aria-label','Shortlist '+g.name);
  button.title = selected ? 'Remove from shortlist' : 'Add to shortlist';
  button.onclick = () => {
    feedback[g.id].star = !selected;
    save();
    update();
    if (active) $('iframe').focus();
  };
}
function update() {
  const count = games.filter(g => feedback[g.id].star).length;
  $('#count').textContent = count;
  $('#filter').setAttribute('aria-pressed',String(filtered));
  $('h1 span').textContent = filtered ? 'Shortlist' : 'Game shelf';
  $('#empty').hidden = !filtered || count > 0;
  $('#all').hidden = !filtered || !count;
  for(const g of games) {
    const article = $('#'+g.id);
    article.hidden = filtered && !feedback[g.id].star;
    star(article.querySelector('.save'),g);
  }
  if(active) star($('#player .save'),active);
}
for (const g of games) {
  const item = document.createElement('article');
  item.id = g.id;
  item.style.setProperty('--color',g.color);
  item.style.setProperty('--tint',g.tint);
  const href = '#play/'+g.id;
  item.innerHTML = `
    <a class="cover" href="${href}" aria-label="Open ${g.name}" tabindex="-1"><img width="480" style="aspect-ratio:480/350" alt="" src="art/${g.id}.svg"></a>
    <button class="save"><svg><use href="#star"/></svg></button>
    <div class="detail">
      <div class="title"><h2>${g.name}</h2><span class="genre">${g.genre}</span></div>
      <p>${g.hook}</p>
      <a class="primary" href="${href}" aria-label="Play ${g.name}"><svg><use href="#play"/></svg>Play</a>
    </div>`;
  $('#games').append(item);
}
function launch() {
  const frame = document.createElement('iframe');
  frame.title = active.name;
  frame.src = active.id+'/index.html';
  frame.onload = () => { if (!dialog.open) frame.focus(); };
  $('#stage').replaceChildren(frame);
}
function route() {
  if (dialog.open) dialog.close();
  active = games.find(g => location.hash === '#play/'+g.id);
  $('main').hidden = $('header').hidden = !!active;
  $('#player').hidden = !active;
  document.title = active ? active.name+' · Playroom' : 'Playroom';
  if (active) {
    $('#player strong').textContent = active.name;
    launch();
  } else {
    $('#stage').replaceChildren();
    filtered = location.hash === '#shortlist';
  }
  update();
}
$('#return').onclick = () => { location.hash = filtered ? 'shortlist' : ''; };
$('#reset').onclick = launch;
$('#filter').onclick = $('#empty button').onclick = $('#all').onclick = () => {location.hash = filtered ? '' : 'shortlist';};
window.addEventListener('hashchange',route);
route();

for (const g of games) {
  const field = document.createElement('div');
  field.innerHTML = `<label for="note-${g.id}">${g.name}</label><textarea rows="3" id="note-${g.id}" placeholder="What worked? What would you change?"></textarea>`;
  const area = field.querySelector('textarea');
  area.value = feedback[g.id].note;
  area.oninput = () => { feedback[g.id].note = area.value; save(); };
  $('#fields').append(field);
}
// Keep the shelf up to date when the games are tried in separate tabs.
window.addEventListener('storage', event => {
  if (event.key !== key && event.key !== null) return;
  const next = JSON.parse(event.newValue) || {};
  for (const g of games) {
    feedback[g.id] = next[g.id] ?? {star:false,note:''};
    const area = $('#note-'+g.id);
    if (area.value !== feedback[g.id].note) area.value = feedback[g.id].note;
  }
  update();
});
for (const b of document.querySelectorAll('.notes')) b.onclick = () => {
  showStatus();
  dialog.showModal();
  if (active) $('#note-'+active.id).focus();
};
$('#closeNotes').onclick = () => dialog.close();
dialog.onclose = () => $('iframe')?.focus();
$('#copyNotes').onclick = async () => {
  const picks = games.filter(g=>feedback[g.id].star).map(g=>g.name);
  const lines = ['Playroom · Batch 01', 'Shortlist — '+(picks.join(', ') || 'Undecided')];
  for(const g of games) {
    const note = feedback[g.id].note.trim();
    if (note) lines.push(g.name+' — '+note);
  }
  const report = lines.join('\n\n');
  try {
    await navigator.clipboard.writeText(report);
    $('#status').textContent = 'Copied. Paste your feedback in chat.';
  } catch {
    const area = document.createElement('textarea');
    area.value = report;
    area.readOnly = true;
    $('#status').textContent = 'Select and copy your feedback below.';
    $('#status').append(area);
    area.select();
  }
};

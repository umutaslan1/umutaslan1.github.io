// Builds the rooms of My World from my-world-data.js. Edit that file, not this one.
{
const data=window.MY_WORLD||{};
const world=document.getElementById('hub').closest('.world');
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const link=(text,url)=>{const a=make('a',text);if(/^https?:/.test(url))a.href=url;return a};

// Rooms: one open at a time, the address says which (#cinema, #chess, #travel, #tastes)
const rooms=[...world.querySelectorAll('.room')];
const open=()=>{
  const id=location.hash.slice(1),room=rooms.find(r=>r.id===id);
  if(!room&&id&&id!=='hub'&&id!=='world')return;
  world.classList.toggle('in-room',!!room);
  rooms.forEach(r=>{r.hidden=r!==room});
  if(room){if(id==='travel')loadMap();scrollTo(0,0)}
};

// Travel map: accepts any My Maps link (edit, view or embed)
const mid=(/[?&]mid=([\w-]+)/.exec(data.map||'')||[])[1];
const box=document.getElementById('map');
let frame;
const mapUrl=at=>'https://www.google.com/maps/d/embed?mid='+mid+(at?'&ll='+encodeURIComponent(at)+'&z=12':'');
const loadMap=at=>{
  if(!mid||(frame&&!at))return;
  if(!frame){frame=make('iframe');frame.title='Map of the places I have been to';frame.allowFullscreen=true;box.append(frame);box.hidden=false}
  frame.src=mapUrl(at);
};

// Cities
const cities=document.getElementById('cities');
if((data.cities||[]).length){
  cities.textContent='';
  for(const c of data.cities){
    const d=make('details'),s=make('summary');
    s.append(make('strong',c.city),make('span',c.when));d.append(s);
    if(c.note)d.append(make('p',c.note));
    const ul=make('ul');
    for(const p of c.places||[]){const li=make('li');li.append(link(p.name,p.link));if(p.note)li.append(': '+p.note);ul.append(li)}
    if(ul.children.length)d.append(ul);
    if(mid&&c.at){const b=make('button','Show on the map');b.type='button';b.onclick=()=>{loadMap(c.at);box.scrollIntoView({block:'center'})};d.append(b)}
    cities.append(d);
  }
}

// Cinema, chess and tastes
for(const list of world.querySelectorAll('[data-list]')){
  const items=data[list.dataset.list]||[];
  if(!items.length)continue;
  list.textContent='';list.className='shares';
  for(const it of items){
    const row=make('div'),h=make('h3');
    h.append(it.link?link(it.title,it.link):it.title);row.append(h);
    if(it.kind)row.append(make('p',it.kind,'when'));
    if(it.note)row.append(make('p',it.note));
    const sp=/open\.spotify\.com\/(?:intl-\w+\/)?(playlist|album|track)\/(\w+)/.exec(it.link||'');
    if(sp){const f=make('iframe',null,'player');f.title=it.title;f.loading='lazy';f.src='https://open.spotify.com/embed/'+sp[1]+'/'+sp[2];row.append(f)}
    list.append(row);
  }
}
addEventListener('hashchange',open);open();
}

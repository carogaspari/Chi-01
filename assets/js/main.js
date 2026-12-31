/* Chi · controles compartidos */
function showChiDialog(panel,modal=true){
  if(panel.open)return;
  panel.hidden=false;
  panel.removeAttribute('aria-hidden');
  if(modal)panel.showModal();else panel.show();
}
document.querySelectorAll('dialog').forEach(panel=>{
  panel.addEventListener('close',()=>{
    if(panel.open)return;
    panel.hidden=true;
    panel.setAttribute('aria-hidden','true');
  });
});

;
/* focus47 */
document.addEventListener('pointerdown',()=>document.documentElement.classList.add('touch-chi'),true);
document.addEventListener('keydown',()=>document.documentElement.classList.remove('touch-chi'),true);


;
/* footer */
(()=>{
 const compact=matchMedia('(max-width: 899px)');
 const sections=document.querySelectorAll('.chi-footer details');
 function layout(){
  for(const section of sections){
   section.open=!compact.matches;
   section.querySelector('summary').tabIndex=compact.matches?0:-1;
  }
 }
 for(const section of sections){
  section.querySelector('summary').addEventListener('click',event=>{
   if(!compact.matches)event.preventDefault();
  });
 }
 layout();
 compact.addEventListener('change',layout);
})();


;
/* site */
const paths={calendar:'<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M7 3v4m10-4v4M3 11h18"/>',people:'<circle cx="9" cy="7" r="3"/><circle cx="18" cy="9" r="2"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m2-7a5 5 0 0 1 5 5v2"/>',pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>'};document.querySelectorAll('[data-icon]').forEach(i=>i.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">'+paths[i.dataset.icon]+'</svg>'));

const toggleMenu=document.querySelector('.menutoggle'),drawerMenu=document.querySelector('.menu');
const rent=drawerMenu.querySelector('.rent-toggle'),options=document.getElementById('rent-options');
function setMenuOpen(open){
 drawerMenu.classList.toggle('open',open);
 toggleMenu.setAttribute('aria-expanded',String(open));
 toggleMenu.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');
 if(!open){options.hidden=true;rent.setAttribute('aria-expanded','false')}
}
toggleMenu.onclick=()=>setMenuOpen(!drawerMenu.classList.contains('open'));
drawerMenu.querySelectorAll('a').forEach(a=>a.onclick=()=>setMenuOpen(false));
rent.onclick=()=>{options.hidden=!options.hidden;rent.setAttribute('aria-expanded',String(!options.hidden))};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawerMenu.classList.contains('open')){setMenuOpen(false);toggleMenu.focus({preventScroll:true})}});
if(location.hash==='#llegar'&&!document.querySelector('#llegar')&&document.querySelector('#faq-transporte'))location.replace('#faq-transporte');
for(const track of document.querySelectorAll('.carousel-shell .track')){
 const dots=document.getElementById(track.id.replace('track','dots'));
 const cards=[...track.children];
 const offset=i=>cards[i].offsetLeft-cards[0].offsetLeft;
 const go=i=>track.scrollTo({left:offset(i),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 function index(){
  if(track.scrollLeft>0&&track.scrollWidth-track.clientWidth-track.scrollLeft<2)return cards.length-1;
  return cards.reduce((a,v,i)=>Math.abs(offset(i)-track.scrollLeft)<Math.abs(offset(a)-track.scrollLeft)?i:a,0);
 }
 function sync(){const n=index();[...dots.children].forEach((b,i)=>{b.classList.toggle('is-active',i===n);b.setAttribute('aria-pressed',String(n===i))})}
 for(const btn of track.parentElement.querySelectorAll('[data-scroll]'))btn.onclick=()=>track.scrollBy({left:Number(btn.dataset.direction)*offset(1),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 [...dots.children].forEach((b,i)=>b.onclick=()=>go(i));
 track.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);sync();
}

// Keep floating contact clear of controls, including horizontally scrolled cards.
{
 const wa=document.querySelector('.wa');
 if(wa){
  let pending=false;
  function refresh(){
   if(pending)return;
   pending=true;
   requestAnimationFrame(()=>{
    pending=false;
    const w=wa.getBoundingClientRect();
    const overlap=document.activeElement!==wa && [...document.querySelectorAll('.btn,.textlink,.route-cta,.tertiary-cta,summary,form input,form textarea,form select,form button,.carousel-arrow,.send-inquiry,footer a')].some(el=>{
     const r=el.getBoundingClientRect();
     return r.width && r.left<w.right && r.right>w.left && r.top<w.bottom && r.bottom>w.top;
    });
    wa.style.visibility=overlap?'hidden':'';
   });
  }
  window.addEventListener('scroll',refresh,{passive:true,capture:true});
  window.addEventListener('resize',refresh);
  wa.addEventListener('blur',refresh);
  new ResizeObserver(refresh).observe(document.body);
  refresh();
 }
}

// Some browsers latch a wheel sequence to the horizontal scroller.
// Route vertical deltas to the page during that sequence only.
for(const rail of document.querySelectorAll('.track,.space-strip,.quotes')){
 let lastHorizontal=-Infinity;
 rail.addEventListener('wheel',event=>{
  if(event.ctrlKey || event.metaKey || event.defaultPrevented)return;
  const now=performance.now();
  if(Math.abs(event.deltaX)>Math.abs(event.deltaY) || event.shiftKey){
   lastHorizontal=now;
   return;
  }
  if(!event.deltaY || now-lastHorizontal>500 || !event.cancelable)return;
  event.preventDefault();
  const unit=event.deltaMode===1 ? parseFloat(getComputedStyle(rail).lineHeight)||16 :
             event.deltaMode===2 ? innerHeight : 1;
  window.scrollBy({top:event.deltaY*unit,behavior:'instant'});
 },{passive:false});
}


;
/* availability */
(function (root) {
  'use strict';
  const DAY = 86400000;
  const parse = value => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return NaN;
    const [y, m, d] = value.split('-').map(Number);
    const n = Date.UTC(y, m - 1, d);
    return new Date(n).toISOString().slice(0, 10) === value ? n : NaN;
  };
  const add = (value, days) => new Date(parse(value) + days * DAY).toISOString().slice(0, 10);
  function inferKind(start, end) {
    if (!Number.isFinite(parse(start))) return null;
    if (!end || end === start) return 'day';
    return Number.isFinite(parse(end)) && end > start ? 'stay' : null;
  }
  function createDemo(today) {
    // Illustrative inventory only. Replace this adapter with server-side Calendar data.
    const stays = [
      { start: add(today, 3), end: add(today, 5), beds: 3 },
      { start: add(today, 8), end: add(today, 11), beds: 8 },
      { start: add(today, 15), end: add(today, 18), beds: 6 }
    ];
    const dayClosures = [add(today, 5), add(today, 9), add(today, 12)];
    function available(date, kind, people) {
      if (!Number.isFinite(parse(date)) || date < today || !Number.isInteger(people) || people < 1) return false;
      if (kind === 'day') return !dayClosures.includes(date);
      if (people > 8) return false;
      const used = stays.reduce((sum, item) => sum + (date >= item.start && date < item.end ? item.beds : 0), 0);
      return 8 - used >= people;
    }
    function range(start, end, kind, people) {
      if (kind === 'day') return available(start, kind, people);
      if (!Number.isFinite(parse(start)) || !Number.isFinite(parse(end)) || end <= start) return false;
      for (let d = start; d < end; d = add(d, 1)) if (!available(d, kind, people)) return false;
      return true;
    }
    function selection(start, end, people) {
      const kind = inferKind(start, end);
      return !!kind && range(start, end, kind, people);
    }
    return { available, range, selection };
  }
  const api = { parse, add, inferKind, createDemo };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CHIAvailability = api;
})(typeof window !== 'undefined' ? window : globalThis);


;
/* quick-booking-config */
window.CHI_BOOKING_CONFIG = { agenda:'', contact:'', whatsapp: '5491164837551' };
window.CHIRequestId=()=>window.crypto?.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(16).slice(2);
/* Guarda en la planilla. Devuelve true si además salió el email. */
window.CHISend=async payload=>{
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);
  try{
    const response=await fetch(window.CHI_BOOKING_CONFIG.contact,{method:'POST',body:JSON.stringify(payload),keepalive:true,signal:controller.signal});
    const result=await response.json();
    if(!response.ok||result.saved!==true||result.id!==payload.id)throw Error();
    return result.mailed===true;
  }finally{clearTimeout(timeout)}
};
window.CHIThanks=mailed=>!window.CHI_BOOKING_CONFIG.contact?'Para que recibamos tu consulta, tocá Enviar en WhatsApp.':
  'Recibimos tu consulta.'+(mailed?' Te enviamos un email de confirmación.':'')+' En breve nos pondremos en contacto con vos.';
document.addEventListener('click',event=>{
  if(!event.target.closest('.qb-privacy-link'))return;
  let box=document.getElementById('privacy');
  if(!box){
    box=document.createElement('dialog');box.id='privacy';
    box.innerHTML='<div class="inside"><div class="dialogtop"><h2 class="dialogtitle">Privacidad</h2><button class="close" data-close aria-label="Cerrar">×</button></div><p></p></div>';
    document.body.append(box);
  }
  box.querySelector('p').textContent='Usamos los datos que nos compartís para responder a tu consulta.'+(window.CHI_BOOKING_CONFIG.contact?' Se registra en una hoja de Google Sheets de CHI.':' La consulta se envía por WhatsApp.');
  box.querySelector('[data-close]').onclick=()=>box.close();
  box.hidden=false;box.removeAttribute('aria-hidden');box.showModal();
});


;
/* detox */
(() => {
  'use strict';
  const A=window.CHIAvailability, get=id=>document.getElementById(id);
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Buenos_Aires',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const part=name=>parts.find(p=>p.type===name).value;
  const today=`${part('year')}-${part('month')}-${part('day')}`;
  const premium=()=>kind()==='dharmawave-premium';
  const overnight=()=>kind()==='stay'||premium();
  const nextDay=value=>new Date(A.parse(value)+86400000).toISOString().slice(0,10);
  const optionalMeals=()=>['day','stay'].includes(kind());
  const label=()=>selector.selectedOptions[0].textContent;
  const inventory={
    available:(date,type,n)=>date>=today && (!overnight()||n<=8),
    selection:(start,end,n)=>start>=today && (overnight()?end>start&&n<=8&&(!premium()||end===nextDay(start)):end===start)
  };
  const person=get('qb-name');
  const selector=get('qb-kind');
  const dialog=get('chi-quick-booking')||get('reservas'),grid=get('qb-days'),consult=get('qb-consult');
  const adults=get('qb-adults'),children=get('qb-children'),dateToggle=get('qb-dates-toggle');
  const mealInputs=[...dialog.querySelectorAll('input[name="qb-meal"]')];
  const email=get('qb-email'),accept=get('qb-privacy');
  const validEmail=()=>/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email.value.trim());
  const kind=()=>selector?.value||(last>first?'stay':'day');
  let first='',last='',phase='start',opener=null,attempted=false;
  let viewed=today.slice(0,7)+'-01';
  const count=()=>Number(adults.value)+Number(children.value);
  const validGuests=()=> (!overnight()||count()<=8)&&adults.value!==''&&children.value!==''&&Number.isInteger(Number(adults.value))&&Number(adults.value)>=1&&Number.isInteger(Number(children.value))&&Number(children.value)>=0;
  const availabilityCount=()=>validGuests()?count():1;
  const meal=()=>mealInputs.find(input=>input.checked)?.value||'';
  const mealLabel=()=>({with:'Con comida',without:'Sin comida',undecided:'A definir'})[meal()]||'A definir';
  const mealSummary=()=>!meal()||meal()==='undecided'?'Comida a definir':mealLabel();
  const nights=()=>Math.round((A.parse(last)-A.parse(first))/86400000);
  const date=value=>new Intl.DateTimeFormat('es-AR',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(A.parse(value))).replace('.','');
  const fullDate=value=>new Intl.DateTimeFormat('es-AR',{weekday:'short',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(A.parse(value)));
  const dateValid=()=>phase==='complete'&&inventory.selection(first,last,availabilityCount());
  const selectionValid=()=>!!first&&phase==='complete'&&validGuests()&&inventory.selection(first,last,count());
  function message(){
    if(!optionalMeals())return ['Hola, quiero consultar disponibilidad en CHI.', 'Nombre: '+person.value.trim(), 'Email: '+email.value.trim(),
      'Experiencia: '+label(), 'Fecha tentativa: '+fullDate(first),
      ...(premium()?['Regreso: '+fullDate(last)]:[]),
      'Adultos: '+adults.value,'Niños: '+children.value,'Total de personas: '+count()].join('\n');
    const kind=A.inferKind(first,last);
    return ['Hola, quiero consultar disponibilidad en CHI.', 'Nombre: '+person.value.trim(),
      ...(selector?['Experiencia: '+label()]:[]),
      kind==='day'?'Visita por el día, sin alojamiento.':`Estadía: ${nights()} ${nights()===1?'noche':'noches'}.`,
      kind==='day'?`Fecha: ${fullDate(first)}.`:`Llegada: ${fullDate(first)}.`,
      ...(kind==='stay'?[`Salida: ${fullDate(last)}.`]:[]),
      `Adultos: ${adults.value}.`,`Niños: ${children.value}.`,`Total de personas: ${count()}.`,
      'Email: '+email.value.trim()+'.',
      `Alimentación: ${mealLabel()}.`,
      '¿Me cuentan la disponibilidad y las opciones para mi visita?'].join('\n');
  }
  const validName=()=>/\p{L}/u.test(person.value) && !/\p{N}/u.test(person.value);
  function invalidSection(){
    get('qb-guests-error').textContent=overnight()&&count()>8?'El Dormi tiene ocho camas.':'Por favor, seleccioná quiénes vienen. Indicá al menos un adulto.';
    if(!first || phase==="end")return 'dates';
    if(!validGuests())return 'guests';
    if(!dateValid())return 'dates';
    if(!validName())return 'name';
    if(!validEmail())return 'email';
    if(!accept.checked)return 'privacy';
    return '';
  }
  function renderSummary(){
    const stay=kind()==='stay';
    if(selector)get('kind-copy').textContent=stay?'Con noche en domo compartido, sonoterapia nocturna y yoga por la mañana.':'Por el día, sin alojamiento.';
    dateToggle.textContent=!selector?'Elegí tus fechas':stay?(phase==='end'?'Elegí tu fecha de salida':'Elegí llegada y salida'):'Elegí el día de tu visita';
    get('qb-meal-section').hidden=!optionalMeals();
    if(selector){get('qb-name-step').textContent=optionalMeals()?'5':'4';get('qb-email-step').textContent=optionalMeals()?'6':'5';}
    if(!optionalMeals()){
      get('kind-copy').textContent= premium()?'2 días y 1 noche · Dharmawave. El regreso es al día siguiente.':kind()==='caballos'?'Encuentro con caballos en el humedal.':'1 día · Dharmawave · Almuerzo incluido.';
      if(premium())dateToggle.textContent='Elegí la fecha de llegada';
    }
    const valid=selectionValid(),invalid=invalidSection();
    const selected=get('qb-dates-value');
    selected.hidden=!first;
    selected.replaceChildren();
    if(first){
      const full=document.createElement('span');full.className='qb-date-full';
      full.textContent=first===last?`${date(first)} · ${stay?"Llegada":selector?label():"Visita por el día"}`:`${date(first)} — ${date(last)} · ${nights()} ${nights()===1?'noche':'noches'}`;
      const compact=document.createElement('span');compact.className='qb-date-compact';
      const sameMonth=first.slice(0,7)===last.slice(0,7);
      compact.textContent=(first===last?date(first):sameMonth?`${new Date(A.parse(first)).getUTCDate()}–${date(last)}`:`${date(first)}–${date(last)}`).toLocaleUpperCase('es-AR');
      selected.setAttribute('aria-label',full.textContent);
      selected.append(full,compact);
    }
    const dateError=get('qb-date-error');
    dateError.textContent=phase==='end'?'Seleccioná una fecha de salida posterior a la llegada.':first&&!dateValid()?'Revisá las fechas y la cantidad de personas.':'Por favor, seleccioná las fechas de tu visita.';
    dateError.hidden=!(attempted&&invalid==='dates');
    
    if(dateError.hidden)dateToggle.removeAttribute('aria-describedby');else dateToggle.setAttribute('aria-describedby','qb-date-error');
    get('qb-guests-error').hidden=!(attempted&&invalid==='guests');
    adults.setAttribute('aria-invalid',String(!get('qb-guests-error').hidden));
    if(get('qb-guests-error').hidden)adults.removeAttribute('aria-describedby');else adults.setAttribute('aria-describedby','qb-guests-error');
    get('qb-meal-question').textContent=selector?(stay?'¿Querés sumar la comida a tu estadía?':'¿Querés sumar la comida a tu jornada?'):kind()==='day'?'¿Querés sumar las comidas a tu jornada?':kind()==='stay'?'¿Querés sumar las comidas a tu estadía?':'¿Querés sumar las comidas a tu visita?';
    const summary=get('qb-summary');
    summary.hidden=!valid;
    summary.textContent=valid?(A.inferKind(first,last)==='day'?'1 jornada':`${nights()} ${nights()===1?'noche':'noches'}`)+` · ${count()} ${count()===1?'persona':'personas'} · ${mealSummary()}`:'';
    if(selector&&valid)summary.textContent=label()+'\n'+fullDate(first)+(overnight()?' — '+fullDate(last):'')+
      ' · '+count()+(count()===1?' persona':' personas')+(optionalMeals()?' · '+mealSummary():'');
    const ready=valid && validName() && validEmail() && accept.checked;
    get('qb-email-error').hidden=!(attempted&&invalid==='email');
    email.setAttribute('aria-invalid',String(!get('qb-email-error').hidden));
    get('qb-privacy-error').hidden=!(attempted&&invalid==='privacy');
    {
      const error=get('qb-name-error');
      error.hidden=!(attempted && invalid==='name');
      person.setAttribute('aria-invalid',String(!error.hidden));
      get('qb-clear').disabled=!first;
    }
    consult.dataset.ready=String(ready);
    const phone=(window.CHI_BOOKING_CONFIG?.whatsapp||'').replace(/\D/g,'');
    if(ready&&phone)consult.dataset.whatsappUrl=`https://wa.me/${phone}?text=${encodeURIComponent(message())}`;
    else delete consult.dataset.whatsappUrl;
    get('qb-adults-minus').disabled=!(Number(adults.value)>Number(adults.min));
    get('qb-children-minus').disabled=!(Number(children.value)>0);
  }
  function paintRange(preview=''){
    const end=preview||last;
    grid.querySelectorAll('[data-date]').forEach(button=>{
      const d=button.dataset.date;
      button.classList.toggle('is-range',!!first&&!!end&&d>first&&d<end);
      button.classList.toggle('is-selected',!!first&&(d===first||d===end));
    });
  }
  function scrollToSection(id,focusTarget){
    requestAnimationFrame(()=>{
      if(selector){
        const target=get(id);
        window.scrollTo({top:scrollY+target.getBoundingClientRect().top-document.querySelector('.topbar').offsetHeight-12,
          behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
        focusTarget?.focus({preventScroll:true});
        return;
      }
      const target=get(id),bounds=target.getBoundingClientRect(),frame=dialog.getBoundingClientRect();
      const safeTop=dialog.clientWidth<700?72:24;
      dialog.scrollTo({top:Math.max(0,dialog.scrollTop+bounds.top-frame.top-safeTop),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      focusTarget?.focus({preventScroll:true});
    });
  }
  function renderCalendar(){
    const month=new Date(A.parse(viewed)),y=month.getUTCFullYear(),m=month.getUTCMonth();
    const offset=(month.getUTCDay()+6)%7,days=new Date(Date.UTC(y,m+1,0)).getUTCDate();
    get('qb-month').textContent=new Intl.DateTimeFormat('es-AR',{month:'long',year:'numeric',timeZone:'UTC'}).format(month);
    get('qb-prev').disabled=viewed.slice(0,7)<=today.slice(0,7);
    grid.replaceChildren();
    for(let i=0;i<offset;i++){const blank=document.createElement('span');blank.setAttribute('aria-hidden','true');grid.append(blank);}
    for(let day=1;day<=days;day++){
      const value=`${y}-${String(m+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
      const endPhase=phase==='end'&&first;
      const selectable=endPhase&&value>first?inventory.selection(first,value,availabilityCount()):inventory.available(value,kind(),availabilityCount());
      const button=document.createElement('button');
      button.type='button';button.className='qb-day';button.dataset.date=value;button.textContent=day;button.disabled=!selectable;
      button.setAttribute('aria-label',`${fullDate(value)}, ${selectable?'seleccionable':'no seleccionable'}`);
      button.setAttribute('aria-pressed',String(value===first||value===last));
      if(value<today)button.classList.add('is-past');
      if(value===today)button.classList.add('is-today');
      const preview=()=>{if(endPhase&&selectable)paintRange(value);};
      button.addEventListener('pointerenter',preview);button.addEventListener('focus',preview);
      button.addEventListener('click',()=>{
        if(!selector){
          if(first && first===last && value>first)last=value;
          else first=last=value;
          phase='complete';
        }else if(endPhase&&value>first){last=value;phase='complete';}else{first=value;last=premium()?nextDay(value):value;phase=kind()==='stay'?'end':'complete';}
        render();
        const fresh=grid.querySelector(`[data-date="${value}"]`);if(fresh&&!fresh.disabled)fresh.focus({preventScroll:true});
      });
      grid.append(button);
    }
    paintRange();
  }
  function render(){renderSummary();renderCalendar();}
  function openBooking(trigger){
    if(selector){
      const choice=trigger?.dataset.experience;
      if(choice&&choice!==kind()){selector.value=choice;resetDates();}
      scrollToSection('reservas',get('qb-title'));
      return;
    }
    opener=trigger?.id==='nav-reserve'?document.querySelector('.menutoggle'):trigger;
    attempted=false;render();showChiDialog(dialog);document.body.classList.add('chi-modal-open');dialog.scrollTop=0;get("qb-title").focus({preventScroll:true});
  }
  if(!selector)get('qb-close').onclick=()=>dialog.close();
  dialog.addEventListener('click',event=>{if(!selector&&event.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{document.body.classList.remove('chi-modal-open');if(opener?.isConnected)opener.focus({preventScroll:true});});
  consult.onclick=()=>{
    attempted=true;renderSummary();
    const invalid=invalidSection();
    if(invalid==='dates'){scrollToSection('qb-date-step',dateToggle);return;}
    if(invalid==='guests'){scrollToSection('qb-guests-section',adults);return;}
    if(invalid==='name'){scrollToSection(selector?'qb-name-step':'qb-name',person);return;}
    if(invalid==='email'){scrollToSection(selector?'qb-email-step':'qb-email',email);return;}
    if(invalid==='privacy'){scrollToSection(selector?'qb-email-step':'qb-privacy',accept);return;}
    if(selectionValid()&&consult.dataset.whatsappUrl){
      window.open(consult.dataset.whatsappUrl,'_blank','noopener,noreferrer');
      sendBooking();
    }
  };
  const card=consult.closest('.qb-card');
  const done=document.createElement('div');done.className='qb-thanks';done.hidden=true;done.tabIndex=-1;
  done.innerHTML='<img src="./assets/img/chi-section-flower.svg" width="48" height="48" alt=""><h3>¡Gracias por escribirnos!</h3><p></p><p class="field-error" role="alert" hidden></p><button type="button" class="textlink">HACER OTRA CONSULTA →</button>';
  card.append(done);
  let sending=null;
  function showForm(){card.classList.remove('is-sent');done.hidden=true;}
  function resetBooking(){
    person.value='';email.value='';accept.checked=false;adults.value='0';children.value='0';sending=null;
    showForm();resetDates();
  }
  async function sendBooking(){
    const data={origin:location.pathname.split('/').pop()||'index.html',form:'Reserva',name:person.value.trim(),email:email.value.trim(),
      activity:selector?label():'',arrival:first,departure:last===first?'':last,adults:adults.value,children:children.value,
      meals:optionalMeals()?mealLabel():'',privacy:'on'};
    const snapshot=JSON.stringify(data);
    if(sending?.snapshot!==snapshot)sending={snapshot,id:window.CHIRequestId()};
    const text=done.querySelector('p'),error=done.querySelector('.field-error');
    error.hidden=true;card.classList.add('is-sent');done.hidden=false;
    text.textContent=window.CHI_BOOKING_CONFIG.contact?'Estamos registrando tu consulta…':window.CHIThanks();
    done.focus({preventScroll:true});done.scrollIntoView({block:'center'});
    if(!window.CHI_BOOKING_CONFIG.contact)return;
    try{text.textContent=window.CHIThanks(await window.CHISend({id:sending.id,...data}));}
    catch{text.textContent='';error.textContent='No pudimos registrar tu consulta. Para que la recibamos, tocá Enviar en WhatsApp.';error.hidden=false;}
  }
  done.querySelector('button').onclick=resetBooking;
  email.addEventListener('input',renderSummary);
  accept.addEventListener('change',renderSummary);
  window.addEventListener('pageshow',event=>{if(event.persisted)resetBooking();});
  dialog.addEventListener('close',()=>{if(!done.hidden)resetBooking();});
  grid.addEventListener('pointerleave',()=>paintRange());
  grid.addEventListener('focusout',()=>requestAnimationFrame(()=>{if(!grid.contains(document.activeElement))paintRange();}));
  for(const [id,difference]of[['qb-prev',-1],['qb-next',1]])get(id).onclick=()=>{const d=new Date(A.parse(viewed));viewed=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+difference,1)).toISOString().slice(0,10);renderCalendar();};
  get('qb-clear').onclick=()=>{first='';last='';phase='start';render();};
  for(const [id,input,step,minimum]of[['qb-adults-minus',adults,-1,Number(adults.min)],['qb-adults-plus',adults,1,1],['qb-children-minus',children,-1,0],['qb-children-plus',children,1,0]])get(id).onclick=()=>{input.value=String(Math.max(minimum,(Number(input.value)||0)+step));render();};
  for(const input of[adults,children]){input.addEventListener('input',render);input.addEventListener('change',render);}
  person.addEventListener('input',renderSummary);
  for(const input of mealInputs)input.addEventListener('change',renderSummary);
  if(get('hero-reserve'))get('hero-reserve').onclick=event=>openBooking(event.currentTarget);
  document.querySelectorAll('[data-book]').forEach(button=>button.onclick=()=>openBooking(button));
  get('nav-reserve').onclick=event=>{const trigger=event.currentTarget;setMenuOpen(false);requestAnimationFrame(()=>openBooking(trigger));};
  function resetDates(){first=last='';phase='start';attempted=false;render();}

  if(selector){
    selector.onchange=resetDates;
    const choices=get('chi-choices');
    if(choices?.tagName==='FORM'){
      choices.addEventListener('submit', event=>{
        if(!event.submitter?.dataset.experience)return;
        event.preventDefault();
        openBooking(event.submitter);
      });
    }else{
      document.querySelectorAll('[data-experience]').forEach(link=>link.addEventListener('click',e=>{
        e.preventDefault();openBooking(link);
      }));
    }
  }
  const requested=new URLSearchParams(location.search).get('reserva');
  if(selector && requested && Array.from(selector.options).some(option=>option.value===requested)){
    selector.value=requested;
  }
  if(!selector&&['stay','day'].includes(requested)){
    openBooking(get('hero-reserve')||get('nav-reserve'));
    history.replaceState(null,'',location.pathname);
  }
  window.addEventListener('pageshow',render);
  render();
})();


;
/* navigation-preview */
(() => {
  const header = document.querySelector('.topbar');
  const toggle = header.querySelector('.menutoggle');
  const drawer = header.querySelector('.menu');
  const backdrop = document.querySelector('.navigation-backdrop');
  const pageRegions = [...document.querySelectorAll('main,.page-content,footer,.wa')];
  let wasOpen = false;
  let lastFocus;
  function synchronizeDrawer() {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    document.body.classList.toggle('navigation-open', open);
    backdrop.classList.toggle('is-visible', open);
    drawer.inert = !open;
    drawer.setAttribute('aria-hidden', String(!open));
    pageRegions.forEach(region => { region.inert = open; });
    if (open && !wasOpen) {
      lastFocus = toggle;
      drawer.querySelector('a').focus({preventScroll:true});
    } else if (!open && wasOpen) {
      (lastFocus || toggle).focus({preventScroll:true});
    }
    wasOpen = open;
  }
  new MutationObserver(synchronizeDrawer).observe(toggle, {attributes:true,attributeFilter:['aria-expanded']});
  backdrop.addEventListener('click', () => setMenuOpen(false));
  document.addEventListener('keydown', event => {
    if (!wasOpen || event.key !== 'Tab') return;
    const targets = [toggle, ...drawer.querySelectorAll('a[href],button:not(:disabled)')];
    const visible = targets.filter(el=>el.getClientRects().length);
    const first = visible[0], last = visible[visible.length - 1];
    if (event.shiftKey && document.activeElement === first) {event.preventDefault();last.focus();}
    else if (!event.shiftKey && document.activeElement === last) {event.preventDefault();first.focus();}
  });
  let queued = false;
  function updateHeader() {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
    queued = false;
  }
  window.addEventListener('scroll', () => {
    if (!queued) {queued=true;requestAnimationFrame(updateHeader);}
  }, {passive:true});
  window.addEventListener('resize', updateHeader);
  window.addEventListener('pageshow', () => {setMenuOpen(false);updateHeader();});
  synchronizeDrawer();
  updateHeader();
})();


;
/* homepage-refinements */
(() => {
  // The shared data-scroll handlers already move each track by one card.
  for (const track of document.querySelectorAll('.carousel-shell .track')) {
    const shell = track.closest('.carousel-shell');
    const previous = shell.querySelector('.carousel-prev');
    const next = shell.querySelector('.carousel-next');
    let frame = 0;
    function syncArrows() {
      const maximum = track.scrollWidth - track.clientWidth;
      previous.disabled = track.scrollLeft <= 2;
      next.disabled = maximum - track.scrollLeft <= 2;
    }
    track.addEventListener('scroll', () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(syncArrows);
    }, { passive: true });
    window.addEventListener('resize', syncArrows);
    window.addEventListener('load', syncArrows);
    syncArrows();
  }
})();


;
/* chi */
(()=>{
const query=new URLSearchParams(location.search);
const intent=document.querySelector('#intent');
if(intent){
 const choice={empresa:6,retiro:5,actividad:3,participar:4}[query.get('motivo')];
 if(choice)intent.selectedIndex=choice;
 const redirect=()=>{if(location.hash==='#retiros')location.replace('experiencias.html#retiros')};
 addEventListener('hashchange',redirect);redirect();
}
const firstStep=document.querySelector('#llegar details');
if(firstStep && matchMedia('(min-width:900px)').matches)firstStep.open=true;

// Keep the selected step in view when a taller preceding step collapses.
const steps=[...document.querySelectorAll('#llegar .route-steps > details')];
for(const step of steps){
 const heading=step.querySelector('summary');
 heading.addEventListener('click',event=>{
  if(step.open)return;
  event.preventDefault();
  for(const other of steps)if(other!==step)other.open=false;
  step.open=true;
  const keepVisible=()=>{
   if(!step.open)return;
   const top=(document.querySelector('.topbar')?.offsetHeight||0)+12;
   const rect=step.getBoundingClientRect();
   const bottom=window.visualViewport?.height||innerHeight;
   if(rect.top<top || rect.bottom>bottom)
    window.scrollTo({top:window.scrollY+rect.top-top,behavior:'instant'});
  };
  keepVisible();
  requestAnimationFrame(keepVisible);
 });
}

// Measure the full label only when the available width changes, including accordion opening.
const labels=new Map();
function fitLabel(label,full){
 const link=label.parentElement;
 if(!link.getClientRects().length)return;
 label.textContent=label.dataset.mobile && matchMedia('(max-width:1049px)').matches ? label.dataset.mobile : full;
 const style=getComputedStyle(link);
 const icon=link.querySelector('svg');
 const room=link.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)
   -(icon?icon.getBoundingClientRect().width+parseFloat(style.columnGap):0);
 if(label.scrollWidth>room+.5 || label.getBoundingClientRect().width>room+.5 || label.getClientRects().length>1 || label.offsetHeight>parseFloat(style.lineHeight)*1.6)label.textContent=label.dataset.short;
}
const resizeLabels=new ResizeObserver(entries=>{
 for(const entry of entries){
  const label=entry.target.querySelector('[data-short]');
  if(label)fitLabel(label,labels.get(label));
 }
});
document.querySelectorAll('.chi-home [data-short], #llegar [data-short]').forEach(label=>{
 labels.set(label,label.textContent);
 const link=label.parentElement;
 link.setAttribute('aria-label',label.textContent);
 resizeLabels.observe(link.parentElement);
 fitLabel(label,label.textContent);
});
document.querySelectorAll("#llegar details").forEach(step=>step.addEventListener("toggle",()=>{
 const label=step.querySelector("[data-short]");
 if(step.open && label)fitLabel(label,labels.get(label));
}));
document.fonts.ready.then(()=>labels.forEach((full,label)=>fitLabel(label,full)));
function initRail(root,track,label){
 const cards=[...track.children];
const arrows=root.querySelector('.space-arrows'),dots=root.querySelector('.space-dots');
let positions=[],active=0;
function select(i){
 const index=Math.max(0,Math.min(i,positions.length-1));
 track.scrollTo({left:positions[index],behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function sync(){
 active=positions.reduce((best,x,i)=>Math.abs(x-track.scrollLeft)<Math.abs(positions[best]-track.scrollLeft)?i:best,0);
 root.querySelector('[data-prev]').disabled=active===0;
 root.querySelector('[data-next]').disabled=active===positions.length-1;
 [...dots.children].forEach((el,i)=>el.setAttribute('aria-current',String(i===active)));
}
function layout(){
 const end=track.scrollWidth-track.clientWidth;
 positions=[...new Set(cards.map(el=>Math.min(end,el.offsetLeft-cards[0].offsetLeft)))];
 arrows.hidden=dots.hidden=end<=1;
 dots.replaceChildren();
 positions.forEach((_,i)=>{
 const btn=document.createElement('button');
 btn.setAttribute('aria-label','Ver '+label+', posición '+(i+1));
 btn.onclick=()=>select(i);dots.append(btn);
 });
 sync();
}
root.querySelector('[data-prev]').onclick=()=>select(active-1);
root.querySelector('[data-next]').onclick=()=>select(active+1);
track.addEventListener('scroll',sync,{passive:true});
track.onkeydown=e=>{
 if(e.target.tagName==='VIDEO')return;
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();select(active+(e.key==='ArrowRight'?1:-1))}
};
new ResizeObserver(layout).observe(track);
layout();
}
const instagram=document.querySelector('.ig-stage');
if(instagram)initRail(instagram,instagram.querySelector('.ig-track'),'publicaciones');
const root=document.querySelector('.voices');
if(!root)return;
const track=root.querySelector('.quotes');
initRail(root,track,'testimonios');
let playing=null;
function stopVideo(){
 if(!playing)return;
 visibility.unobserve(playing.card);
 playing.video.pause();
 playing.video.remove();
 playing.video.removeAttribute('src');
 playing.video.load();
 playing.button.hidden=false;
 playing=null;
}
const visibility=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(entry.target===playing?.card && !entry.isIntersecting)stopVideo();
 }
});
track.addEventListener('click',event=>{
 const button=event.target.closest('.voice-play');
 if(!button)return;
 stopVideo();
 const card=button.closest('.clip');
 const video=document.createElement('video');
 video.playsInline=true;
 video.controls=true;
 video.addEventListener('click',event=>{
  if(event.defaultPrevented || event.target!==video)return;
  event.preventDefault();
  if(video.paused)video.play().catch(()=>{});
  else video.pause();
 });
 video.setAttribute('aria-label',button.getAttribute('aria-label'));
 video.poster=button.querySelector('img').src;
 video.src=button.dataset.video;
 playing={card,button,video};
 button.hidden=true;
 card.append(video);
 visibility.observe(card);
 video.onended=()=>{if(playing?.video===video)stopVideo()};
 video.play().catch(()=>{
  if(playing?.video===video && video.error)stopVideo();
 });
 if(event.detail===0)video.focus({preventScroll:true});
});
window.addEventListener('pagehide',stopVideo);

})();

function openTransportAnswer(){
 const item=document.getElementById('faq-transporte');
 if(item && (location.hash==='#faq-transporte' || (!location.hash && new URLSearchParams(location.search).get('consulta')==='transporte'))){
  item.open=true;
  item.querySelector('summary').focus({preventScroll:true});
  item.scrollIntoView({block:'start',behavior:'instant'});
 }
}
window.addEventListener('hashchange',openTransportAnswer);
openTransportAnswer();
if(document.getElementById('faq-transporte'))window.addEventListener('load',openTransportAnswer,{once:true});


;
/* agenda */
if(document.querySelector('#agenda')){
(()=>{
 const endpoint=window.CHI_BOOKING_CONFIG.agenda;
 if(!endpoint)return;
 const root=document.querySelector('#agenda');
 function add(parent,tag,text){
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
 }
 const date=s=>new Date(s+'T12:00:00Z').toLocaleDateString('es-AR',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
 fetch(endpoint).then(r=>r.json()).then(rows=>{
  if(!Array.isArray(rows)||!rows.length)return;
  root.className='section';
  const wrap=add(root,'div','');wrap.className='wrap';
  add(wrap,'h2','Próximos retiros');
  const grid=add(wrap,'div','');grid.className='upcoming';
  for(const item of rows){
   const card=add(grid,'div','');
   if(/^https:\/\//i.test(item.photo)){
    const photo=add(card,'img','');photo.alt='';photo.loading='lazy';
    const drive=String(item.photo).match(/^https:\/\/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/);
    photo.src=drive?'https://drive.google.com/thumbnail?sz=w1200&id='+drive[1]:item.photo;
    photo.onerror=()=>photo.remove();
   }
   add(card,'h3',item.title);add(card,'p',item.description);
   const person=String(item.organizer||'').trim();
   const handle=person.match(/^(?:@|(?:https?:\/\/)?(?:www\.)?instagram\.com\/)([\w.]{1,30})\/?(?:\?.*)?$/i);
   if(handle)add(card,'a','@'+handle[1]).href='https://www.instagram.com/'+handle[1]+'/';
   else if(person)add(card,'p',person);
   add(card,'p',date(item.start)+(item.start===item.end?'':' — '+date(item.end)));
   add(card,'p',item.location);
   const link=add(card,'a','CONSULTAR DISPONIBILIDAD');link.className='btn';link.href='contacto.html?motivo=participar&retiro='+encodeURIComponent(item.title)+'#contacto';
  }
  root.hidden=false;
 }).catch(()=>console.warn('Agenda no disponible'));
})();

}

;
/* programas */
if(document.querySelector('.sup')){
document.querySelectorAll('.sup').forEach(section => {
  const toggle = section.querySelector('.sup-open');
  const panel = section.querySelector('.sup-panel');
  const close = panel.querySelector('.sup-close');
  function show(open) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'CERRAR PROGRAMA' : 'VER PROGRAMA COMPLETO';
    panel.hidden = !open;
    const target = open ? panel : section;
    (open ? panel : toggle).focus({preventScroll:true});
    const top = window.scrollY + target.getBoundingClientRect().top -
      document.querySelector('.topbar').getBoundingClientRect().height;
    if (open && !reduce) {
      panel.animate([{height:'0px',opacity:0,overflow:'hidden'},{height:panel.scrollHeight+'px',opacity:1,overflow:'hidden'}],
        {duration:300,easing:'ease-out'});
    }
    window.scrollTo({top,behavior:reduce ? 'instant' : 'smooth'});
  }
  toggle.addEventListener('click', () => show(panel.hidden));
  close.addEventListener('click', () => show(false));
  const x = panel.querySelector('.sup-x');
  if (x) {
    x.addEventListener('click', () => show(false));
    const place = () => x.parentElement.style.top = document.querySelector('.topbar').offsetHeight + 10 + 'px';
    toggle.addEventListener('click', place);
    addEventListener('scroll', () => { if (!panel.hidden) place(); }, {passive:true});
  }
  panel.addEventListener('keydown', e => {
    if (e.key === 'Escape') show(false);
  });
});

}

;
/* space-gallery */
if(document.querySelector('.photo-viewer')){
(() => {
  const strip = document.querySelector('.space-strip');
  const links = [...document.querySelectorAll('.space-strip figure a,.collection figure a')];
  const viewer = document.querySelector('.photo-viewer');
  const dots = [...document.querySelectorAll('#espacios .space-dots button')];
  const arrows = document.querySelector('.space-arrows');
  let active = 0;

  function setPosition(index) {
    active = index;
    dots.forEach((dot,i) => dot.setAttribute('aria-current', String(i === index)));


  }
  function offset(link) {
    return link.getBoundingClientRect().left - strip.getBoundingClientRect().left + strip.scrollLeft;
  }
  if (strip) {
    const slides = [...strip.children];
    const end = strip.querySelector('.gallery-end');
    const shortcut = strip.closest('#espacios').querySelector('.tertiary-cta');
    function sync(){
      const last = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2;
      if (end && shortcut) shortcut.style.visibility = last ? 'hidden' : '';
      const distances = slides.map(slide => Math.abs(offset(slide)-strip.scrollLeft));
      setPosition(last ? slides.length-1 : distances.indexOf(Math.min(...distances)));
    }
    function go(index){
      index = (index + slides.length) % slides.length;
      const limit = strip.scrollWidth-strip.clientWidth;
      let left = offset(slides[index]);
      if(index===active-1 && left>=strip.scrollLeft-2){
        left = Math.max(0,...slides.map(offset).filter(x=>x<strip.scrollLeft-2));
      }
      strip.scrollTo({left:Math.min(left,limit),behavior:'instant'});
      sync();
    }
    strip.addEventListener('scroll',sync,{passive:true});
    const observer=new ResizeObserver(sync);
    [strip,...slides].forEach(el=>observer.observe(el));
    dots.forEach((dot,i) => dot.onclick = () => go(i));
    arrows.querySelector('[data-prev]').onclick = () => go(active-1);
    arrows.querySelector('[data-next]').onclick = () => go(active+1);
    sync();
  }
  let enlarged=0;
  const progress = viewer.querySelector('.story-progress');
  const pause = viewer.querySelector('.story-pause');
  const endCard = strip?.querySelector('.gallery-end')?.cloneNode(true);
  const items = endCard ? [...links,endCard] : links;
  const photo = viewer.querySelector('img');
  const caption = viewer.querySelector('div:last-child span');
  if (endCard) {
    endCard.hidden = true;
    photo.after(endCard);
  }
  const bars = items.map(() => progress.appendChild(document.createElement('i')));
  const duration = 6000;
  let elapsed = 0, last = 0, frame = 0, paused = false;
  function tick(now) {
    if (!viewer.open) return;
    if (endCard && !endCard.hidden) {frame = 0;return;}
    if (!paused && !document.hidden && last) elapsed += now-last;
    last = now;
    if (elapsed >= duration) show(enlarged+1);
    bars[enlarged].style.setProperty('--fill', elapsed/duration);
    frame = requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', () => {last = 0});
  function togglePause() {
    paused = !paused;
    pause.textContent = paused ? '▷' : 'Ⅱ';
    pause.setAttribute('aria-label',paused ? 'Reproducir' : 'Pausar');
  }
  pause.onclick = togglePause;
  viewer.addEventListener('close', () => cancelAnimationFrame(frame));
  function show(index) {
    index = (index + items.length) % items.length;
    elapsed = 0;
    last = 0;
    bars.forEach((bar,i) => bar.style.setProperty('--fill',i < index ? 1 : 0));
    enlarged = index;
    if (endCard) {
      const atEnd = items[index] === endCard;
      endCard.hidden = !atEnd;
      photo.hidden = caption.hidden = pause.hidden = atEnd;
      viewer.classList.toggle('at-gallery-end',atEnd);
      if (!atEnd && viewer.open && !frame) frame=requestAnimationFrame(tick);
      if (atEnd) {
        bars[index].style.setProperty('--fill',1);
        return;
      }
    }
    const source = links[index].querySelector('img');
    const image = photo;
    image.src = source.src;
    image.alt = source.alt;
    image.classList.toggle('portrait',(source.naturalHeight||source.height) > (source.naturalWidth||source.width));
    caption.textContent = (index+1)+' / '+links.length+' · '+source.alt;
  }
  links.forEach((link,i) => link.onclick = event => {
    event.preventDefault();
    show(i);
    showChiDialog(viewer);
    paused = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    togglePause();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(tick);
  });
  viewer.querySelector('.viewer-close').onclick = () => viewer.close();
  viewer.querySelector('[data-prev]').onclick = () => show(enlarged-1);
  viewer.querySelector('[data-next]').onclick = () => show(enlarged+1);
  viewer.onkeydown = event => {
    if(event.key === 'ArrowLeft') show(enlarged-1);
    if(event.key === 'ArrowRight') show(enlarged+1);
  };
  if (endCard) {
    let origin;
    endCard.addEventListener('pointerdown', e => {origin = e.clientX});
    endCard.addEventListener('pointercancel', () => {origin = null});
    endCard.addEventListener('pointerup', e => {
      if(origin != null && Math.abs(e.clientX-origin)>40){
        const prevent = event=>event.preventDefault();
        endCard.addEventListener('click',prevent,{once:true});
        setTimeout(()=>endCard.removeEventListener('click',prevent),400);
        show(enlarged-Math.sign(e.clientX-origin));
      }
      origin=null;
    });
  }
  let start;
  photo.onpointerdown = event => {
    start = {x:event.clientX,y:event.clientY};
    photo.setPointerCapture(event.pointerId);
  };
  photo.onpointercancel = () => {start = null};
  photo.onpointerup = event => {
    if (!start) return;
    const dx = event.clientX-start.x, dy = event.clientY-start.y;
    start = null;
    if (Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)) show(enlarged-Math.sign(dx));
    else if (Math.abs(dx)<12 && Math.abs(dy)<12) show(enlarged+(event.clientX<innerWidth/2?-1:1));
  };
})();

}

;
/* contact */
if(document.querySelector('#contact-form')){
(()=>{
 const get=id=>document.getElementById(id);
 const form=get('contact-form'),intent=get('intent'),extra=get('additional'),thanks=get('thanks');
 const organizer=form.hasAttribute('data-organizer');
 const company=form.dataset.organizer==='company';
 if(organizer)intent.value=company?'Encuentros corporativos':'Organizar mi propio retiro';
 const fields=[...form.querySelectorAll('input,select,textarea')];
 const arrival=get('arrival-date'),departure=get('departure-date');
 const A=window.CHIAvailability;
 const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Argentina/Buenos_Aires'}).format(new Date());
 function problem(el){
  const v=el.value.trim();
  if(el.disabled)return '';
  if(el.classList.contains('inquiry-date')){
   if(el.dataset.iso && el.dataset.iso<today())return 'Elegí una fecha a partir de hoy.';
   if(el===departure && arrival.value && v && el.dataset.iso<=arrival.dataset.iso)return 'La salida debe ser posterior a la llegada.';
  }
  switch(el.id){
   case 'name':return !v?'Ingresá tu nombre y apellido.':!(/\p{L}/u.test(v))||/\d/.test(v)?'Revisá tu nombre y apellido. Usá letras, sin números.':'';
   case 'email':return !v?'Ingresá tu email.':el.validity.typeMismatch||!/^\S+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(v)?'Revisá tu email. Ejemplo: nombre@dominio.com':'';
   case 'phone':return v&&!/^\+?\d{7,15}$/.test(v)?'Ingresá entre 7 y 15 dígitos, con un + opcional al inicio.':'';
   case 'company':return el.required&&!v?'Ingresá el nombre de la empresa.':'';
   case 'participants':return el.required&&!v?'Ingresá la cantidad de participantes.':v&&!/^[1-9]\d*$/.test(v)?'Ingresá una cantidad entera mayor que cero.':'';
   case 'intent':return !v?'Seleccioná un motivo de consulta.':'';
   case 'message':return el.required&&!v?'Escribí tu mensaje.':'';
   case 'permission':return !el.checked?'Aceptá la política de privacidad para continuar.':'';
   default:return '';
  }
 }
 function renderError(el,message){
  const id=el.id+'-error';let note=get(id);
  if(!message){
   note?.remove();el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby');return true;
  }
  if(!note){
   note=document.createElement('p');note.className='field-error';note.id=id;note.setAttribute('role','alert');
   (el.id==='permission'?el.parentElement.lastElementChild:el.parentElement).append(note);
  }
  note.textContent=message;el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',id);return false;
 }
 const check=el=>renderError(el,problem(el));
 function adapt(){
  const topic=String(intent.selectedIndex-1);
  for(const field of extra.children){
   field.hidden=!field.dataset.topics.split(' ').includes(topic);
   const input=field.querySelector('input,select');input.disabled=field.hidden;
   if(field.hidden)renderError(input,'');
  }
  extra.hidden=!extra.querySelector('div:not([hidden])');
 }
 intent.addEventListener('change',adapt);
 window.addEventListener('pageshow',adapt);
 adapt();
 for(const el of fields){
  el.addEventListener('blur',()=>check(el));
  el.addEventListener('change',()=>check(el));
  el.addEventListener('input',()=>{
   if(el.id==='phone'||el.id==='participants'){
    const phone=el.id==='phone';
    const clean=(phone&&el.value.startsWith('+')?'+':'')+el.value.replace(/\D/g,'');
    if(clean!==el.value){
     el.value=clean;renderError(el,phone?'Usá solo números y, si querés, un + al inicio.':'Usá solamente números.');return;
    }
   }
   if(el.hasAttribute('aria-invalid'))check(el);
  });
 }
 // Reuse the booking controls and styles without applying its demo inventory to inquiries.
 const modal=get('inquiry-calendar'),days=get('contact-days');
 const nav=document.querySelector('#qb-dates-panel .qb-month-nav').cloneNode(true);
 nav.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
 get('month-controls').append(nav,document.querySelector('#qb-dates-panel .qb-week').cloneNode(true));
 const [prev,next]=nav.querySelectorAll('button');
 let target,month;
 const iso=d=>d.toISOString().slice(0,10);
 const format=(d,opts)=>new Intl.DateTimeFormat('es-AR',{timeZone:'UTC',...opts}).format(d);
 function minimum(){return target===departure&&arrival.dataset.iso>=today()?A.add(arrival.dataset.iso,1):today()}
 function choose(value){
  target.dataset.iso=value;target.value=value?value.split('-').reverse().join('/'):'';
  check(target);
  if(target===arrival)check(departure);
  modal.close();
 }
 function draw(){
  const min=minimum(),start=new Date(month+'-01T00:00:00Z');
  nav.querySelector('h3').textContent=format(start,{month:'long',year:'numeric'});
  prev.disabled=month<=min.slice(0,7);days.replaceChildren();
  for(let n=(start.getUTCDay()+6)%7;n>0;n--)days.append(document.createElement('span'));
  for(let d=new Date(start);iso(d).startsWith(month);d.setUTCDate(d.getUTCDate()+1)){
   const value=iso(d),button=document.createElement('button');
   button.type='button';button.className='qb-day';button.textContent=d.getUTCDate();
   button.disabled=value<min;button.classList.toggle('is-today',value===today());
   button.classList.toggle('is-past',value<today());
   const range=target===arrival||target===departure;
   const selected=value===target.dataset.iso||range&&(value===arrival.dataset.iso||value===departure.dataset.iso);
   button.classList.toggle('is-selected',selected);
   button.classList.toggle('is-range',range&&value>arrival.dataset.iso&&value<departure.dataset.iso);
   button.setAttribute('aria-pressed',String(selected));
   button.setAttribute('aria-label',format(d,{dateStyle:'full'}));
   button.onclick=()=>choose(value);days.append(button);
  }
 }
 function positionCalendar(){
  if(!modal.open)return;
  const r=target.getBoundingClientRect(),v=window.visualViewport;
  const left=(v?.offsetLeft||0)+8,top=(v?.offsetTop||0)+8;
  const right=left+(v?.width||innerWidth)-16,bottom=top+(v?.height||innerHeight)-16;
  if(r.bottom<top||r.top>bottom){modal.close();return}
  const below=bottom-r.bottom-6,above=r.top-top-6;
  const up=below<modal.scrollHeight+2&&above>below;
  modal.style.maxHeight=Math.max(0,up?above:below)+'px';
  modal.style.left=Math.max(left,Math.min(r.left,right-modal.offsetWidth))+'px';
  modal.style.top=(up?r.top-6-modal.offsetHeight:r.bottom+6)+'px';
 }
 window.addEventListener('resize',positionCalendar);
 window.addEventListener('scroll',positionCalendar,true);
 window.visualViewport?.addEventListener('resize',positionCalendar);
 for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
  if(modal.open&&e.target!==target&&!modal.contains(e.target))modal.close();
 });
 modal.addEventListener('keydown',e=>{if(e.key==='Escape'){modal.close();target.focus({preventScroll:true})}});
 function move(step){const d=new Date(month+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+step);month=iso(d).slice(0,7);draw();positionCalendar()}
 prev.onclick=()=>move(-1);next.onclick=()=>move(1);
 get('clear-contact-date').onclick=()=>choose('');
 get('close-contact-date').onclick=()=>modal.close();
 modal.onclick=e=>{if(e.target===modal)modal.close()};
 for(const field of form.querySelectorAll('.inquiry-date')){
  field.onclick=()=>{
   target=field;const min=minimum();
   month=(field.dataset.iso>=min?field.dataset.iso:min).slice(0,7);
   get('calendar-label').textContent=field.labels[0].textContent;
   draw();showChiDialog(modal,false);positionCalendar();
   (days.querySelector('.is-selected:enabled')||days.querySelector(':enabled'))?.focus({preventScroll:true});
  };
  field.onkeydown=e=>{if(['Enter',' ','ArrowDown'].includes(e.key)){e.preventDefault();field.click()}};
 }
 get('privacy-link').onclick=()=>showChiDialog(get('privacy'));
 get('privacy').querySelector('[data-close]').onclick=()=>get('privacy').close();
 const params=new URLSearchParams(location.search);
 const reserva=params.get('reserva');
 if(reserva==='day'||reserva==='stay'){intent.selectedIndex=reserva==='day'?1:2;adapt();}
 const activity=['caballos','dharmawave','dharmawave-premium'].indexOf(params.get('actividad'));
 if(activity>=0)get('activity').selectedIndex=activity+1;
 if(params.has('retiro'))get('retreat').value=params.get('retiro');
 let busy=false,previous='',requestId;
 const send=form.querySelector('[type=submit]'),err=get('send-error');
 const endpoint=window.CHI_BOOKING_CONFIG.contact;
 if(!organizer&&!endpoint){
  send.firstChild.textContent='CONSULTAR POR WHATSAPP ';
  send.classList.add('send-whatsapp');
  const note=document.createElement('p');
  note.className='quiet';
  note.textContent='Se abrirá WhatsApp con tu consulta lista para enviar. Revisala y tocá Enviar para que llegue a CHI.';
  send.parentElement.before(note);
 }
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  const invalid=fields.filter(el=>!check(el));
  if(invalid.length){invalid[0].focus();return}
  if(busy)return;
  const data=new FormData(form);
  const lines=[!organizer?'Hola, quiero hacer una consulta a CHI.':company?'Hola, quiero solicitar una propuesta para un evento corporativo en CHI.':'Hola, quiero consultar disponibilidad para organizar un retiro en CHI.'];
  for(const [key,label] of Object.entries({name:'Nombre',...(!organizer?{intent:'Motivo',activity:'Experiencia',retreat:'Retiro',arrival:'Llegada',departure:'Salida',duration:'Duración'}:{}),company:'Empresa',email:'Email',phone:'WhatsApp',date:'Fecha tentativa',participants:'Participantes',meals:'Alimentación',message:'Mensaje'})){
    const value=data.get(key)?.trim();
    if(value)lines.push(label+': '+value);
  }
  const url=new URL('https://wa.me/'+window.CHI_BOOKING_CONFIG.whatsapp);
  url.searchParams.set('text',lines.join('\n'));
  window.open(url.href,'_blank','noopener,noreferrer');
  err.hidden=true;
  let mailed=false;
  if(endpoint){
    const fieldsData={origin:location.pathname.split('/').pop()||'index.html',form:!organizer?'Consulta':company?'Evento corporativo':'Retiro',...Object.fromEntries(data)};
    const snapshot=JSON.stringify(fieldsData);
    if(snapshot!==previous){requestId=window.CHIRequestId();previous=snapshot}
    busy=true;send.disabled=true;form.setAttribute('aria-busy','true');
    try{
      mailed=await window.CHISend({id:requestId,...fieldsData});
      previous='';
    }catch{
      err.textContent='No pudimos registrar tu consulta. Para que la recibamos, tocá Enviar en WhatsApp.';err.hidden=false;return;
    }finally{busy=false;send.disabled=false;form.removeAttribute('aria-busy')}
  }
  form.reset();fields.forEach(el=>{delete el.dataset.iso;renderError(el,'')});intent.selectedIndex=0;adapt();
  thanks.querySelector('p').textContent=window.CHIThanks(mailed);
  form.hidden=true;thanks.hidden=false;thanks.removeAttribute("aria-hidden");thanks.focus({preventScroll:true});
  thanks.scrollIntoView({block:'nearest'});
 });
 window.addEventListener('pageshow',event=>{if(event.persisted){form.reset();form.hidden=false;thanks.hidden=true;thanks.setAttribute('aria-hidden','true');adapt()}});
 get('again').onclick=()=>{thanks.hidden=true;thanks.setAttribute("aria-hidden","true");form.hidden=false;get('name').focus()};
 if(get('wa'))get('wa').onclick=()=>window.open('https://wa.me/'+window.CHI_BOOKING_CONFIG.whatsapp,'_blank','noopener,noreferrer');
})();

}

;
/* cinema */
if(document.querySelector('.cinema')){
(()=>{
 const dialog=document.querySelector('.cinema'),video=dialog.querySelector('video');
 const warning=document.createElement('p'),direct=document.createElement('a');
 warning.hidden=true;
 direct.textContent='Abrir video';
 warning.append('No se pudo iniciar el video. ',direct);
 dialog.append(warning);
 let url,blob,request;
 function release(){
  request?.abort();
  if(blob)URL.revokeObjectURL(blob);
  request=blob=null;
 }
 function play(){
  video.play().catch(error=>{
   if(dialog.open && error.name==='NotAllowedError')warning.hidden=false;
  });
 }
 // Some mobile browsers require byte ranges. Retry locally if streaming fails.
 video.onerror=async()=>{
  if(!dialog.open || request)return;
  if(blob){warning.hidden=false;return}
  const job=request=new AbortController();
  try{
   const res=await fetch(url,{signal:job.signal});
   if(!res.ok)throw Error();
   const data=await res.blob();
   if(job.signal.aborted)return;
   blob=URL.createObjectURL(data);
   video.src=blob;
   play();
  }catch(e){if(!job.signal.aborted)warning.hidden=false}
  finally{if(request===job)request=null}
 };
 video.onplaying=()=>warning.hidden=true;
 document.querySelectorAll('[data-film]').forEach(button=>button.onclick=()=>{
  const name=button.dataset.film;
  dialog.setAttribute('aria-label',button.getAttribute('aria-label'));
  warning.hidden=true;
  video.poster='./assets/img/'+name+'-start.webp';
  video.muted=name==='Chi-Sobre-Chi';
  video.playsInline=true;
  url=direct.href='./assets/video/'+name+'.mp4?v=47';
  video.src=url;
  showChiDialog(dialog);
  play();
 });
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 dialog.onclose=()=>{release();video.pause();video.removeAttribute('src');video.load()};
})();

}

;
/* hero-film */
if(document.querySelector('.hero-film')){
(()=>{
 const film=document.querySelector('.hero-film');
 if(!film)return;
 const hero=film.closest('.hero'),home=!!film.closest('#inicio');
 const mobile=matchMedia('(max-width:699px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const connection=navigator.connection;
 let visible=home&&hero.getBoundingClientRect().bottom>0&&hero.getBoundingClientRect().top<innerHeight,source='',wants=false,webm=false;
 function update(){
  if(!source||!wants||!visible||document.hidden){film.pause();return}
  film.defaultMuted=true;
  film.muted=true;
  film.playsInline=true;
  if(!film.hasAttribute('src'))film.src='./assets/video/'+source+(webm?'.webm':'.mp4')+(home?'?v=8':'?v=2');
  film.play().catch(()=>{if(film.paused)film.classList.remove('playing')});
 }
 function setup(){
  source=home?(mobile.matches?'Chi-vertical':'drone'):(mobile.matches?'experiencias-hero':'');
  webm=!home&&!!film.canPlayType('video/webm; codecs="vp8"');
  film.pause();film.classList.remove('playing');film.removeAttribute('src');film.load();
  wants=!reduce.matches&&!connection?.saveData&&(home||!['slow-2g','2g','3g'].includes(connection?.effectiveType));
  film.autoplay=!!source&&wants;
  update();
 }
 film.ontimeupdate=()=>{if(film.currentTime>0&&!film.paused)film.classList.add('playing')};
 film.onerror=()=>{
  film.classList.remove('playing');
  if(webm && source && new URL(film.src).pathname.endsWith('.webm')){
   webm=false;film.removeAttribute('src');update();
  }
 };
 if(home){
  let stall;
  film.addEventListener('timeupdate',()=>{
   clearTimeout(stall);
   if(!film.paused)stall=setTimeout(()=>{
    film.classList.remove('playing');
   },3000);
  });
  film.addEventListener('pause',()=>clearTimeout(stall));
  for(const name of ['pause','waiting','error','emptied']){
   film.addEventListener(name,()=>film.classList.remove('playing'));
  }
  film.addEventListener('playing',()=>{if(film.currentTime>0)film.classList.add('playing')});
  function retry(event){
   if((!film.paused&&film.classList.contains("playing"))||!visible||event.target.closest('a,button'))return;
   if(!wants&&event.type!=='click')return;
   wants=true;
   if(film.error)film.load();
   update();
  }
  hero.addEventListener('touchend',retry,{passive:true});
  hero.addEventListener('click',retry);
 }
 if(!home)hero.addEventListener('click',event=>{
  if(!source||event.target.closest('a,button')||film.classList.contains('playing')&&!film.paused)return;
  wants=true;visible=true;update();
 });
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(hero);
 document.addEventListener('visibilitychange',update);
 window.addEventListener('pageshow',update);
 mobile.addEventListener('change',setup);reduce.addEventListener('change',setup);setup();
})();

}

;
/* home-motion */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !window.IntersectionObserver || !Element.prototype.animate) return;
  const desktop = matchMedia('(min-width: 900px)');
  const pending = new Map(), running = new Map();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < .15) continue;
      const parts = pending.get(entry.target);
      observer.unobserve(entry.target);
      pending.delete(entry.target);
      parts?.forEach(({element, delay}) => {
        element.style.removeProperty('opacity');
        if (element.matches(':focus-within') || reduced.matches) return;
        const motion = element.animate([
          {opacity:0, translate:'0 20px'}, {opacity:1, translate:'0 0'}
        ], {duration:800, delay, easing:'cubic-bezier(0.22, 1, 0.36, 1)', fill:'backwards'});
        running.set(element,motion);
        motion.onfinish = motion.oncancel = () => running.delete(element);
      });
    }
  }, {threshold:.15});

  function group(selector, stagger=0, offset=0) {
    const elements = [...document.querySelectorAll(selector)];
    if (!elements.length) return;
    const trigger = elements[0];
    const parts = elements.map((element,index) => {
      element.style.opacity = '0';
      return {element,delay:offset + stagger*index};
    });
    pending.set(trigger,parts);
    observer.observe(trigger);
  }
  function carousel(selector) {
    const track = document.querySelector(selector);
    if (!track) return;
    // Reveal the initial row only. Subsequent swipes and cloned slides stay immediate.
    const cards = [...track.children].filter(card => card.offsetLeft - track.firstElementChild.offsetLeft < track.clientWidth);
    cards.slice(0,4).forEach((card,index) => {
      const element = card;
      pending.set(element,[{element,delay:desktop.matches ? index*100 : 0}]);
      observer.observe(element);
    });
  }
  function finish(target) {
    for (const [trigger,parts] of pending) {
      if (target && !parts.some(p => p.element.contains(target))) continue;
      observer.unobserve(trigger);
      parts.forEach(p => p.element.style.removeProperty('opacity'));
      pending.delete(trigger);
    }
    for (const [element,motion] of running) {
      if (!target || element.contains(target)) motion.cancel();
    }
  }
  document.addEventListener('focusin',event => finish(event.target));
  window.addEventListener('beforeprint',()=>finish());
  reduced.addEventListener('change',()=>finish());

  group('.hero .wrap > *',100);
  group('.welcome p');
  group('#experiencias .sectionhead');
  carousel('#experience-track');
  group('#espacios .sectionhead');
  carousel('#espacios .space-strip');
  document.querySelectorAll('#encuentros .meeting-row').forEach((_,i) => {
    const row = '#encuentros .meeting-row:nth-child('+(i+1)+')';
    group(row+' > img');
    group(row+' .meeting-heading,'+row+' .meeting-description',0,100);
  });
  group('#testimonios .wrap > .eyebrow,#testimonios .wrap > h2');
  carousel('#testimonios .quotes');
  group('#instagram .sectionhead');
  carousel('#instagram .ig-track');
  group('#llegar .wrap > .eyebrow,#llegar .wrap > h2,#llegar .wrap > .quiet');
  group('.route-layout > img');
  group('.route-steps',0,100);
  group('.inquiry-heading');
  group('.inquiry-panel,.inquiry-photo',0,100);
})();


// Acordeones: al abrir una respuesta, que quede dentro de la pantalla
document.addEventListener('click',event=>{
 const trigger=event.target.closest('summary,.faq-item button');
 if(!trigger||trigger.closest('#llegar .route-steps,header,nav,footer,dialog'))return;
 const item=trigger.closest('.faq-item,details');
 setTimeout(()=>{
  if(!item||!(item.open||item.classList.contains('open')))return;
  const top=(document.querySelector('.topbar')?.offsetHeight||0)+12;
  const rect=item.getBoundingClientRect(),bottom=window.visualViewport?.height||innerHeight;
  const move=rect.top<top?rect.top-top:rect.bottom>bottom-12?Math.min(rect.bottom-bottom+12,rect.top-top):0;
  if(move)scrollBy({top:move,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 },350);
});

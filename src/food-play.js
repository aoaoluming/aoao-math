import * as sound from "./audio.js";
// The same open food tin is used when packing and at the pond.
export function foodTin(kind = 0) {
  const pieces = Array.from({ length: 9 }, (_, i) => {
    const x = 33 + (i % 3) * 16, y = 40 + Math.floor(i / 3) * 11;
    return kind ? `<ellipse cx="${x}" cy="${y}" rx="9" ry="4" transform="rotate(-25 ${x} ${y})" fill="#e4bd62" stroke="#a97737" stroke-width="2"/>` : `<circle cx="${x}" cy="${y}" r="5" fill="#b97740" stroke="#85512e" stroke-width="2"/>`;
  }).join('');
  return `<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M18 38H82L77 99H23Z" fill="${kind ? '#d8b7cf' : '#8dbec5'}" stroke="#486d78" stroke-width="4"/><ellipse cx="50" cy="38" rx="33" ry="19" fill="#fff2cf" stroke="#486d78" stroke-width="4"/>${pieces}<ellipse cx="49" cy="82" rx="18" ry="10" fill="#fff3cd"/><path d="M65 82L75 73V91Z" fill="#fff3cd"/><circle cx="40" cy="80" r="2.5" fill="#486d78"/></svg>`;
}

export function foodDrag(host, canvas, pond, choose) {
  let held = null;
  const ghosts=new Set();
  function down(e) {
    const b = e.target.closest('[data-grain]');
    if (!b || held || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    const ghost = document.createElement('div');
    ghost.className = 'food-in-hand'; ghost.innerHTML = foodTin(+b.dataset.grain);
    document.body.append(ghost);ghosts.add(ghost);
    held = { id:e.pointerId, button:b, ghost, x:e.clientX, y:e.clientY, moved:false };
    move(e);
  }
  function move(e) {
    if (held?.id !== e.pointerId) return;
    held.moved ||= Math.hypot(e.clientX-held.x,e.clientY-held.y)>14;
    held.ghost.style.left=e.clientX+'px'; held.ghost.style.top=(e.clientY-38)+'px';
  }
  function end(e) {
    if (held?.id !== e.pointerId) return;
    const h=held; held=null;
    const b=canvas.getBoundingClientRect(), x=(e.clientX-b.left)/b.width*1000, y=(e.clientY-b.top)/b.height*570;
    const valid=e.type==='pointerup' && (((x-500)/420)**2+((y-285)/230)**2<1);
    if(e.type==='pointerup' && (!h.moved || valid)) {
      choose(h.button);h.ghost.remove();ghosts.delete(h.ghost);
      if(h.moved&&valid)pond.feedAt(x,y);
    } else {
      const back=h.button.getBoundingClientRect();
      const animation=h.ghost.animate([{left:h.ghost.style.left,top:h.ghost.style.top,opacity:1},{left:(back.x+back.width/2)+'px',top:(back.y+back.height/2)+'px',opacity:.2}],{duration:180,easing:'ease-out'});
      const remove=()=>{h.ghost.remove();ghosts.delete(h.ghost);};animation.finished.then(remove,remove);sound.effect('tap');
    }
  }
  const events={pointerdown:down,pointermove:move,pointerup:end,pointercancel:end,lostpointercapture:end};
  for(const [type,fn] of Object.entries(events)) host.addEventListener(type,fn);
  return ()=>{for(const g of ghosts)g.remove();ghosts.clear();held?.ghost.remove();for(const [type,fn] of Object.entries(events)) host.removeEventListener(type,fn);};
}

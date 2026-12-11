// Export actual on-screen geometry and painted SVGs; no app source/stylesheets.
()=>{
 const ns='http://www.w3.org/2000/svg',root=document.createElementNS(ns,'svg');root.setAttribute('xmlns',ns);root.setAttribute('viewBox',`0 0 ${innerWidth} ${innerHeight}`);root.setAttribute('width',innerWidth);root.setAttribute('height',innerHeight);
 const add=(tag,attrs,parent=root)=>{const e=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);parent.append(e);return e;};
 add('rect',{width:innerWidth,height:innerHeight,fill:'#f7efdd'});
 const opacityAt=e=>{let value=1;for(let n=e;n&&n!==document.body;n=n.parentElement)value*=Number(getComputedStyle(n).opacity);return value;};
 const host=document.body;
 for(const e of host.querySelectorAll('*')){
  if(e.closest('svg')&&e.tagName.toLowerCase()!=='svg')continue;
  const r=e.getBoundingClientRect(),c=getComputedStyle(e);if(!r.width||!r.height||c.display==='none'||c.visibility==='hidden'||Number(c.opacity)===0)continue;
  if(r.right<0||r.left>innerWidth||r.top>innerHeight||r.bottom<0)continue;
  if(e.tagName.toLowerCase()==='svg'){
   const clone=e.cloneNode(true);clone.setAttribute('x',r.x);clone.setAttribute('y',r.y);clone.setAttribute('width',r.width);clone.setAttribute('height',r.height);
   const original=[e,...e.querySelectorAll('*')],copies=[clone,...clone.querySelectorAll('*')];original.forEach((o,i)=>{const s=getComputedStyle(o),z=copies[i];if(s.display==='none'||s.visibility==='hidden'||Number(s.opacity)===0){z.setAttribute('display','none');}else if(Number(s.opacity)!==1)z.setAttribute('opacity',s.opacity);z.removeAttribute('class');z.style.removeProperty('animation');});
   clone.style.opacity=opacityAt(e);root.append(clone);continue;
  }
  const bg=c.backgroundColor,border=parseFloat(c.borderTopWidth);if(bg!=='rgba(0, 0, 0, 0)'||border){add('rect',{x:r.x,y:r.y,width:r.width,height:r.height,rx:Math.min(35,parseFloat(c.borderRadius)||0),fill:bg==='rgba(0, 0, 0, 0)'?'none':bg,stroke:border?c.borderTopColor:'none','stroke-width':border,opacity:opacityAt(e)});}
  for(const t of e.childNodes){if(t.nodeType!==Node.TEXT_NODE||!t.textContent.trim())continue;const range=document.createRange();range.selectNodeContents(t);const q=range.getBoundingClientRect();if(!q.width)continue;const text=add('text',{x:q.x,y:q.y+parseFloat(c.fontSize)*.84,'font-size':c.fontSize,'font-family':'sans-serif','font-weight':c.fontWeight,fill:c.color,opacity:opacityAt(e)});text.textContent=t.textContent.trim();}
 }
 return new XMLSerializer().serializeToString(root).replace(/></g,'>\n<');
}

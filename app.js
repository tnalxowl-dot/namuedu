const $=q=>document.querySelector(q);
const cv=$('canvas');
function draw(){
 const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio,2),c=cv.getContext('2d');
 cv.width=w*d;cv.height=h*d;c.scale(w*d,h*d);
 for(let i=0;i<=88;i++){
 let t=i/88;c.beginPath();c.moveTo(.23+t*.43,1.18);
 c.bezierCurveTo(.55+t*.29,.61-t*.14,.64+t*.04,1.35-t*1.5,1.08,.56-t*.82);
 c.strokeStyle='hsla('+(92+t*49)+',52%,'+(45-t*16)+'%,.65)';c.lineWidth=.00125;c.stroke()
 }
}
draw();window.addEventListener('resize',draw);
const menu=$('#menu'),nav=$('nav');
function toggle(open){nav.classList.toggle('open',open);menu.textContent=open?'닫기':'메뉴';menu.setAttribute('aria-expanded',open)}
menu.onclick=()=>toggle(!nav.classList.contains('open'));nav.onclick=()=>toggle(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
const links=Array.from(nav.querySelectorAll('a'));
function updateMenu(){
 const line=$('header').getBoundingClientRect().bottom+45;
 const current=links.filter(a=>$(a.hash).getBoundingClientRect().top<=line).pop();
 for(const a of links){
  if(a===current)a.setAttribute('aria-current','location');
  else a.removeAttribute('aria-current');
 }
}
['scroll','resize','load','pageshow'].forEach(event=>window.addEventListener(event,updateMenu));
new ResizeObserver(updateMenu).observe($('main'));
updateMenu();
function syncOther(){
 const other=$('#course').value==='기타';
 $('#otherLabel').hidden=!other;
 $('#otherLabel input').disabled=!other;
}
$('#course').onchange=syncOther;
window.addEventListener('pageshow',syncOther);
document.querySelectorAll('#subjects details').forEach(item=>{
 item.querySelector('a').onclick=()=>{$('#course').value=item.querySelector('summary span').textContent;syncOther()};
});
const form=$('form'),msg=$('#statusText');
const quote=form.elements.namedItem('견적서 요청');
function updateSubmit(){ $('#inquire').textContent=quote.checked?'견적 문의하기':'문의하기' }
quote.addEventListener('change',updateSubmit);
window.addEventListener('pageshow',updateSubmit);
updateSubmit();
let sending=false;
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(sending)return;
 const data=new FormData(form);
 const kind=quote.checked?'견적 요청':'교육 문의';
 data.set('subject','[나무 에듀] '+kind+' - '+data.get('기관명').trim().replace(/[\r\n]/g,' ').slice(0,70));
 data.set('문의 유형',kind);
 const submit=$('#inquire');
 sending=true;submit.disabled=true;submit.textContent='전송 중…';msg.textContent='';
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),20000);
 try {
  const res=await fetch(form.action,{method:'POST',body:data,headers:{Accept:'application/json'},signal:controller.signal});
  const result=await res.json();
  if(!res.ok || result.errors?.length || result.ok===false){
   msg.textContent='접수되지 않았습니다. 입력 내용을 확인한 뒤 다시 시도하거나 하단 이메일로 문의해 주세요.';
   return;
  }
  form.reset();syncOther();
  msg.textContent=(kind==='견적 요청'?'견적 요청이':'교육 문의가')+' 접수되었습니다. 입력하신 이메일로 답변드리겠습니다.';
 } catch {
  msg.textContent='접수 여부를 확인하지 못했습니다. 입력 내용은 유지됩니다. 하단 이메일로 문의해 주세요.';
 } finally {
  clearTimeout(timer);sending=false;submit.disabled=false;updateSubmit();
 }
});

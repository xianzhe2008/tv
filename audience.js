(()=>{
 const panel=document.querySelector('#visitors'), checkbox=panel.querySelector('input'), message=panel.querySelector('output');
 const prefix='xztv8d72a91', off=prefix+'Off', seen=prefix+'Seen';
 let storage, current=0;
 try{storage=localStorage;checkbox.checked=(storage.getItem(off)??(navigator.globalPrivacyControl||navigator.doNotTrack==='1'?'1':'0'))==='0'}catch{checkbox.disabled=true}
 const cells=Array.from(panel.querySelectorAll('[data-counter]'));
 async function read(cell,seq){
  const name=cell.dataset.counter,key=prefix+name;
  if(seq!==current||!checkbox.checked)return;
  const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),9000);
  try{
   const hit=name==='web'&&!storage.getItem(seen);
   const res=await fetch('https://countapi.mileshilliard.com/api/v1/'+(hit?'hit':'get')+'/'+key,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
   const data=await res.json();
   if(!hit&&res.status===404&&data.error==='Key not found'){if(seq===current)cell.textContent='0';return}
   if(!res.ok||data.key!==key||!Number.isSafeInteger(data.value)||data.value<0)throw Error();
   if(hit)storage.setItem(seen,'1');
   if(seq===current)cell.textContent=data.value.toLocaleString('zh-CN');
  }catch{if(seq===current)cell.textContent='—'}finally{clearTimeout(timer)}
 }
 function update(){
  const seq=++current;
  cells.forEach(c=>c.textContent='—');
  message.textContent=checkbox.disabled?'浏览器存储不可用，统计已暂停。':checkbox.checked?'破折号表示暂时无法读取。':'已暂停统计。';
  if(!checkbox.checked)return;
  for(const cell of cells){
   const run=()=>read(cell,seq);
   if(cell.dataset.counter==='web'&&navigator.locks)navigator.locks.request(prefix,run);else run();
  }
 }
 checkbox.onchange=()=>{try{storage.setItem(off,checkbox.checked?'0':'1')}catch{checkbox.checked=false;checkbox.disabled=true}update()};
 addEventListener('storage',e=>{if(e.key===off){checkbox.checked=e.newValue==='0';update()}});
 update();
})();

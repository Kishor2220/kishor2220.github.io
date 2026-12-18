const $ = s => document.querySelector(s);
const root=document.documentElement;
function labelTheme(){
  $('#theme').ariaLabel='Switch to '+(root.dataset.theme==='dark'?'light':'dark')+' mode';
}
labelTheme();
$('#theme').onclick=()=>{
  root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
  try{localStorage.theme=root.dataset.theme}catch{}
  labelTheme();
};
function menu(open){
  $('#nav').classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',String(open));
}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
for(let i=0;i<35;i++){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d',`M0 ${290+i*4} C220 ${300-i*8} 340 ${600-i*6} 540 ${240+i*3} S770 ${145+i*8} 840 ${150+i*4}`);
  path.setAttribute('fill','none');
  path.setAttribute('stroke','currentColor');
  path.setAttribute('stroke-width','.8');
  path.setAttribute('stroke-dasharray','1 4');
  path.setAttribute('opacity',Math.sin(Math.PI*i/35));
  $('#waves').append(path);
}
const dialog=$('#demo'),base='https://github.com/Kishor2220/Kishor2220/blob/main/examples/';
let timer;
$('#close').onclick=()=>dialog.close();
dialog.onclose=()=>clearInterval(timer);
dialog.onclick=e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}};
document.querySelectorAll('[data-demo]').forEach(button=>button.onclick=()=>{
  if(button.dataset.demo==='return')returns();else drive();
  dialog.showModal();dialog.scrollTop=0;
});
function returns(){
  $('#demoName').textContent='ReturnIQ-360';
  $('#body').innerHTML=`<p>Follow a delivered item from an order file to a report. Each item can be returned only once.</p>
  <div class="pipe"><span>CSV</span><span>PostgreSQL</span><span>Python</span><span>SQL views</span><span>Power BI</span></div>
  <div class="control"><label for="item">Order · item</label><select id="item"><option>1042 · 2</option><option>1043 · 1</option><option>1045 · 3</option></select><button class="btn primary" id="run">Simulate return</button><button class="more" id="reset">Reset</button></div>
  <div id="status" role="status">Choose an item, then run the pipeline. The preview shows estimated costs for the selected item.</div>
  <div class="report"><h3>Handling costs · <span id="total"></span></h3><small>Power BI preview recreated in the browser with simulated data. Refund excluded.</small>
  ${['Pickup','Inspection','Repair'].map(n=>'<div class="cost"><span>'+n+'</span><b></b><strong></strong></div>').join('')}
  <div id="running" style="margin-top:18px;font-weight:600"></div></div>
  <a class="more" href="${base}eligible.sql">View eligibility SQL ↗</a>`;
  const costs=[[15,5,10],[10,5,5],[18,7,25]],processed=new Set();
  const item=$('#item'),run=$('#run'),status=$('#status'),steps=[...document.querySelectorAll('.pipe span')];
  let sum=0;
  function preview(){
    const values=costs[item.selectedIndex];
    $('#total').textContent='R$ '+values.reduce((s,n)=>s+n,0);
    document.querySelectorAll('.cost').forEach((row,i)=>{
      row.querySelector('b').style.width=(values[i]*4)+'%';
      row.querySelector('strong').textContent='R$ '+values[i];
    });
    $('#running').textContent='Processed items: '+processed.size+'  ·  Total: R$ '+sum;
  }
  function clearSteps(){steps.forEach(step=>step.classList.remove('on'))}
  function ready(){clearInterval(timer);run.disabled=item.disabled=false;run.textContent='Simulate return'}
  item.onchange=()=>{clearSteps();preview();status.textContent=processed.has(item.value)?'This item was already returned. Run again to test duplicate prevention.':'Ready to simulate this item.'};
  $('#reset').onclick=()=>{ready();clearSteps();processed.clear();sum=0;item.selectedIndex=0;preview();status.textContent='Simulation reset. All three sample items are available.'};
  run.onclick=()=>{
    const duplicate=processed.has(item.value);
    const messages=['Read the order and item IDs from the sample row.',duplicate?'Duplicate skipped. This order and item pair already has a return.':'Validate delivery and check the order and item IDs against existing returns.','Calculate pickup, inspection and repair costs.','Save the case and sum the costs in a reporting view.','Report updated for item '+item.value+'. Try the same item again to test duplicate prevention.'];
    run.disabled=item.disabled=true;run.textContent='Processing…';let i=0;
    function step(){
      clearSteps();steps[i].classList.add('on');status.textContent=messages[i];
      if(i===1&&duplicate){ready();return}
      if(i===4){processed.add(item.value);sum+=costs[item.selectedIndex].reduce((s,n)=>s+n,0);preview();ready();return}
      i++;
    }
    step();timer=setInterval(step,600);
  };
  preview();
}
function drive(){
  $('#demoName').textContent='Drive Sentinel';
  $('#body').innerHTML=`<p>Move the event along a shared clock. Each camera supplies its nearest frame within 50 ms. The timestamps are synthetic and the cover image is illustrative.</p>
  <div class="control"><button class="btn primary" id="brake">Brake</button><button class="btn primary" id="clutch">Clutch</button><label><input type="checkbox" id="gap" checked> Cabin dropout</label></div>
  <div class="report"><label for="time">Pedal event · <strong id="ms"></strong></label>
  <input id="time" type="range" min="950" max="2050" value="1010">
  <div class="control" style="justify-content:space-between"><small>950 ms</small><small>2,050 ms</small></div><div id="matches" aria-live="polite"></div></div>
  <p id="note"></p><a class="more" href="${base}sync.py">View frame matching in Python ↗</a>`;
  const time=$('#time'),gap=$('#gap');
  function update(){
    const t=Number(time.value);
    $('#ms').textContent=t+' ms';
    let count=0;
    $('#matches').innerHTML=['Driver','Cabin'].map((camera,i)=>{
      const frames=i?[947,981,1015,1048]:[967,1001,1034];
      if(!i||!gap.checked){
        for(let j=1;j<=27;j++)frames.push(frames[frames.length-1]+(j%3===0?34:33));
        frames.push(...(i?[1974,2008,2041]:[1967,2000,2033]));
      }
      const frame=frames.reduce((a,b)=>Math.abs(a-t)<=Math.abs(b-t)?a:b);
      const delta=frame-t,match=Math.abs(delta)<=50;
      if(match)count++;
      return '<div class="readout"><span>'+camera+' camera</span><strong>'+(match?frame+' ms ('+(delta>0?'+':'')+delta+' ms)':'No matching frame')+'</strong></div>';
    }).join('');
    $('#note').textContent=count===2?'Both frames are available for review. Try the clutch event with cabin dropout enabled.':'The cabin frame is missing. Switch off cabin dropout to restore the stream.';
  }
  time.oninput=gap.onchange=update;
  $('#brake').onclick=()=>{time.value=1010;update()};
  $('#clutch').onclick=()=>{time.value=1995;update()};
  update();
}

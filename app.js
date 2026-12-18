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
  const demos={return:returns,drive,pulse,verify};
  demos[button.dataset.demo]();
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

function hackathon(name, project, stack, intro, content, note){
  $('#demoName').textContent=name;
  $('#body').innerHTML=`
    <div class="tags">${stack.map(item=>'<span>'+item+'</span>').join('')}</div>
    <p>${intro}</p>
    ${content}
    <div class="demo-info">${note}</div>
    <a class="demo-source" href="https://github.com/Kishor2220/${project}">
      <svg class="i"><use href="#gh"/></svg> Private repository · access required ↗
    </a>`;
}

function pulse(){
  hackathon('StackPulse','stackpulse-avishkar26',['AVISHKAR ’26','Next.js','Node.js','Supabase'],
    'StackPulse checks websites and APIs, tracks response times and shares outages on a public status page. Try three failed checks in a row, then restore the service.',
    `<div class="report">
      <h3>Sample checkout API</h3>
      <div class="trail" aria-hidden="true"></div>
      <div id="outcome" role="status"></div>
      <div class="control">
        <button class="btn primary" id="fail">Fail check</button>
        <button class="btn" id="pass">Pass check</button>
        <button class="more" id="reset">Reset</button>
      </div></div>`,
    'This simulation uses sample HTTP responses. In the prototype, a background worker checks the endpoint and can email the owner when an incident opens or resolves.');
  const history=[];
  let failures=0;
  function draw(message){
    $('.trail').innerHTML=history.map(code=>'<span class="'+(code===200?'ok':'fail')+'">'+code+'</span>').join('');
    $('#outcome').textContent=message;
  }
  function reset(){
    history.splice(0,history.length,200,200,200);
    failures=0;
    draw('Operational. The last three checks returned HTTP 200.');
  }
  function check(code){
    history.push(code);
    if(history.length>7)history.shift();
    if(code===200){
      draw(failures>=3?'Incident resolved. The API returned HTTP 200.':'Operational. The failure count is back to zero.');
      failures=0;
    }else{
      failures++;
      draw(failures>=3?'Incident open. The public status page shows an outage after '+failures+' consecutive failures.':'HTTP 503 · '+failures+' of 3 consecutive failures. No incident yet.');
    }
  }
  $('#fail').onclick=()=>check(503);
  $('#pass').onclick=()=>check(200);
  $('#reset').onclick=reset;
  reset();
}

function verify(){
  const fields=[
    ['Net weight','Net wt. 250 g','250 g'],
    ['Retail price','MRP ₹180','₹180'],
    ['Packing date','Packed 04/2026','04/2026'],
    ['Origin','Origin India','India']
  ];
  hackathon('SmartVerify','Smartverify',['React','FastAPI','PaddleOCR','OpenCV'],
    'SmartVerify reads text from package photos and shows inspectors where each value came from. Choose a field to find it on this sample label.',
    `<div class="report">
      <div class="inspection">
        <div class="labelcard"><h3>Green Tea</h3>${fields.map(f=>'<div>'+f[1]+'</div>').join('')}</div>
        <div class="fieldlist" role="group" aria-label="Label fields">${fields.map(f=>'<button>'+f[0]+'</button>').join('')}</div>
      </div>
      <div id="evidence" role="status" style="margin-top:18px;font-weight:700"></div>
    </div>`,
    'This walkthrough uses prepared sample results. The prototype uses optical character recognition (OCR) and the position of text on a package to pair each field with its value.');
  const buttons=Array.from(document.querySelectorAll('.fieldlist button'));
  const regions=document.querySelectorAll('.labelcard div');
  function select(i){
    buttons.forEach((button,j)=>{
      button.setAttribute('aria-pressed', String(j===i));
      regions[j].classList.toggle('selected',j===i);
    });
    $('#evidence').textContent=fields[i][0]+' · '+fields[i][2];
  }
  buttons.forEach((button,i)=>button.onclick=()=>select(i));
  select(0);
}

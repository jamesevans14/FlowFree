(() => {
  const KEY = "cycle-tracker-v1";
  const $ = id => document.getElementById(id);
  let records = load();
  let viewDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  let editingId = null;
  const dateOnly = s => { const [y,m,d]=s.split("-").map(Number); return new Date(y,m-1,d); };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  const addDays = (d,n) => { const x=new Date(d); x.setDate(x.getDate()+n); return x; };
  const daysBetween = (a,b) => Math.round((dateOnly(iso(b))-dateOnly(iso(a)))/86400000);
  const fmt = d => d.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
  const fmtShort = d => d.toLocaleDateString("en-GB",{day:"numeric",month:"short"});
  function load(){ try { const v=JSON.parse(localStorage.getItem(KEY)||"[]"); return Array.isArray(v)?v:[]; } catch { return []; } }
  function save(){ localStorage.setItem(KEY,JSON.stringify(records)); }
  function sorted(){ return [...records].sort((a,b)=>a.start.localeCompare(b.start)); }
  function averageCycle(){
    const r=sorted(), gaps=[];
    for(let i=1;i<r.length;i++){const n=daysBetween(dateOnly(r[i-1].start),dateOnly(r[i].start));if(n>=15&&n<=60)gaps.push(n);}
    return gaps.length ? Math.round(gaps.reduce((a,b)=>a+b,0)/gaps.length) : 28;
  }
  function averageDuration(){
    const vals=records.filter(r=>r.end&&daysBetween(dateOnly(r.start),dateOnly(r.end))>=0&&daysBetween(dateOnly(r.start),dateOnly(r.end))<=9).map(r=>daysBetween(dateOnly(r.start),dateOnly(r.end))+1);
    return vals.length?Math.round(vals.reduce((a,b)=>a+b,0)/vals.length):5;
  }
  function estimate(){
    const r=sorted(); if(!r.length)return null;
    const today=dateOnly(iso(new Date())); const cycle=averageCycle();
    const past=r.filter(x=>dateOnly(x.start)<=today);
    const last=past.length?dateOnly(past[past.length-1].start):dateOnly(r[r.length-1].start);
    let next=addDays(last,cycle);
    while(next<today)addDays(next,cycle),next=addDays(next,cycle);
    // Keep a future recorded start as the next actual cycle if it is nearer.
    const future=r.find(x=>dateOnly(x.start)>today);
    if(future&&dateOnly(future.start)<next) next=dateOnly(future.start);
    const ov=addDays(next,-14), fertileStart=addDays(ov,-5);
    const day=Math.max(1,daysBetween(last,today)+1);
    return {cycle,next,ov,fertileStart,last,day,duration:averageDuration()};
  }
  function renderOverview(){
    const e=estimate(),today=new Date();
    $("todayLabel").textContent=today.toLocaleDateString("en-GB",{day:"numeric",month:"short"});
    if(!e){$("cycleDay").textContent="Welcome";$("cycleSub").textContent="Add a period start date to begin";$("nextPeriod").textContent="—";$("ovulation").textContent="—";$("cycleProgress").style.width="0%";return;}
    $("cycleDay").textContent=`Day ${e.day}`;
    const until=daysBetween(dateOnly(iso(today)),e.ov);
    $("cycleSub").textContent=until>0?`Estimated ovulation in ${until} day${until===1?"":"s"}`:until===0?"Estimated ovulation today":`Estimated ovulation was ${Math.abs(until)} day${Math.abs(until)===1?"":"s"} ago`;
    $("nextPeriod").textContent=fmtShort(e.next);
    $("ovulation").textContent=fmtShort(e.ov);
    $("cycleProgress").style.width=`${Math.min(100,Math.max(3,(e.day/e.cycle)*100))}%`;
  }
  function dayClasses(d){
    const e=estimate(); let c=[];
    if(d.getTime()===dateOnly(iso(new Date())).getTime())c.push("today");
    if(records.some(r=>{const s=dateOnly(r.start),end=r.end?dateOnly(r.end):addDays(s,averageDuration()-1);return d>=s&&d<=end;}))c.push("period");
    if(e){
      // Show predicted period after the last recorded/estimated next start.
      const nextEnd=addDays(e.next,e.duration-1);
      if(d>=e.next&&d<=nextEnd)c.push("period");
      if(d>=e.fertileStart&&d<=e.ov)c.push("fertile");
      if(d.getTime()===e.ov.getTime())c.push("ovulation");
    }
    return c.join(" ");
  }
  function renderCalendar(){
    const y=viewDate.getFullYear(),m=viewDate.getMonth(),first=new Date(y,m,1),offset=(first.getDay()+6)%7,count=new Date(y,m+1,0).getDate();
    $("monthTitle").textContent=viewDate.toLocaleDateString("en-GB",{month:"long",year:"numeric"});
    const cal=$("calendar");cal.innerHTML="";
    for(let i=0;i<offset;i++){const el=document.createElement("div");el.className="day empty";cal.append(el);}
    for(let n=1;n<=count;n++){const d=new Date(y,m,n),el=document.createElement("div");el.className=`day ${dayClasses(d)}`;el.innerHTML=`<span class="number">${n}</span>`;cal.append(el);}
  }
  function renderRecords(){
    const list=$("recordsList"),r=sorted().reverse();list.innerHTML="";
    if(!r.length){list.innerHTML='<p class="empty">No periods added yet. Add your most recent period start date to get started.</p>';return;}
    r.forEach(rec=>{const row=document.createElement("div");row.className="record";const left=document.createElement("div");const strong=document.createElement("div");strong.className="record-date";strong.textContent=fmt(dateOnly(rec.start));const detail=document.createElement("div");detail.className="record-detail";detail.textContent=rec.end?`Ended ${fmtShort(dateOnly(rec.end))}`:"End date not recorded";left.append(strong,detail);const btn=document.createElement("button");btn.textContent="Edit";btn.addEventListener("click",()=>openDate(rec.id));row.append(left,btn);list.append(row);});
  }
  function render(){renderOverview();renderCalendar();renderRecords();}
  function openDate(id=null){
    editingId=id;const rec=records.find(r=>r.id===id);
    $("dialogTitle").textContent=rec?"Edit period":"Add period";
    $("startDate").value=rec?.start||iso(new Date());$("endDate").value=rec?.end||"";
    $("deleteDate").classList.toggle("hidden",!rec);$("dateDialog").showModal();
  }
  function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200);}
  $("addBtn").addEventListener("click",()=>openDate());
  $("prevMonth").addEventListener("click",()=>{viewDate=new Date(viewDate.getFullYear(),viewDate.getMonth()-1,1);renderCalendar();});
  $("nextMonth").addEventListener("click",()=>{viewDate=new Date(viewDate.getFullYear(),viewDate.getMonth()+1,1);renderCalendar();});
  $("dateForm").addEventListener("submit",e=>{
    if(e.submitter?.value==="cancel")return;
    e.preventDefault();const start=$("startDate").value,end=$("endDate").value;
    if(!start){toast("Please choose a start date.");return;}
    if(end&&end<start){toast("The end date can't be before the start date.");return;}
    if(records.some(r=>r.start===start&&r.id!==editingId)){toast("A period with that start date already exists.");return;}
    const item={id:editingId||`${Date.now()}-${Math.random().toString(16).slice(2)}`,start,end};
    records=records.filter(r=>r.id!==editingId);records.push(item);records.sort((a,b)=>a.start.localeCompare(b.start));save();$("dateDialog").close();render();toast("Period date saved.");
  });
  $("deleteDate").addEventListener("click",()=>{if(!editingId)return;records=records.filter(r=>r.id!==editingId);save();$("dateDialog").close();render();toast("Record deleted.");});
  $("settingsBtn").addEventListener("click",()=>$("settingsDialog").showModal());
  $("exportBtn").addEventListener("click",()=>{
    const blob=new Blob([JSON.stringify({format:"cycle-tracker-backup-v1",records},null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="cycle-tracker-backup.json";a.click();URL.revokeObjectURL(url);toast("Backup exported.");
  });
  $("importFile").addEventListener("change",async e=>{
    const file=e.target.files[0];if(!file)return;
    try{const data=JSON.parse(await file.text());if(data.format!=="cycle-tracker-backup-v1"||!Array.isArray(data.records))throw Error();const valid=data.records.every(r=>r&&typeof r.start==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(r.start)&&(!r.end||(/^\d{4}-\d{2}-\d{2}$/.test(r.end)&&r.end>=r.start)));if(!valid)throw Error();records=data.records.map(r=>({id:r.id||`${Date.now()}-${Math.random()}`,start:r.start,end:r.end||""}));save();render();toast("Backup imported.");}catch{toast("That backup file doesn't look valid.");}e.target.value="";
  });
  if("serviceWorker" in navigator && location.protocol!=="file:")navigator.serviceWorker.register("./sw.js").catch(()=>{});
  render();
})();
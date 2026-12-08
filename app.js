const $=id=>document.getElementById(id),KEY="mrx-shift-v2",THEME_KEY="mrx-shift-theme-v1";
const MRX_BACKUP_KEY="mrx-update-backups-v1";
function backupPersonalData(){
 try{
  const snapshot={savedAt:new Date().toISOString(),data:{}};
  for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith("mrx-")&&k!==MRX_BACKUP_KEY)snapshot.data[k]=localStorage.getItem(k)}
  if(!Object.keys(snapshot.data).length)return;
  const history=JSON.parse(localStorage.getItem(MRX_BACKUP_KEY)||"[]");
  if(history[0]?.savedAt===snapshot.savedAt)return;
  history.unshift(snapshot);localStorage.setItem(MRX_BACKUP_KEY,JSON.stringify(history.slice(0,3)));
 }catch(e){console.warn("MRX Shift: резервная копия настроек не создана",e)}
}
backupPersonalData();

const base={theme:"midnight",cycle:"2/2",start:"08:00",end:"22:00",pay:"5666",payMode:"shift",hourlyRate:"",monthlySalary:"",advance:"",payouts:[{day:20,start:1,end:15},{day:5,start:16,end:31}],anchor:"2026-12-04",workDays:2,offDays:2,overrides:{},assignments:{},timeOff:{},templates:[],shiftTypes:[{id:"day",name:"Дневная",start:"08:00",end:"22:00",color:"#38D99A",rate:""},{id:"night",name:"Ночная",start:"20:00",end:"08:00",color:"#788DFF",rate:""},{id:"24h",name:"Суточная",start:"08:00",end:"08:00",color:"#E7A64B",rate:""}]};
function load(){try{const current=localStorage.getItem(KEY);const legacy=localStorage.getItem("mrx-shift-v1");const parsed=JSON.parse(current||legacy||"{}");const merged={...base,...parsed,payouts:Array.isArray(parsed.payouts)?parsed.payouts:base.payouts,overrides:parsed.overrides||{},assignments:parsed.assignments||{},timeOff:parsed.timeOff||{},templates:Array.isArray(parsed.templates)?parsed.templates:[],shiftTypes:Array.isArray(parsed.shiftTypes)&&parsed.shiftTypes.length?parsed.shiftTypes:base.shiftTypes};if(!current&&legacy)localStorage.setItem(KEY,JSON.stringify(merged));return merged}catch(e){return {...base,overrides:{}}}}
let s=load(),view=new Date();view.setDate(1);let selected=null;
const deviceTimeZone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||"local";
if(!s.timeZone)s.timeZone=deviceTimeZone();
if(s.start==="08:00"&&s.end==="20:00"&&!s.pay){s.end="22:00";s.pay="5666";s.payMode="shift";const dayType=s.shiftTypes?.find(t=>t.id==="day");if(dayType&&dayType.start==="08:00"&&dayType.end==="20:00")dayType.end="22:00";}
const themes=["midnight","obsidian","pearl"];
function applyTheme(name){const theme=themes.includes(name)?name:"midnight";s.theme=theme;document.documentElement.setAttribute("data-theme",theme);if(document.body)document.body.setAttribute("data-theme",theme);const picker=$("themeSelect");if(picker&&picker.value!==theme)picker.value=theme;const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=theme==="pearl"?"#f3f5f9":theme==="obsidian"?"#090909":"#090d18";try{localStorage.setItem(THEME_KEY,theme);localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}document.documentElement.style.colorScheme=theme==="pearl"?"light":"dark";}
const key=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const date=k=>{const a=k.split("-").map(Number);return new Date(a[0],a[1]-1,a[2])};
const hours=()=>{const a=s.start.split(":").map(Number),b=s.end.split(":").map(Number);return (((b[0]*60+b[1]-a[0]*60-a[1]+1440)%1440)||1440)/60};
function cycleWork(d){const delta=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-date(s.anchor))/86400000),len=s.workDays+s.offDays;return ((delta%len)+len)%len<s.workDays}
function shiftFor(d){if(s.timeOff?.[key(d)])return null;const assigned=s.assignments?.[key(d)];if(assigned==="off")return null;if(assigned){const found=s.shiftTypes.find(t=>t.id===assigned);if(found)return found}if(s.overrides[key(d)]==="off")return null;if(s.overrides[key(d)]==="work"||cycleWork(d))return s.shiftTypes.find(t=>t.id==="day")||s.shiftTypes[0]||{start:s.start,end:s.end,color:"#38D99A",name:"Работа"};return null}
function work(d){return !!shiftFor(d)}
function timeOffType(d){return s.timeOff?.[key(d)]||""}
function hoursFor(d){const t=shiftFor(d);if(!t)return 0;const a=t.start.split(":").map(Number),b=t.end.split(":").map(Number);return (((b[0]*60+b[1]-a[0]*60-a[1]+1440)%1440)||1440)/60}
function amountFor(d){const t=shiftFor(d);if(!t)return 0;if(s.payMode==="hourly")return hoursFor(d)*Number(s.hourlyRate||0);if(s.payMode==="shift")return Number(t.rate||s.pay||0);return 0}
function daysInMonth(y,m){const out=[];for(let n=1;n<=new Date(y,m+1,0).getDate();n++){const d=new Date(y,m,n);if(work(d))out.push(d)}return out}
function renderShiftTypes(){const list=$("shiftTypeList"),select=$("dayShiftType");if(!list||!select)return;list.textContent="";select.textContent="";s.shiftTypes.forEach(t=>{const row=document.createElement("div");row.className="shift-type-item";const swatch=document.createElement("span");swatch.className="shift-color";swatch.style.background=t.color;const info=document.createElement("div");const title=document.createElement("b");title.textContent=t.name;const meta=document.createElement("small");meta.textContent=t.start+"–"+t.end+(t.rate?" · "+Number(t.rate).toLocaleString("ru-RU")+" ₽":"");info.append(title,meta);const remove=document.createElement("button");remove.type="button";remove.textContent="×";remove.setAttribute("aria-label","Удалить тип смены");remove.dataset.removeType=t.id;remove.onclick=()=>{if(s.shiftTypes.length<=1){note("Нельзя удалить последний тип смены.");return}const id=t.id;s.shiftTypes=s.shiftTypes.filter(x=>x.id!==id);Object.keys(s.assignments).forEach(k=>{if(s.assignments[k]===id)delete s.assignments[k]});sync()};row.append(swatch,info,remove);list.append(row);const option=document.createElement("option");option.value=t.id;option.textContent=t.name;select.append(option)})}
function clampDay(y,m,n){return Math.min(n,new Date(y,m+1,0).getDate())}
function payoutDateFor(day,from){let y=from.getFullYear(),m=from.getMonth();let d=clampDay(y,m,day);let out=new Date(y,m,d);if(out<new Date(from.getFullYear(),from.getMonth(),from.getDate())){m++;out=new Date(y,m,clampDay(y,m,day))}return out}
function payoutAmount(p, payday){const start=p.start,end=p.end;let sy=payday.getFullYear(),sm=payday.getMonth(),ey=sy,em=sm;if(start>end){sm--;if(sm<0){sm=11;sy--}em--;if(em<0){em=11;ey--}}const last=clampDay(ey,em,end),first=clampDay(sy,sm,start);const dates=[];for(let dt=new Date(sy,sm,first);dt<=new Date(ey,em,last);dt.setDate(dt.getDate()+1)){const copy=new Date(dt);if(work(copy))dates.push(copy)}if(s.payMode==="monthly")return Number(s.monthlySalary||0)/2;if(s.payMode==="hourly"||s.payMode==="shift")return dates.reduce((n,d)=>n+amountFor(d),0);return 0}
function payoutLabel(p,payday){const start=p.start,end=p.end;if(start>end){const prev=new Date(payday.getFullYear(),payday.getMonth()-1,1);return start+"–"+new Date(prev.getFullYear(),prev.getMonth()+1,0).getDate()+" "+new Intl.DateTimeFormat("ru-RU",{month:"long"}).format(prev)}return start+"–"+end+" "+new Intl.DateTimeFormat("ru-RU",{month:"long"}).format(payday)}
function renderPayouts(){const box=$("payoutForecast");if(!box)return;const now=new Date(),items=(s.payouts||base.payouts).map(p=>({p,date:payoutDateFor(p.day,now)})).sort((a,b)=>a.date-b.date).slice(0,2);box.innerHTML="<h3>Ближайшие выплаты</h3>"+items.map(({p,date})=>{const amount=payoutAmount(p,date);return '<div class="payout-card"><div><b>'+new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"long"}).format(date)+'</b><small>За '+payoutLabel(p,date)+'</small></div><strong>'+amount.toLocaleString("ru-RU",{maximumFractionDigits:0})+' ₽</strong></div>'}).join("")}
function render(){
 const y=view.getFullYear(),m=view.getMonth(),first=new Date(y,m,1),today=key(new Date());
 $("monthLabel").textContent=new Intl.DateTimeFormat("ru-RU",{month:"long",year:"numeric"}).format(view);
 let h=["ПН","ВТ","СР","ЧТ","ПТ","СБ","ВС"].map(x=>'<div class="day-name">'+x+"</div>").join("");
 for(let i=0;i<(first.getDay()+6)%7;i++)h+="<div></div>";
 for(let n=1;n<=new Date(y,m+1,0).getDate();n++){const d=new Date(y,m,n),k=key(d),edited=!!s.overrides[k]||!!s.assignments[k];h+='<button class="day '+(work(d)?"work":"off")+(k===today?" today":"")+(k===selected?" selected":"")+'" data-date="'+k+'">'+n+(edited?'<i class="edit-mark"></i>':"")+"</button>"}
 $("calendar").innerHTML=h;document.querySelectorAll("[data-date]").forEach(b=>{const st=shiftFor(date(b.dataset.date));if(st){b.style.borderColor=st.color;b.style.boxShadow="inset 0 -3px 0 "+st.color}b.onclick=()=>selectDate(b.dataset.date);b.draggable=!!st;b.ondragstart=e=>{e.dataTransfer.setData("text/plain",b.dataset.date)};b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();const from=e.dataTransfer.getData("text/plain"),to=b.dataset.date;if(from&&from!==to)moveShift(from,to)}});
 const ds=daysInMonth(y,m);$("monthShifts").textContent=ds.length;const totalHours=ds.reduce((n,d)=>n+hoursFor(d),0);$("monthHours").textContent=totalHours.toLocaleString("ru-RU")+" ч";const earned=s.payMode==="hourly"?ds.reduce((n,d)=>n+amountFor(d),0):s.payMode==="monthly"?Number(s.monthlySalary||0):ds.reduce((n,d)=>n+amountFor(d),0);const configured=s.payMode==="hourly"?Number(s.hourlyRate)>0:s.payMode==="monthly"?Number(s.monthlySalary)>0:Number(s.pay)>0;const remaining=Math.max(0,earned-Number(s.advance||0));$("monthIncome").textContent=configured?earned.toLocaleString("ru-RU")+" ₽":"—";if($("expectedPay"))$("expectedPay").textContent=configured?earned.toLocaleString("ru-RU")+" ₽":"—";if($("remainingPay"))$("remainingPay").textContent=configured?remaining.toLocaleString("ru-RU")+" ₽":"—";renderPayouts();renderInsights();
  const now=new Date(),todayDate=new Date(now.getFullYear(),now.getMonth(),now.getDate());let active=null;
  for(const offset of [-1,0]){const d=new Date(todayDate);d.setDate(d.getDate()+offset);const st=shiftFor(d);if(!st)continue;const start=new Date(d),end=new Date(d),[sh,sm]=st.start.split(":").map(Number),[eh,em]=st.end.split(":").map(Number);start.setHours(sh,sm,0,0);end.setHours(eh,em,0,0);if(end<=start)end.setDate(end.getDate()+1);if(now>=start&&now<end){active={start,end,st};break}}
  if(active){const mins=Math.max(0,Math.ceil((active.end-now)/60000));$("nextStatus").textContent="Ты на смене";$("nextTime").textContent="До конца смены: "+Math.floor(mins/60)+" ч. "+(mins%60)+" мин. · "+active.st.start+"–"+active.st.end}
  else{const todayShift=shiftFor(todayDate);let completed=false;if(todayShift){const end=new Date(todayDate),[eh,em]=todayShift.end.split(":").map(Number),[sh,sm]=todayShift.start.split(":").map(Number);end.setHours(eh,em,0,0);if(end<=new Date(todayDate.getFullYear(),todayDate.getMonth(),todayDate.getDate(),sh,sm))end.setDate(end.getDate()+1);completed=now>=end}if(completed){$("nextStatus").textContent="Смена завершена";$("nextTime").textContent="Ты отлично поработал. Ещё одна смена позади. Отдыхай и восстановись."}let found=false;for(let i=0;i<370;i++){const d=new Date(todayDate);d.setDate(d.getDate()+i);const st=shiftFor(d);if(st){const [hh,mm]=st.start.split(":").map(Number),start=new Date(d);start.setHours(hh,mm,0,0);if(start<=now)continue;$("nextStatus").textContent=completed?"Смена завершена":i===0?"Сегодня работа":"Следующая смена";if(!completed)$("nextTime").textContent=new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"long"}).format(d)+" · "+st.start+"–"+st.end+" · "+deviceTimeZone();found=true;break}}if(!found&&!completed){$("nextStatus").textContent="График не найден";$("nextTime").textContent=""}}
}
function selectDate(k){selected=k;const d=date(k),o=s.overrides[k],assigned=s.assignments[k];$("dayEditor").classList.remove("hidden");$("selectedDate").textContent=new Intl.DateTimeFormat("ru-RU",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(d);const st=shiftFor(d),leave=timeOffType(d);$("selectedStatus").textContent=leave?(leave==="vacation"?"Отпуск":"Больничный"):st?st.name+" · "+st.start+"–"+st.end:"Выходной";if($("dayShiftType")&&st)$("dayShiftType").value=st.id;$("setWork").classList.toggle("active",o==="work");$("setOff").classList.toggle("active",o==="off"||assigned==="off");$("setAuto").classList.toggle("active",!o&&!assigned&&!leave);$("setVacation")?.classList.toggle("active",leave==="vacation");$("setSick")?.classList.toggle("active",leave==="sick");render()}
function sync(){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){console.warn("MRX Shift: не удалось сохранить настройки",e)}renderShiftTypes();$("cycle").value=s.cycle;$("startTime").value=s.start;$("endTime").value=s.end;$("pay").value=s.pay;$("payMode").value=s.payMode||"shift";$("hourlyRate").value=s.hourlyRate||"";$("monthlySalary").value=s.monthlySalary||"";$("advance").value=s.advance||"";[1,2].forEach(i=>{const p=s.payouts[i-1]||base.payouts[i-1];$("payoutDay"+i).value=p.day;$("periodStart"+i).value=p.start;$("periodEnd"+i).value=p.end});$("rateLabel").classList.toggle("hidden",s.payMode!=="shift");$("hourlyRate").parentElement.classList.toggle("hidden",s.payMode!=="hourly");$("monthlySalary").parentElement.classList.toggle("hidden",s.payMode!=="monthly");$("anchor").value=s.anchor;$("customWork").value=s.workDays;$("customOff").value=s.offDays;render();if(selected)selectDate(selected)}
function moveShift(from,to){const source=date(from),target=date(to),st=shiftFor(source);if(!st){note("На выбранной дате нет смены для переноса.");return}s.assignments[to]=st.id||"day";s.assignments[from]="off";delete s.overrides[from];delete s.overrides[to];sync();selected=to;selectDate(to);note("Смена перенесена на "+new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"long"}).format(target)+".")}
function renderInsights(){
 const now=new Date(),months=[];
 for(let i=5;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1),ds=daysInMonth(d.getFullYear(),d.getMonth()),income=s.payMode==="monthly"?Number(s.monthlySalary||0):ds.reduce((n,x)=>n+amountFor(x),0);months.push({label:new Intl.DateTimeFormat("ru-RU",{month:"short"}).format(d).replace(".",""),hours:ds.reduce((n,x)=>n+hoursFor(x),0),income})}
 const max=Math.max(1,...months.map(x=>x.income));
 const chart=$("incomeChart");if(chart)chart.innerHTML=months.map(x=>'<div class="chart-col"><b>'+Math.round(x.income/1000*10)/10+'k</b><div class="chart-track"><i style="height:'+Math.max(3,x.income/max*100)+'%"></i></div><small>'+x.label+'</small></div>').join("");
 const totalHours=months[5].hours,totalIncome=months[5].income;
 if($("statsHours"))$("statsHours").textContent=totalHours.toLocaleString("ru-RU")+" ч";
 if($("statsIncome"))$("statsIncome").textContent=totalIncome.toLocaleString("ru-RU")+" ₽";
 const next=$("countdownShift");if(next){let target=null;for(let i=0;i<370;i++){const d=new Date();d.setDate(d.getDate()+i);const st=shiftFor(d);if(st){target=new Date(d);const [hh,mm]=st.start.split(":").map(Number);target.setHours(hh,mm,0,0);if(target<=new Date())continue;break}}if(target){const mins=Math.max(0,Math.floor((target-new Date())/60000)),days=Math.floor(mins/1440),hours=Math.floor(mins%1440/60);next.textContent=days?days+" дн. "+hours+" ч.":hours+" ч. "+(mins%60)+" мин."}else next.textContent="Нет предстоящей смены"}
 const payday=$("countdownPayday");if(payday){const p=(s.payouts||base.payouts).map(x=>payoutDateFor(x.day,now)).sort((a,b)=>a-b)[0];const diff=Math.max(0,Math.ceil((new Date(p.getFullYear(),p.getMonth(),p.getDate())-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/86400000));payday.textContent=diff===0?"Сегодня":diff+" дн."}
 const list=$("templateList");if(list){list.innerHTML="";(s.templates||[]).forEach((t,i)=>{const row=document.createElement("div");row.className="template-row";const name=document.createElement("b");name.textContent=t.name;const info=document.createElement("small");info.textContent=t.cycle+" · "+t.start+"–"+t.end;const use=document.createElement("button");use.textContent="Применить";use.onclick=()=>{s={...s,...t.settings};sync();note("Шаблон «"+t.name+"» применён.")};const del=document.createElement("button");del.textContent="×";del.onclick=()=>{s.templates.splice(i,1);sync()};row.append(name,info,use,del);list.append(row)})}
}
function note(t){$("agentResult").classList.remove("hidden");$("agentResult").textContent=t}
window.addEventListener("error",event=>{const status=$("nextStatus");if(status)status.textContent="Ошибка запуска";const time=$("nextTime");if(time)time.textContent=event.message||"Не удалось запустить календарь";console.error("MRX Shift runtime error:",event.error||event.message)});
window.addEventListener("unhandledrejection",event=>{const status=$("nextStatus");if(status)status.textContent="Ошибка приложения";const time=$("nextTime");if(time)time.textContent=String(event.reason||"Неизвестная ошибка");console.error("MRX Shift promise error:",event.reason)});
$("prevMonth").onclick=()=>{view.setMonth(view.getMonth()-1);render()};$("nextMonth").onclick=()=>{view.setMonth(view.getMonth()+1);render()};
$("saveTemplate")?.addEventListener("click",()=>{const name=$("templateName").value.trim();if(!name){note("Введи название шаблона.");return}s.templates=s.templates||[];s.templates.push({name,cycle:s.cycle,start:s.start,end:s.end,settings:{cycle:s.cycle,start:s.start,end:s.end,anchor:s.anchor,workDays:s.workDays,offDays:s.offDays,payMode:s.payMode,pay:s.pay,hourlyRate:s.hourlyRate,monthlySalary:s.monthlySalary}});$("templateName").value="";sync();note("Шаблон сохранён.")});
$("moveShiftBtn")?.addEventListener("click",()=>{const to=$("moveShiftDate").value;if(!selected||!to){note("Выбери дату, куда перенести смену.");return}moveShift(selected,to)});
$("setVacation").onclick=()=>{s.timeOff[selected]="vacation";delete s.assignments[selected];delete s.overrides[selected];sync()};$("setSick").onclick=()=>{s.timeOff[selected]="sick";delete s.assignments[selected];delete s.overrides[selected];sync()};$("setWork").onclick=()=>{delete s.timeOff[selected];delete s.assignments[selected];s.overrides[selected]="work";sync()};$("setOff").onclick=()=>{delete s.timeOff[selected];s.assignments[selected]="off";delete s.overrides[selected];sync()};$("setAuto").onclick=()=>{delete s.timeOff[selected];delete s.assignments[selected];delete s.overrides[selected];sync()};$("applyShiftType").onclick=()=>{const id=$("dayShiftType").value;if(!selected||!id)return;delete s.timeOff[selected];s.assignments[selected]=id;delete s.overrides[selected];sync()};$("addShiftType").onclick=()=>{const name=$("newShiftName").value.trim();if(!name){note("Укажи название типа смены.");return}const id="custom-"+Date.now();s.shiftTypes.push({id,name,start:$("newShiftStart").value||"08:00",end:$("newShiftEnd").value||"20:00",color:$("newShiftColor").value||"#788DFF",rate:$("newShiftRate").value});$("newShiftName").value="";$("newShiftRate").value="";sync();note("Новый тип смены добавлен.")};
$("cycle").onchange=()=> $("customCycle").classList.toggle("hidden",$("cycle").value!=="custom");
$("saveSettings").onclick=()=>{applyTheme($("themeSelect")?.value||s.theme||"midnight");s.cycle=$("cycle").value;s.start=$("startTime").value;s.end=$("endTime").value;s.pay=$("pay").value;s.payMode=$("payMode").value;s.hourlyRate=$("hourlyRate").value;s.monthlySalary=$("monthlySalary").value;s.advance=$("advance").value;s.payouts=[1,2].map(i=>({day:Math.max(1,Math.min(31,Number($("payoutDay"+i).value)||1)),start:Math.max(1,Math.min(31,Number($("periodStart"+i).value)||1)),end:Math.max(1,Math.min(31,Number($("periodEnd"+i).value)||31))}));s.anchor=$("anchor").value||base.anchor;if(s.cycle==="custom"){s.workDays=Math.max(1,Math.min(31,Number($("customWork").value)||2));s.offDays=Math.max(1,Math.min(31,Number($("customOff").value)||2))}else [s.workDays,s.offDays]=s.cycle.split("/").map(Number);sync();note("Настройки сохранены. Календарь пересчитан.")};
function spokenDigits(raw){let t=raw.toLowerCase().replace(/ё/g,"е");return t.replace(/пять тысяч шестьсот шестьдесят шесть/g,"5666").replace(/восемь ноль ноль/g,"08:00").replace(/двадцать два ноль ноль/g,"22:00").replace(/двадцать один ноль ноль/g,"21:00").replace(/двадцать три ноль ноль/g,"23:00")}
function parseCommand(raw){
 const t=spokenDigits(raw),o={};let c=t.match(/(\d+)\s*(?:через|\/|на)\s*(\d+)/);if(c){o.workDays=+c[1];o.offDays=+c[2];o.cycle=c[1]+"/"+c[2]}
 const ts=[...t.matchAll(/([01]?\d|2[0-3])[:.]([0-5]\d)/g)].map(x=>String(x[1]).padStart(2,"0")+":"+x[2]);if(ts.length>=2){o.start=ts[0];o.end=ts[1]}else{const range=t.match(/с\s*(\d{1,2})\s*(?:до|по)\s*(\d{1,2})/);if(range){o.start=String(+range[1]).padStart(2,"0")+":00";o.end=String(+range[2]).padStart(2,"0")+":00"}}
 const hourly=t.match(/(\d[\d\s]*)\s*(?:₽|руб(?:лей|ля)?)(?:\s*\/\s*ч|\s*в\s*час)/);if(hourly){o.payMode="hourly";o.hourlyRate=hourly[1].replace(/\s/g,"")}
 const salary=t.match(/(?:оклад|зарплата)\s*(?:—|:)?\s*(\d[\d\s]*)\s*(?:₽|руб(?:лей|ля)?)/);if(salary){o.payMode="monthly";o.monthlySalary=salary[1].replace(/\s/g,"")}
 const adv=t.match(/аванс\s*(?:—|:)?\s*(\d[\d\s]*)\s*(?:₽|руб(?:лей|ля)?)/);if(adv)o.advance=adv[1].replace(/\s/g,"");
 const money=t.match(/(\d[\d\s]*)\s*(?:₽|руб(?:лей|ля)?)(?:\s*(?:за\s*)?смену)?/);if(money&&!hourly&&!salary&&!adv){o.payMode="shift";o.pay=money[1].replace(/\s/g,"")}
 const a=t.match(/(?:первые смены|начало цикла|старт|с)\s*(\d{1,2})[ .-](\d{1,2})(?:[ .-](20\d{2}))?/);if(a){const dd=+a[1],mm=+a[2],yy=+(a[3]||new Date().getFullYear());if(dd<=31&&mm<=12)o.anchor=yy+"-"+String(mm).padStart(2,"0")+"-"+String(dd).padStart(2,"0")}return o
}
$("parseBtn").onclick=()=>{const o=parseCommand($("command").value),parts=[];if(o.cycle)parts.push("цикл "+o.cycle);if(o.start)parts.push("время "+o.start+"–"+o.end);if(o.pay)parts.push("оплата "+Number(o.pay).toLocaleString("ru-RU")+" ₽/смена");if(o.hourlyRate)parts.push("ставка "+Number(o.hourlyRate).toLocaleString("ru-RU")+" ₽/ч");if(o.monthlySalary)parts.push("оклад "+Number(o.monthlySalary).toLocaleString("ru-RU")+" ₽/мес.");if(o.advance)parts.push("аванс "+Number(o.advance).toLocaleString("ru-RU")+" ₽");if(o.hourlyRate)parts.push("ставка "+Number(o.hourlyRate).toLocaleString("ru-RU")+" ₽/ч");if(o.monthlySalary)parts.push("оклад "+Number(o.monthlySalary).toLocaleString("ru-RU")+" ₽/мес.");if(o.advance)parts.push("аванс "+Number(o.advance).toLocaleString("ru-RU")+" ₽");if(o.anchor)parts.push("старт "+o.anchor);if(!parts.length){note("Не распознал параметры. Пример: 2 через 2, с 8:00 до 20:00, 4000 рублей за смену.");return}const el=$("agentResult");el.classList.remove("hidden");el.innerHTML="<b>Распознано:</b> "+parts.join(" · ")+'<p class="hint">Локальный разбор команд, не облачная AI-модель. Изменения применятся после подтверждения.</p><button class="primary" id="applyCommand">Применить изменения</button>';$("applyCommand").onclick=()=>{s={...s,...o};sync();note("Изменения применены. Календарь обновлён.")}};
let activeRecognition=null,recognitionTimeout=null;
$("micBtn").onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$("command").focus();note("Браузер не поддерживает встроенное распознавание. Используй микрофон клавиатуры iPhone.");return}if(activeRecognition){try{activeRecognition.abort()}catch(e){}return}
 const r=new SR(),btn=$("micBtn");activeRecognition=r;r.lang="ru-RU";r.interimResults=true;r.continuous=false;btn.textContent="Слушаю…";btn.disabled=true;
 const finish=()=>{if(recognitionTimeout)clearTimeout(recognitionTimeout);recognitionTimeout=null;activeRecognition=null;btn.disabled=false;btn.textContent="🎙 Голосом"};
 r.onresult=e=>{const transcript=Array.from(e.results).map(x=>x[0]?.transcript||"").join(" ").trim();if(transcript)$("command").value=transcript};
 r.onerror=e=>{finish();note(e.error==="not-allowed"?"Нет доступа к микрофону. Разреши микрофон для Safari.":e.error==="no-speech"?"Речь не услышана. Попробуй ещё раз или используй микрофон клавиатуры.":"Голосовой ввод прерван. Можно использовать микрофон клавиатуры iPhone.")};
 r.onend=()=>{finish();if($("command").value.trim())note("Речь записана. Нажми «Разобрать команду», чтобы проверить параметры.")};
 recognitionTimeout=setTimeout(()=>{if(activeRecognition===r){try{r.abort()}catch(e){}finish();note("Голосовой ввод остановлен по тайм-ауту. Используй микрофон клавиатуры iPhone.")}},12000);
 try{r.start()}catch(e){finish();note("Не удалось запустить микрофон. Используй диктовку клавиатуры iPhone.")}
};
$("exportCalendar").onclick=()=>{const y=view.getFullYear(),m=view.getMonth(),ds=daysInMonth(y,m),fmt=d=>d.getFullYear()+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0"),tm=x=>x.replace(":","")+"00";let lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//MRX Shift//RU","CALSCALE:GREGORIAN"];ds.forEach(d=>{const end=new Date(d);const st=shiftFor(d);if(st.end<=st.start)end.setDate(end.getDate()+1);lines.push("BEGIN:VEVENT","UID:mrx-"+key(d)+"@shift","DTSTAMP:"+fmt(new Date())+"T000000Z","DTSTART:"+fmt(d)+"T"+tm(st.start),"DTEND:"+fmt(end)+"T"+tm(st.end),"SUMMARY:"+st.name+" · MRX Shift","END:VEVENT")});lines.push("END:VCALENDAR");const u=URL.createObjectURL(new Blob([lines.join("\\r\\n")],{type:"text/calendar;charset=utf-8"})),a=document.createElement("a");a.href=u;a.download="MRX-Shift-"+y+"-"+String(m+1).padStart(2,"0")+".ics";a.click();URL.revokeObjectURL(u)};
$("customCycle").classList.toggle("hidden",s.cycle!=="custom");$("payMode").onchange=()=>{s.payMode=$("payMode").value;sync()};
if($("themeSelect")){const themePicker=$("themeSelect");themePicker.addEventListener("change",()=>applyTheme(themePicker.value));themePicker.addEventListener("input",()=>applyTheme(themePicker.value));}

const financeBase={transactions:[],debts:[],budget:{living:50,debt:30,save:20}};
function loadFinance(){try{return {...financeBase,...JSON.parse(localStorage.getItem(FINANCE_KEY)||"{}")}}catch(e){return {...financeBase}}}
let finance=loadFinance();
const mindsetLines=[{mode:"DISCIPLINE",quote:"Не обязательно хотеть работать. Достаточно помнить, ради чего ты начал.",focus:"ДИСЦИПЛИНА"},{mode:"FOCUS",quote:"Один час за раз. Не тащи на себе весь месяц сразу.",focus:"КОНЦЕНТРАЦИЯ"},{mode:"AMBITION",quote:"Твоя зарплата — инструмент. Твои решения определяют, что будет дальше.",focus:"АМБИЦИИ"},{mode:"DISCIPLINE",quote:"Маленькие действия, повторённые много раз, меняют результат.",focus:"ПОСЛЕДОВАТЕЛЬНОСТЬ"},{mode:"FOCUS",quote:"Сосредоточься на следующем шаге, а не на всей лестнице.",focus:"ОДИН ШАГ"},{mode:"AMBITION",quote:"Работай ради свободы выбора, а не ради бесконечной гонки.",focus:"СВОБОДА"}];
function renderMindset(){const day=Math.floor(Date.now()/86400000),item=mindsetLines[((day%mindsetLines.length)+mindsetLines.length)%mindsetLines.length];$("mindsetQuote").textContent=item.quote;$("mindsetMode").textContent=item.mode;$("mindsetDay").textContent="ТВОЙ ФОКУС · "+item.focus}
function money(n){return Number(n||0).toLocaleString("ru-RU",{maximumFractionDigits:0})+" ₽"}
function saveFinance(){try{localStorage.setItem(FINANCE_KEY,JSON.stringify(finance))}catch(e){note("Не удалось сохранить финансы. Проверь свободное место в хранилище.")}}
function renderFinance(){
 const income=finance.transactions.filter(x=>x.type==="income").reduce((n,x)=>n+x.amount,0),expenses=finance.transactions.filter(x=>x.type==="expense").reduce((n,x)=>n+x.amount,0),debts=finance.debts.reduce((n,x)=>n+x.balance,0);
 $("financeIncome").textContent=money(income);$("financeExpenses").textContent=money(expenses);$("financeDebt").textContent=money(debts);$("financeBalance").textContent=money(income-expenses);
 const tx=$("financeTransactions");tx.textContent="";finance.transactions.slice().reverse().forEach((x,i)=>{const row=document.createElement("div");row.className="finance-entry";const label=document.createElement("div"),title=document.createElement("b"),meta=document.createElement("small"),amount=document.createElement("strong"),del=document.createElement("button");title.textContent=x.category;meta.textContent=x.date;amount.textContent=(x.type==="income"?"+":"−")+money(x.amount);amount.className=x.type;del.textContent="×";del.onclick=()=>{finance.transactions.splice(finance.transactions.length-1-i,1);saveFinance();renderFinance()};label.append(title,meta);row.append(label,amount,del);tx.append(row)});
 const dl=$("financeDebts");dl.textContent="";finance.debts.forEach((x,i)=>{const row=document.createElement("div");row.className="finance-entry";const label=document.createElement("div"),title=document.createElement("b"),meta=document.createElement("small"),amount=document.createElement("strong"),del=document.createElement("button");title.textContent=x.name;const mode=x.mode||(Number(x.rate)>0?"percent":"fixed");meta.textContent="Платёж "+money(x.payment)+" · число "+(x.due||"не задано")+(mode==="percent"?" · ставка "+(x.rate||0)+"% годовых":" · фиксированный платёж");amount.textContent=money(x.balance);del.textContent="×";del.onclick=()=>{finance.debts.splice(i,1);saveFinance();renderFinance()};label.append(title,meta);row.append(label,amount,del);dl.append(row)});
 const b=finance.budget||financeBase.budget;["living","debt","save"].forEach(k=>{$("budget"+k[0].toUpperCase()+k.slice(1)).value=b[k]});renderBudget(income-expenses);renderSideJobs()
}
function renderSideJobs(){
 const box=$("sideJobSummary");if(!box)return;
 const groups={};finance.transactions.filter(x=>x.type==="income"&&(x.source||x.kind==="side-job")).forEach(x=>{const name=x.source||"Подработка";if(!groups[name])groups[name]={total:0,count:0,last:""};groups[name].total+=Number(x.amount)||0;groups[name].count++;if(x.date>groups[name].last)groups[name].last=x.date});
 box.textContent="";
 const entries=Object.entries(groups).sort((a,b)=>b[1].total-a[1].total);
 if(!entries.length){const empty=document.createElement("small");empty.textContent="Пока нет записей. Добавляй заработок после каждой смены или заказа.";box.append(empty);return}
 entries.forEach(([name,data])=>{const row=document.createElement("div");row.className="finance-entry";const label=document.createElement("div"),title=document.createElement("b"),meta=document.createElement("small"),amount=document.createElement("strong");title.textContent=name;meta.textContent=data.count+" выплат · последняя: "+data.last;amount.textContent=money(data.total);label.append(title,meta);row.append(label,amount);box.append(row)})
}
function renderBudget(available){const b=finance.budget||financeBase.budget,total=Number(b.living)+Number(b.debt)+Number(b.save);$("budgetResult").textContent=total===100?"Из остатка: жизнь "+money(available*b.living/100)+" · долги "+money(available*b.debt/100)+" · накопления "+money(available*b.save/100):"Сумма долей "+total+"%. Нужно ровно 100%."}
function setTab(tab){const financeOn=tab==="finance",profileOn=tab==="profile";document.querySelectorAll(".app > .hero,.app > .section:not(.finance-view):not(.profile-view)").forEach(el=>el.classList.toggle("tab-hidden",financeOn||profileOn));$("financeView").classList.toggle("hidden",!financeOn);$("profileView").classList.toggle("hidden",!profileOn);document.querySelectorAll(".main-tabs button").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));if(financeOn)renderFinance();if(profileOn)renderLocalProfile();window.scrollTo({top:0,behavior:"smooth"})}
document.querySelectorAll(".main-tabs button").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.tab)));
$("newMindset").onclick=()=>{const item=mindsetLines[Math.floor(Math.random()*mindsetLines.length)];$("mindsetQuote").textContent=item.quote;$("mindsetMode").textContent=item.mode;$("mindsetDay").textContent="ТВОЙ ФОКУС · "+item.focus};
$("financeDate").value=new Date().toISOString().slice(0,10);
$("sideJobDate").value=new Date().toISOString().slice(0,10);
$("sideJobAdd").onclick=()=>{const source=$("sideJobSource").value.trim(),amount=Number($("sideJobAmount").value),dateValue=$("sideJobDate").value||new Date().toISOString().slice(0,10),noteText=$("sideJobNote").value.trim();if(!source||!(amount>0)){note("Укажи подработку и фактически полученную сумму.");return}finance.transactions.push({id:Date.now(),type:"income",amount,category:"Подработка · "+source,source,kind:"side-job",date:dateValue,note:noteText});saveFinance();["sideJobSource","sideJobAmount","sideJobNote"].forEach(id=>$(id).value="");renderFinance()};

$("financeAdd").onclick=()=>{const amount=Number($("financeAmount").value),category=$("financeCategory").value.trim();if(!(amount>0)||!category){note("Укажи сумму и категорию операции.");return}finance.transactions.push({id:Date.now(),type:$("financeType").value,amount,category,date:$("financeDate").value||new Date().toISOString().slice(0,10)});saveFinance();$("financeAmount").value="";$("financeCategory").value="";renderFinance()};
$("debtMode").onchange=()=>{$("debtRateField").classList.toggle("hidden",$("debtMode").value!=="percent")};$("debtAdd").onclick=()=>{const name=$("debtName").value.trim(),balance=Number($("debtBalance").value),mode=$("debtMode").value;if(!name||!(balance>=0)){note("Укажи название и остаток обязательства.");return}finance.debts.push({id:Date.now(),name,balance,payment:Number($("debtPayment").value)||0,due:Number($("debtDue").value)||0,mode,rate:mode==="percent"?(Number($("debtRate").value)||0):0});saveFinance();["debtName","debtBalance","debtPayment","debtDue","debtRate"].forEach(id=>$(id).value="");$("debtMode").value="fixed";$("debtRateField").classList.add("hidden");renderFinance()};
$("budgetSaveBtn").onclick=()=>{const b={living:Number($("budgetLiving").value),debt:Number($("budgetDebt").value),save:Number($("budgetSave").value)};if(Object.values(b).some(x=>x<0||x>100)||Object.values(b).reduce((a,x)=>a+x,0)!==100){$("budgetResult").textContent="Сумма процентов должна быть ровно 100%.";return}finance.budget=b;saveFinance();renderFinance()};
renderMindset();

let savedTheme=s.theme||"midnight";try{savedTheme=localStorage.getItem(THEME_KEY)||savedTheme}catch(e){}applyTheme(savedTheme);sync();
const MRX_APP_VERSION="1.0.0",MRX_LAST_ACTIVE_KEY="mrx-last-active-v1";
function showUpdateNotice(){
 const notice=$("updateNotice");if(!notice)return;
 notice.classList.remove("hidden");
}
function hideUpdateNotice(){
 // «Позже» скрывает баннер только до следующего открытия/возврата в приложение.
 $("updateNotice")?.classList.add("hidden");
}
function setupAppUpdates(){
 if(!("serviceWorker"in navigator))return;
 let waitingWorker=null,reloading=false,lastVisible=Date.now(),returnRefresh=false;
 const details=$("updateDetails"),btn=$("updateNow");
 $("updateLater")?.addEventListener("click",hideUpdateNotice);
 $("updateGuideToggle")?.addEventListener("click",()=>{details.classList.toggle("hidden");$("updateGuideToggle").textContent=details.classList.contains("hidden")?"Инструкция":"Скрыть инструкцию"});
 const activateUpdate=()=>{if(!waitingWorker)return;returnRefresh=true;if(btn){btn.textContent="Обновляем…";btn.disabled=true}waitingWorker.postMessage({type:"SKIP_WAITING"})};
 btn?.addEventListener("click",()=>{if(waitingWorker)activateUpdate();else{btn.textContent="Проверяем…";btn.disabled=true;navigator.serviceWorker.getRegistration("./").then(reg=>reg?.update()).finally(()=>{btn.disabled=false;btn.textContent="Проверить обновление"})}});
 navigator.serviceWorker.addEventListener("controllerchange",()=>{if(reloading)return;reloading=true;window.location.reload()});
 navigator.serviceWorker.register("./sw.js").then(reg=>{
  const check=()=>{if(reg.waiting&&navigator.serviceWorker.controller){waitingWorker=reg.waiting;showUpdateNotice();return true}return false};
  check();
  reg.addEventListener("updatefound",()=>{
   const installing=reg.installing;if(!installing)return;
   installing.addEventListener("statechange",()=>{if(installing.state==="installed"&&navigator.serviceWorker.controller){waitingWorker=reg.waiting||installing;showUpdateNotice();if(returnRefresh)activateUpdate()}});
  });
  const refreshOnReturn=()=>{
   if(document.visibilityState!=="visible")return;
   const awayFor=Date.now()-lastVisible;lastVisible=Date.now();
   if(awayFor>=60*60*1000){
    reg.update().then(()=>{if(check())activateUpdate();else if(reg.installing){returnRefresh=true;reg.installing.addEventListener("statechange",()=>{if(reg.installing?.state==="installed"&&check())activateUpdate()})}}).catch(()=>{});
   }else{reg.update().then(check).catch(()=>{});check()}
  };
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")lastVisible=Date.now();else refreshOnReturn()});
  window.addEventListener("pageshow",()=>{if(document.visibilityState==="visible"){reg.update().then(check).catch(()=>{});check()}});
  // При обычном открытии вкладки проверяем SW и показываем баннер, если версия ожидает активации.
  reg.update().then(check).catch(()=>{});
 }).catch(()=>{});
}
setupAppUpdates();

/* MRX Shift 1.0 foundation: local profile, validated backup export/import */
const MRX_PROFILE_KEY="mrx-profile-v1";
function getLocalProfile(){try{return JSON.parse(localStorage.getItem(MRX_PROFILE_KEY)||"{}")}catch(e){return {}}}
function renderLocalProfile(){
 const p=getLocalProfile(),name=$("profileName"),tz=$("profileTimezone"),heading=$("profileHeading");
 if(name&&document.activeElement!==name)name.value=p.name||"";
 if(tz)tz.value=deviceTimeZone();
 if(heading)heading.textContent=p.name?String(p.name):"Мой профиль";
 const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith("mrx-")&&k!==MRX_BACKUP_KEY)keys.push(k)}
 let last="Резервная копия создаётся автоматически при запуске.";
 try{const h=JSON.parse(localStorage.getItem(MRX_BACKUP_KEY)||"[]");if(h[0]?.savedAt)last="Последняя локальная копия: "+new Date(h[0].savedAt).toLocaleString("ru-RU")+" · "+h.length+" из 3";}
 catch(e){}
 const meta=$("backupMeta");if(meta)meta.textContent=keys.length+" разделов данных обнаружено · "+last;
}
function makeMrxSnapshot(){
 const data={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith("mrx-")&&k!==MRX_BACKUP_KEY)data[k]=localStorage.getItem(k)}
 return {format:"MRX_SHIFT_BACKUP",schemaVersion:1,appVersion:"1.0-foundation",createdAt:new Date().toISOString(),data};
}
function downloadMrxSnapshot(){
 const snapshot=makeMrxSnapshot(),blob=new Blob([JSON.stringify(snapshot,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="mrx-shift-backup-"+new Date().toISOString().slice(0,10)+".json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);
 note("Резервная копия подготовлена. Сохрани файл в надёжном месте.");renderLocalProfile();
}
function validateMrxSnapshot(snapshot){
 if(!snapshot||snapshot.format!=="MRX_SHIFT_BACKUP"||snapshot.schemaVersion!==1||!snapshot.data||typeof snapshot.data!=="object"||Array.isArray(snapshot.data))throw new Error("Это не резервная копия MRX Shift подходящего формата.");
 const entries=Object.entries(snapshot.data);if(!entries.length||entries.length>100)throw new Error("В файле нет данных или слишком много записей.");
 for(const [key,value] of entries){if(!key.startsWith("mrx-")||key===MRX_BACKUP_KEY||typeof value!=="string")throw new Error("Файл содержит недопустимые данные.");if(value.length>2_000_000)throw new Error("Одна из записей слишком большая.");if(["mrx-shift-v2","mrx-finance-v1","mrx-profile-v1"].includes(key)){try{JSON.parse(value)}catch(e){throw new Error("Не удалось проверить целостность раздела "+key+".")}}}
 return entries;
}
async function importMrxSnapshot(file){
 if(!file) return;
 if(file.size>5_000_000){note("Файл больше 5 МБ. Импорт остановлен.");return}
 try{
  const snapshot=JSON.parse(await file.text()),entries=validateMrxSnapshot(snapshot);
  if(!confirm("Будет импортировано "+entries.length+" разделов MRX Shift. Совпадающие разделы заменятся данными из файла. Перед импортом текущие данные будут сохранены в локальную резервную копию. Продолжить?"))return;
  backupPersonalData();
  for(const [key,value] of entries)localStorage.setItem(key,value);
  note("Данные восстановлены. Приложение перезапустится.");setTimeout(()=>window.location.reload(),350);
 }catch(e){note(e.message||"Не удалось прочитать резервную копию.")}
}
$("profileSave")?.addEventListener("click",()=>{const name=$("profileName").value.trim();if(name.length>60){note("Имя слишком длинное.");return}localStorage.setItem(MRX_PROFILE_KEY,JSON.stringify({name,timezone:deviceTimeZone(),updatedAt:new Date().toISOString()}));renderLocalProfile();note("Профиль сохранён на этом устройстве.")});
$("exportBackup")?.addEventListener("click",downloadMrxSnapshot);
$("importBackup")?.addEventListener("click",()=>$("backupFile").click());
$("backupFile")?.addEventListener("change",event=>{const file=event.target.files?.[0];importMrxSnapshot(file);event.target.value=""});
$("openUserGuide")?.addEventListener("click",()=>window.open("docs/USER_GUIDE_DRAFT.md","_blank","noopener"));
renderLocalProfile();

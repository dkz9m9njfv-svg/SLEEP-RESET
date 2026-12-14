const KEY='sleep-reset-prototype-v1';
const tasks=['起床時刻を守る','朝の光を浴びる','朝食を食べる','日中に身体を動かす','昼寝を長引かせない','夜の活動を終了する'];
const phases=[{start:1,end:4,time:'10:00'},{start:5,end:8,time:'09:30'},{start:9,end:12,time:'09:00'},{start:13,end:16,time:'08:30'},{start:17,end:999,time:'08:00'}];
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const dateDiff=(a,b)=>Math.floor((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/86400000);
let data=JSON.parse(localStorage.getItem(KEY)||'{}');
let startDate=data.startDate||today(); data.startDate=startDate;
let selectedDate=today();
function save(){localStorage.setItem(KEY,JSON.stringify(data))}
function dayNum(){return Math.max(1,dateDiff(startDate,today())+1)}
function phaseFor(n){return phases.find(p=>n>=p.start&&n<=p.end)||phases[4]}
function duration(b,w){if(!b||!w)return '—';let [bh,bm]=b.split(':').map(Number),[wh,wm]=w.split(':').map(Number);let mins=wh*60+wm-(bh*60+bm);if(mins<=0)mins+=1440;return `${Math.floor(mins/60)}時間${mins%60?String(mins%60).padStart(2,'0')+'分':''}`}
function record(date){return data.logs?.[date]||{checks:[],bed:'',wake:'',mood:'',memo:''}}
function toast(){let t=document.getElementById('toast');t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1400)}
function render(){
const n=dayNum(),p=phaseFor(n),r=record(selectedDate);
document.getElementById('todayLabel').textContent=new Date().toLocaleDateString('ja-JP',{year:'numeric',month:'2-digit',day:'2-digit',weekday:'short'});
document.getElementById('targetTime').textContent=p.time;document.getElementById('phaseText').textContent=n>=17?'FINAL TARGET / 08:00':'WAKE-UP TRANSITION';
document.getElementById('dayPill').textContent=`DAY ${String(n).padStart(2,'0')}`;
document.getElementById('bedMetric').textContent=r.bed||'—';document.getElementById('wakeMetric').textContent=r.wake||'—';document.getElementById('durationMetric').textContent=duration(r.bed,r.wake);
document.getElementById('taskCount').textContent=`${r.checks.length} / 6`;document.getElementById('progressBar').style.width=`${r.checks.length/6*100}%`;
document.getElementById('taskList').innerHTML=tasks.map((t,i)=>`<label class="task ${r.checks.includes(i)?'done':''}"><input type="checkbox" data-task="${i}" ${r.checks.includes(i)?'checked':''}><span>${t}</span></label>`).join('');
document.getElementById('phaseList').innerHTML=phases.map((x)=>`<div class="phase ${n>=x.start&&n<=x.end?'active':''}"><span>${x.start===17?'GOAL':`DAY ${String(x.start).padStart(2,'0')}–${String(x.end).padStart(2,'0')}`}</span><b>${x.time}</b></div>`).join('');
document.getElementById('logDate').value=selectedDate;document.getElementById('bedtime').value=r.bed;document.getElementById('waketime').value=r.wake;document.getElementById('mood').value=r.mood;document.getElementById('memo').value=r.memo;
renderHistory();
}
function renderHistory(){let dates=Object.keys(data.logs||{}).sort().reverse().slice(0,7);let el=document.getElementById('history');if(!dates.length){el.innerHTML='<div class="sub">まだ記録がありません。</div>';return}
el.innerHTML=dates.map(d=>{let r=data.logs[d],mins=0;if(r.bed&&r.wake){let [bh,bm]=r.bed.split(':').map(Number),[wh,wm]=r.wake.split(':').map(Number);mins=wh*60+wm-(bh*60+bm);if(mins<=0)mins+=1440}let pct=Math.min(100,mins/540*100);return `<div class="history-row"><span class="history-date">${d.slice(5).replace('-','/')}</span><div><div class="bar"><i style="width:${pct}%"></i></div><div class="sub">${r.bed||'—'} → ${r.wake||'—'}</div></div><b>${r.checks.length}/6</b></div>`}).join('')}
function update(fn){let r=record(selectedDate);fn(r);data.logs=data.logs||{};data.logs[selectedDate]=r;save();render()}
document.getElementById('taskList').addEventListener('change',e=>{if(e.target.matches('[data-task]'))update(r=>{let i=Number(e.target.dataset.task);r.checks=e.target.checked?[...new Set([...r.checks,i])]:r.checks.filter(x=>x!==i)})});
document.getElementById('logDate').addEventListener('change',e=>{selectedDate=e.target.value||today();render()});
document.getElementById('saveLog').addEventListener('click',()=>{update(r=>{r.bed=document.getElementById('bedtime').value;r.wake=document.getElementById('waketime').value;r.mood=document.getElementById('mood').value;r.memo=document.getElementById('memo').value});toast()});
document.getElementById('clearToday').addEventListener('click',()=>{if(!confirm('この日の入力をクリアしますか？'))return;data.logs=data.logs||{};delete data.logs[selectedDate];save();render();toast()});
save();render();
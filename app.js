const DB_KEY="my_accounts_phase1_v1";
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(Number(n||0));
let db={businesses:[],activeBusiness:null};
function load(){try{const x=JSON.parse(localStorage.getItem(DB_KEY));if(x&&Array.isArray(x.businesses))db=x}catch(e){} if(!db.businesses.length){const id=crypto.randomUUID();db.businesses=[{id,name:"My First Business",gstin:"",parties:[],entries:[]}];db.activeBusiness=id}if(!db.activeBusiness||!db.businesses.some(b=>b.id===db.activeBusiness))db.activeBusiness=db.businesses[0].id;save()}
function save(){localStorage.setItem(DB_KEY,JSON.stringify(db))}
function biz(){return db.businesses.find(b=>b.id===db.activeBusiness)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function refresh(){
  $("businessSelect").innerHTML=db.businesses.map(b=>`<option value="${b.id}" ${b.id===db.activeBusiness?"selected":""}>${esc(b.name)}</option>`).join("");
  const b=biz(), entries=b.entries||[];
  const sum=t=>entries.filter(e=>e.type===t).reduce((a,e)=>a+Number(e.amount),0);
  $("salesTotal").textContent=money(sum("sale"));$("purchaseTotal").textContent=money(sum("purchase"));$("receiptTotal").textContent=money(sum("receipt"));$("paymentTotal").textContent=money(sum("payment"));
  $("rSales").textContent=money(sum("sale"));$("rPurchase").textContent=money(sum("purchase"));$("rNet").textContent=money(sum("sale")-sum("purchase"));
  const item=e=>`<div class="rowitem"><span class="amount">${money(e.amount)}</span><strong>${esc(e.type.toUpperCase())} · ${esc(e.party)}</strong><small>${esc(e.date)} ${e.reference?"· "+esc(e.reference):""}</small></div>`;
  $("recentList").innerHTML=entries.length?entries.slice().reverse().slice(0,6).map(item).join(""):'<div class="empty">No transactions yet.</div>';
  $("reportList").innerHTML=entries.length?entries.slice().reverse().map(item).join(""):'<div class="empty">No transactions yet.</div>';
  $("partyList").innerHTML=b.parties.length?b.parties.map(p=>`<div class="rowitem"><strong>${esc(p.name)}</strong><small>${esc(p.type)} ${p.phone?"· "+esc(p.phone):""}</small></div>`).join(""):'<div class="empty">No parties added.</div>';
}
function go(id){document.querySelectorAll(".screen").forEach(s=>s.classList.toggle("active",s.id===id));document.querySelectorAll(".nav").forEach(n=>n.classList.toggle("active",n.dataset.go===id));}
document.querySelectorAll("[data-go]").forEach(el=>el.addEventListener("click",()=>go(el.dataset.go)));
$("businessSelect").addEventListener("change",e=>{db.activeBusiness=e.target.value;save();refresh()});
$("addBusinessBtn").addEventListener("click",()=>$("businessDialog").showModal());
$("businessForm").addEventListener("submit",e=>{if(e.submitter?.id!=="saveBusiness")return;e.preventDefault();const name=$("businessName").value.trim();if(!name)return;const b={id:crypto.randomUUID(),name,gstin:$("gstin").value.trim().toUpperCase(),parties:[],entries:[]};db.businesses.push(b);db.activeBusiness=b.id;save();$("businessDialog").close();$("businessForm").reset();refresh()});
$("entryDate").value=new Date().toISOString().slice(0,10);
$("entryForm").addEventListener("submit",e=>{e.preventDefault();const amount=Number($("amount").value);if(!Number.isFinite(amount)||amount<=0)return alert("Enter a valid amount.");biz().entries.push({id:crypto.randomUUID(),type:$("entryType").value,date:$("entryDate").value,party:$("partyName").value.trim(),reference:$("reference").value.trim(),amount,notes:$("notes").value.trim(),createdAt:new Date().toISOString()});save();$("entryForm").reset();$("entryDate").value=new Date().toISOString().slice(0,10);refresh();go("dashboard");alert("Entry saved on this iPhone.")});
$("partyForm").addEventListener("submit",e=>{e.preventDefault();biz().parties.push({id:crypto.randomUUID(),name:$("newPartyName").value.trim(),type:$("newPartyType").value,phone:$("newPartyPhone").value.trim()});save();$("partyForm").reset();refresh()});
$("exportBtn").addEventListener("click",()=>{const blob=new Blob([JSON.stringify({app:"MY ACCOUNTS",version:1,exportedAt:new Date().toISOString(),business:biz()},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`my-accounts-${biz().name.replace(/[^a-z0-9]+/gi,"-").toLowerCase()}-backup.json`;a.click();URL.revokeObjectURL(a.href)});
$("restoreFile").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const x=JSON.parse(await f.text());const b=x.business;if(!b||!b.name||!Array.isArray(b.entries)||!Array.isArray(b.parties))throw Error("Invalid backup");if(!confirm("Replace the selected business data with this backup?"))return;const i=db.businesses.findIndex(v=>v.id===db.activeBusiness);b.id=db.activeBusiness;db.businesses[i]=b;save();refresh();alert("Backup restored.")}catch(err){alert("Could not restore: "+err.message)}e.target.value=""});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
load();refresh();

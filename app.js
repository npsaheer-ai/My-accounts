const DBKEY="my_accounts_phase3_v3", OLDKEYS=["my_accounts_phase2_v2","my_accounts_phase1_v1"];
const $=id=>document.getElementById(id), money=n=>"₹"+Number(n||0).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2}), today=()=>new Date().toISOString().slice(0,10), uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function fresh(name){return{id:uid(),name,parties:[],items:[],invoices:[],legacyEntries:[],legacyVouchers:[]}}
function load(){try{let x=JSON.parse(localStorage.getItem(DBKEY));if(x?.businesses?.length)return x}catch(e){}
 for(const k of OLDKEYS){try{let old=JSON.parse(localStorage.getItem(k));if(old?.businesses?.length){let bs=old.businesses.map(b=>{let n=fresh(b.name||"Migrated Business");n.parties=Array.isArray(b.parties)?b.parties.map(p=>({...p,id:p.id||uid(),type:p.type||"Both"})):[];if(k.includes("phase1"))n.legacyEntries=b.entries||[];else n.legacyVouchers=b.vouchers||[];return n});return{version:3,current:bs[0].id,businesses:bs}}}catch(e){}}
 let b=fresh("My Business");return{version:3,current:b.id,businesses:[b]}}
let state=load();const biz=()=>state.businesses.find(b=>b.id===state.current)||state.businesses[0],save=()=>localStorage.setItem(DBKEY,JSON.stringify(state));
function nav(){document.querySelectorAll(".tab").forEach(t=>t.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===t));document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===t.dataset.view));if(t.dataset.view==="search")runSearch()})}
function partyOpts(){return biz().parties.map(p=>`<option value="${esc(p.name)} — ${esc(p.mobile||"")}"></option>`).join("")}
function findPartyFromInput(){let raw=$("invPartySearch").value.trim().toLowerCase();if(!raw)return null;return biz().parties.find(p=>`${p.name} — ${p.mobile||""}`.toLowerCase()===raw)||biz().parties.find(p=>p.name.toLowerCase()===raw)||biz().parties.find(p=>(p.mobile||"").replace(/\\D/g,"")===raw.replace(/\\D/g,"")&&raw.replace(/\\D/g,"").length>0)||null}
function itemOpts(){return '<option value="">Select item</option>'+biz().items.map(i=>`<option value="${i.id}">${esc(i.name)}${i.code?" · "+esc(i.code):""}</option>`).join("")}
function addLine(){const div=document.createElement("div");div.className="invoice-line";div.innerHTML=`<label>Item<select class="ln-item">${itemOpts()}</select></label><label>Qty<input class="ln-qty" type="number" min="0.001" step="0.001" value="1"></label><label>Rate (₹)<input class="ln-rate" type="number" min="0" step="0.01" value="0"></label><label>Amount<input class="ln-amount" readonly value="0.00"></label><button class="remove" type="button">×</button>`;div.querySelector(".ln-item").onchange=e=>{let item=biz().items.find(x=>x.id===e.target.value);div.querySelector(".ln-rate").value=item?($("invType").value==="Sales"?item.salesRate:item.purchaseRate):0;calc()};[".ln-qty",".ln-rate"].forEach(sel=>div.querySelector(sel).oninput=calc);div.querySelector(".remove").onclick=()=>{div.remove();calc()};$("invoiceLines").append(div);calc()}
function linesUI(){return [...$("invoiceLines").querySelectorAll(".invoice-line")]}
function calc(){let total=0;linesUI().forEach(el=>{let n=(Number(el.querySelector(".ln-qty").value)||0)*(Number(el.querySelector(".ln-rate").value)||0);el.querySelector(".ln-amount").value=n.toFixed(2);total+=n});$("invoiceTotal").textContent=money(total)}
function render(){let b=biz();$("bizTitle").textContent=b.name;$("customerCount").textContent=b.parties.length;$("itemCount").textContent=b.items.length;
 let sales=b.invoices.filter(x=>x.type==="Sales").reduce((s,x)=>s+x.total,0),purchases=b.invoices.filter(x=>x.type==="Purchase").reduce((s,x)=>s+x.total,0);$("salesTotal").textContent=money(sales);$("purchaseTotal").textContent=money(purchases);
 $("partySuggestions").innerHTML=partyOpts();$("recentInvoices").innerHTML=b.invoices.slice().reverse().slice(0,6).map(invCard).join("")||'<p class="muted">No invoices created yet.</p>';
 $("partyList").innerHTML=b.parties.map(p=>`<div class="record"><div class="record-head"><b>${esc(p.name)}</b><strong>${esc(p.type)}</strong></div><div class="muted">${esc(p.mobile||"")} · ${esc(p.gstin||"")}</div><div>${esc(p.address||"")}</div></div>`).join("")||'<p class="muted">No parties added.</p>';
 $("itemList").innerHTML=b.items.map(i=>`<div class="record"><div class="record-head"><b>${esc(i.name)} ${i.code?"("+esc(i.code)+")":""}</b><strong>Stock: ${Number(i.openingStock||0).toLocaleString("en-IN")} ${esc(i.unit)}</strong></div><div class="muted">Purchase ${money(i.purchaseRate)} · Sales ${money(i.salesRate)}</div></div>`).join("")||'<p class="muted">No items added.</p>';
 $("summaryReport").innerHTML=`<div class="report-row">Sales Invoices <b>${money(sales)}</b></div><div class="report-row">Purchase Invoices <b>${money(purchases)}</b></div><div class="report-row">Invoice Count <b>${b.invoices.length}</b></div>`;
 $("partyBalances").innerHTML=b.parties.map(p=>{let total=b.invoices.filter(i=>i.partyId===p.id).reduce((s,i)=>s+(i.type==="Sales"?i.total:-i.total),0);return `<div class="report-row">${esc(p.name)} <b>${money(total)}</b></div>`}).join("")||'<p class="muted">No party transactions.</p>';
 $("stockReport").innerHTML=b.items.map(i=>{let q=Number(i.openingStock||0);b.invoices.forEach(inv=>inv.lines.filter(l=>l.itemId===i.id).forEach(l=>q+=inv.type==="Purchase"?l.qty:-l.qty));return `<div class="report-row">${esc(i.name)} <b>${q.toLocaleString("en-IN")} ${esc(i.unit)}</b></div>`}).join("")||'<p class="muted">No items added.</p>';
}
function invCard(inv){let p=biz().parties.find(x=>x.id===inv.partyId);return `<div class="record"><div class="record-head"><b>${esc(inv.number)} · ${esc(inv.type)}</b><strong>${money(inv.total)}</strong></div><div class="muted">${esc(inv.date)} · ${esc(p?.name||"Unknown party")} · ${esc(p?.mobile||"")}</div><div>${inv.lines.map(l=>`${esc(biz().items.find(i=>i.id===l.itemId)?.name||"Unknown item")} × ${l.qty}`).join(" · ")}</div></div>`}
function saveParty(){let name=$("partyName").value.trim();if(!name){alert("Enter a party name.");return}biz().parties.push({id:uid(),name,mobile:$("partyMobile").value.trim(),type:$("partyType").value,address:$("partyAddress").value.trim(),gstin:$("partyGstin").value.trim()});["partyName","partyMobile","partyAddress","partyGstin"].forEach(id=>$(id).value="");save();render()}
function saveItem(){let name=$("itemName").value.trim();if(!name){alert("Enter an item name.");return}if(biz().items.some(i=>i.name.toLowerCase()===name.toLowerCase())){alert("Item already exists.");return}biz().items.push({id:uid(),name,code:$("itemCode").value.trim(),unit:$("itemUnit").value,openingStock:Number($("itemStock").value)||0,purchaseRate:Number($("itemPurchaseRate").value)||0,salesRate:Number($("itemSalesRate").value)||0});["itemName","itemCode"].forEach(id=>$(id).value="");save();render()}
function saveInvoice(){
 let b=biz(),typed=$("invPartySearch").value.trim(),party=findPartyFromInput(),partyId=party?.id||"";
 let lines=linesUI().map(el=>({itemId:el.querySelector(".ln-item").value,qty:Number(el.querySelector(".ln-qty").value),rate:Number(el.querySelector(".ln-rate").value),amount:Number(el.querySelector(".ln-amount").value)}));
 const msg=$("invoiceMsg");
 try{
  if(!partyId&&typed){
   let newName=typed.split(" — ")[0].trim(),mobile=$("quickPartyMobile").value.trim();
   if(!newName){msg.textContent="Please enter a customer / supplier name.";alert(msg.textContent);return}
   if(!mobile){msg.textContent="Please enter a mobile number for the new party.";alert(msg.textContent);return}
   let p={id:uid(),name:newName,mobile,type:$("quickPartyType").value,address:"",gstin:""};
   b.parties.push(p);partyId=p.id;
  }
  if(!partyId){msg.textContent="Please select an existing party or enter a new name and mobile number.";alert(msg.textContent);return}
  if(!lines.length||lines.some(l=>!l.itemId||!Number.isFinite(l.qty)||l.qty<=0||!Number.isFinite(l.rate)||l.rate<0)){
   msg.textContent="Please add at least one valid invoice item, quantity and rate.";alert(msg.textContent);return;
  }
  let number=$("invNumber").value.trim()||`${$("invType").value==="Sales"?"SI":"PI"}-${String(b.invoices.length+1).padStart(4,"0")}`;
  if(b.invoices.some(x=>x.number.toLowerCase()===number.toLowerCase())){msg.textContent="This invoice number already exists. Enter a different number.";alert(msg.textContent);return}
  let total=lines.reduce((s,l)=>s+l.amount,0);
  let invoice={id:uid(),type:$("invType").value,number,date:$("invDate").value||today(),partyId,lines,total,notes:$("invNotes").value.trim(),createdAt:new Date().toISOString()};
  b.invoices.push(invoice);
  save();
  msg.textContent=`Invoice ${number} saved successfully. Total: ${money(total)}.`;
  alert(`Invoice Saved Successfully!\n\nInvoice No: ${number}\nParty: ${b.parties.find(p=>p.id===partyId)?.name||""}\nTotal: ${money(total)}`);
  $("invNumber").value="";$("invPartySearch").value="";$("quickPartyMobile").value="";$("invNotes").value="";
  $("invoiceLines").innerHTML="";addLine();render();
 }catch(err){
  console.error(err);
  msg.textContent="Save failed. Your data was not confirmed as saved. Please take a screenshot and contact support.";
  alert(msg.textContent);
 }
}
function runSearch(){let b=biz(),ps=$("partySearch").value.trim().toLowerCase(),is=$("itemSearch").value.trim().toLowerCase(),ns=$("invoiceSearch").value.trim().toLowerCase();
 $("partyResults").innerHTML=ps?b.parties.filter(p=>p.name.toLowerCase().includes(ps)||(p.mobile||"").toLowerCase().includes(ps)).map(p=>{let inv=b.invoices.filter(i=>i.partyId===p.id);return `<div class="result"><h4>${esc(p.name)} · ${esc(p.mobile||"")}</h4><p>${esc(p.type)} · ${esc(p.address||"")} · GSTIN: ${esc(p.gstin||"—")}</p><p><b>${inv.length} invoices</b> · Total sales ${money(inv.filter(i=>i.type==="Sales").reduce((s,i)=>s+i.total,0))} · Total purchases ${money(inv.filter(i=>i.type==="Purchase").reduce((s,i)=>s+i.total,0))}</p>${inv.map(invCard).join("")||'<p>No invoice history.</p>'}</div>`}).join("")||'<p class="muted">No matching party found.</p>':'';
 $("itemResults").innerHTML=is?b.items.filter(i=>i.name.toLowerCase().includes(is)||(i.code||"").toLowerCase().includes(is)).map(i=>{let movements=[];b.invoices.forEach(inv=>inv.lines.filter(l=>l.itemId===i.id).forEach(l=>movements.push({inv,l})));let purchased=movements.filter(x=>x.inv.type==="Purchase").reduce((s,x)=>s+x.l.qty,0),sold=movements.filter(x=>x.inv.type==="Sales").reduce((s,x)=>s+x.l.qty,0),stock=Number(i.openingStock||0)+purchased-sold;return `<div class="result"><h4>${esc(i.name)} · ${esc(i.code||"No SKU")}</h4><p>Opening ${i.openingStock} ${esc(i.unit)} · Purchased ${purchased} · Sold ${sold} · Current stock <b>${stock} ${esc(i.unit)}</b></p>${movements.map(x=>`<p>${esc(x.inv.type)} · ${esc(x.inv.number)} · ${esc(x.inv.date)} · Qty ${x.l.qty} · ${money(x.l.amount)}</p>`).join("")||'<p>No purchase or sales history.</p>'}</div>`}).join("")||'<p class="muted">No matching item found.</p>':'';
 $("invoiceResults").innerHTML=ns?b.invoices.filter(i=>i.number.toLowerCase().includes(ns)).map(invCard).join("")||'<p class="muted">No matching invoice found.</p>':''}
nav();$("invDate").value=today();$("addLine").onclick=addLine;$("saveParty").onclick=saveParty;$("saveItem").onclick=saveItem;$("saveInvoice").onclick=saveInvoice;
["partySearch","itemSearch","invoiceSearch"].forEach(id=>$(id).addEventListener("input",runSearch));
$("invPartySearch").addEventListener("input",()=>{let p=findPartyFromInput();if(p){$("quickPartyMobile").value=p.mobile||"";$("quickPartyType").value=p.type||"Customer"}});
$("invPartySearch").addEventListener("change",()=>{let p=findPartyFromInput();if(p)$("quickPartyMobile").value=p.mobile||""});
$("invType").onchange=()=>{linesUI().forEach(el=>{let item=biz().items.find(i=>i.id===el.querySelector(".ln-item").value);if(item)el.querySelector(".ln-rate").value=$("invType").value==="Sales"?item.salesRate:item.purchaseRate});calc()};
$("businessBtn").onclick=()=>{let list=state.businesses.map((b,i)=>`${i+1}. ${b.name}`).join("\n"),n=Number(prompt("Enter business number:\n"+list));if(state.businesses[n-1]){state.current=state.businesses[n-1].id;save();render()}};
$("addBusiness").onclick=()=>{let name=$("newBusiness").value.trim();if(!name)return;let b=fresh(name);state.businesses.push(b);state.current=b.id;$("newBusiness").value="";save();render()};
$("exportBtn").onclick=()=>{let blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="my-accounts-backup-"+today()+".json";a.click();URL.revokeObjectURL(url);$("backupMsg").textContent="Backup created. Save it in the Files app."};
$("importFile").onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let x=JSON.parse(await f.text());if(!Array.isArray(x.businesses)||!confirm("Restore replaces current app data. Continue?"))return;state=x;save();render();$("backupMsg").textContent="Backup restored."}catch(err){$("backupMsg").textContent="Invalid backup file."}e.target.value=""};
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
addLine();render();
/* ================= Phase 30: meeting notes made easy – one tap, paste, who was there, timestamped, drafts never lost; share straight from Granola / Wispr Flow (Android); duplicates: "Use this person" ================= */
function nowHM(){ const d=new Date(); return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"); }
const MN_KINDS=[["meet","In person"],["video","Video call"],["call","Phone call"],["site","Site visit"]];
const mnKindL=k=>(MN_KINDS.find(x=>x[0]===k)||[,""])[1];
function mnDraftKey(kind,id){ return `munger.mnDraft:${kind}:${id}`; }
function mnFirstLine(t){ const L=String(t||"").split(/\n/).map(x=>x.replace(/^[#>*\-\s]+/,"").trim()).filter(Boolean); const f=L[0]||""; return f.length<=90? f : f.slice(0,87)+"…"; }
function mn26Modal(kind,id,pre){ const rec=mnRec(kind,id); if(!rec) return; const isC=kind==="c"; const me=myPartner();
  const theirs=isC? peopleAt(rec).slice(0,12) : [rec]; const pick=new Set(isC? (theirs.length===1?[theirs[0].id]:[]) : [rec.id]);
  const draft=offRead(mnDraftKey(kind,id)); const notes=pre?.notes ?? (draft?.t||""); const restored=!pre && draft?.t;
  showModal(`${ovHead("Meeting notes",`<button class="hbtn" data-act="close-modal">Cancel</button>`)}<div class="ovb mn26">
   <div class="mn26who">${isC?`<span class="avatar biz">${ic("biz",20)}</span>`:avatarP(rec)}<div><b>${esc(rec.name)}</b><div class="tag">${esc(isC? (isPartnerCo(rec)?`Partner · ${PKINDS[rec.kind]||""}`:STAGE[rec.status]?.label||"") : workLine(rec))}</div></div></div>
   <div class="chips mn26kind">${MN_KINDS.map(([k,l],i)=>`<button type="button" class="chip ${i===0?"on":""}" data-act="mn26-kind" data-k="${k}">${l}</button>`).join("")}</div>
   <div class="mn26when"><label>When<input type="date" id="mn26D" value="${today()}"></label><label>Time<input type="time" id="mn26T" value="${nowHM()}"></label></div>
   <div class="mn26paste">
     <button type="button" class="mn26pbtn" data-act="mn26-paste" ${notes?"hidden":""}>${ic("doc",22)}<span><b>Paste from Granola or Wispr Flow</b><small>Copy the notes in the app, then tap here</small></span></button>
     ${restored?`<div class="mn26restored">${ic("check",15)} Your unsaved notes from ${esc(new Date(draft.at).toLocaleString("en-ZA",{dateStyle:"medium",timeStyle:"short"}))} are back. <button type="button" class="linkbtn" data-act="mn26-discard">Clear</button></div>`:""}
     <textarea id="mn26N" class="mtgnotes" rows="${notes?12:6}" placeholder="…or type or dictate the notes here. The more complete, the better.">${esc(notes)}</textarea>
     <div class="mn26meta"><span id="mn26W">${wordsOf(notes)?`${wordsOf(notes)} words`:""}</span><button type="button" class="linkbtn" data-act="mn26-paste" ${notes?"":"hidden"} id="mn26More">${ic("doc",14)} Paste more</button></div>
   </div>
   <div class="fld" style="margin-top:10px"><label for="mn26S">Headline <span class="tag" style="font-weight:400">– what came out of it, in one line</span></label><input id="mn26S" value="${esc(pre?.title||mnFirstLine(notes))}" placeholder="e.g. Owner open to selling in 2027, wants to stay on 2 years"></div>
   <div class="lbl" style="margin:12px 4px 6px">Who was there${isC?` from ${esc(rec.name.split(" ")[0])}`:""}</div>
   <div class="rolechips">${theirs.map(k=>`<label><input type="checkbox" name="mn26W" value="${esc(k.id)}" ${pick.has(k.id)?"checked":""}><span>${esc(k.name)}</span></label>`).join("")}</div>
   <input id="mn26WO" class="ss-input" style="margin-top:6px" placeholder="${theirs.length?"Someone else? Type their name":"Who did you meet?"}">
   <div class="lbl" style="margin:12px 4px 6px">From our team</div>
   <div class="rolechips">${S.partners.map(p=>`<label><input type="checkbox" name="mn26O" value="${esc(p)}" ${p===me?"checked":""}><span>${esc(p.split(" ")[0])}</span></label>`).join("")}</div>
   <label class="check" style="margin:14px 4px 0"><input type="checkbox" id="mn26CI" checked> We spoke / met (counts as a check-in)</label>
   <div class="lbl" style="margin:12px 4px 6px">Follow up</div>
   <div class="chips">${CI_WHEN.map(([l,n])=>`<button type="button" class="chip" data-act="mn26-when" data-k="${addDays(n)}">${l}</button>`).join("")}</div>
   <div class="tag" id="mn26Next" style="margin:4px 4px 0">${rec.nextCheckIn?`Currently ${esc(fmtD(rec.nextCheckIn))} – leave it, or pick a new date`:"No follow-up set – pick one so it shows on Today"}</div><input type="hidden" id="mn26NextV" value="">
   <button class="btn primary block" style="margin-top:16px" data-act="mn26-save" data-kind="${kind}" data-id="${esc(id)}">${ic("check",18)} Save meeting notes</button>
   <div class="tag" style="text-align:center;margin-top:6px">Saved as ${esc(S.me?.name||"you")} · ${esc(new Date().toLocaleDateString("en-ZA",{day:"numeric",month:"short"}))} – everyone on the team can read it</div></div>`,true);
  setTimeout(()=>{ const n=$("#mn26N"); if(n&&n.value){ n.focus(); n.setSelectionRange(n.value.length,n.value.length); } },80); }
function mn26Words(){ const n=$("#mn26N"); const w=$("#mn26W"); if(n&&w){ const c=wordsOf(n.value); w.textContent=c?`${c} words`:""; } }
document.addEventListener("input",e=>{ if(e.target.id!=="mn26N") return; mn26Words(); const b=document.querySelector('.mn26pbtn'), m=$("#mn26More"); const has=!!e.target.value.trim(); if(b) b.hidden=has; if(m) m.hidden=!has;
  const s=document.querySelector('[data-act="mn26-save"]'); if(s) offWrite(mnDraftKey(s.dataset.kind,s.dataset.id),{t:e.target.value,at:Date.now()});
  const h=$("#mn26S"); if(h && !h.dataset.touched) h.value=mnFirstLine(e.target.value); });
document.addEventListener("input",e=>{ if(e.target.id==="mn26S") e.target.dataset.touched="1"; });
document.addEventListener("click",async e=>{ const t=e.target.closest('[data-act^="mn26-"]'); if(!t) return; e.preventDefault(); e.stopPropagation(); const a=t.dataset.act;
  if(a==="mn26-open"){ mn26Modal(t.dataset.kind,t.dataset.id); return; }
  if(a==="mn26-kind"){ t.parentElement.querySelectorAll(".chip").forEach(x=>x.classList.toggle("on",x===t)); return; }
  if(a==="mn26-when"){ const on=!t.classList.contains("on"); t.parentElement.querySelectorAll(".chip").forEach(x=>x.classList.remove("on")); t.classList.toggle("on",on); $("#mn26NextV").value=on?t.dataset.k:""; $("#mn26Next").textContent= on?`Next follow-up: ${fmtD(t.dataset.k)} – it'll show on Today`:"Follow-up unchanged"; return; }
  if(a==="mn26-discard"){ const n=$("#mn26N"); n.value=""; n.dispatchEvent(new Event("input",{bubbles:true})); t.closest(".mn26restored")?.remove(); return; }
  if(a==="mn26-paste"){ const n=$("#mn26N"); try{ const txt=await navigator.clipboard.readText(); if(!txt||!txt.trim()){ toast("Nothing copied yet – copy the notes first"); return; } n.value= n.value.trim()? n.value.replace(/\s*$/,"\n\n")+txt : txt; n.rows=12; n.dispatchEvent(new Event("input",{bubbles:true})); toast(`Pasted ${wordsOf(txt)} words`); }catch(_){ n.focus(); toast("Tap in the box, hold, and choose Paste"); } return; }
  if(a==="mn26-save"){ const kind=t.dataset.kind, id=t.dataset.id; const rec=mnRec(kind,id); if(!rec) return; const notes=$("#mn26N").value.replace(/\s+$/,"");
    if(!notes){ toast("Paste or type the notes first"); $("#mn26N").focus(); return; }
    const by=await myName(); const now=new Date().toISOString(); const d=$("#mn26D").value||today(); const how=document.querySelector(".mn26kind .chip.on")?.dataset.k||"meet";
    const withIds=[...document.querySelectorAll("input[name=mn26W]:checked")].map(x=>x.value); const other=$("#mn26WO").value.trim();
    const withN=[...withIds.map(x=>S.contacts.get(x)?.name).filter(Boolean),...(other?[other]:[])]; const ours=[...document.querySelectorAll("input[name=mn26O]:checked")].map(x=>x.value);
    const head=$("#mn26S").value.trim()||mnFirstLine(notes)||"Meeting"; const asCI=$("#mn26CI").checked; const next=$("#mn26NextV").value;
    const entry={id:newId(), d, by, type:asCI?"checkin":"note", how, text:`${mnKindL(how)}: ${head}`, mn:notes, mnAt:now, mnBy:by, mnTime:$("#mn26T").value||"", with:withN, withIds, ours};
    const patch={log:[...(rec.log||[]),entry].slice(-200)}; if(asCI && (!rec.lastContact || d>=rec.lastContact)) patch.lastContact=d; if(next) patch.nextCheckIn=next;
    t.disabled=true; const ok=await dbUpdate((kind==="c"?"companies/":"contacts/")+id,patch); t.disabled=false;
    if(ok){ try{ localStorage.removeItem(mnDraftKey(kind,id)); }catch(_){} closeModal(); toast(next?`Meeting notes saved · follow up ${fmtD(next)}`:"Meeting notes saved"); try{ renderSheet(); }catch(_){} } return; }
},true);
/* the Follow-up card: a clear "Meeting notes" strip with the latest notes, who wrote them and when */
function mn26Card(kind,rec,e,i){ const who=(e.with||[]).join(", "); const words=wordsOf(e.mn); const dt=new Date((e.d||today())+"T00:00");
  return `<button class="mn26c" data-act="mn21-view" data-kind="${kind}" data-id="${esc(rec.id)}" data-i="${i}"><span class="mn26d"><b>${dt.getDate()}</b><small>${esc(dt.toLocaleString("en-ZA",{month:"short"}))}</small></span><span class="mn26b"><span class="mn26h">${esc(actBody(e).replace(/^(In person|Video call|Phone call|Site visit|Meeting notes): /,"")||"Meeting notes")}</span><span class="mn26s">${esc([e.how?mnKindL(e.how):"", who&&`with ${who}`].filter(Boolean).join(" · "))}</span><span class="mn26s">${esc((e.mnBy||e.by||"").split(" ")[0])}${e.mnTime||mnTime(e)?` · ${esc(e.mnTime||mnTime(e))}`:""} · ${words} words</span></span></button>`; }
{ const base=renderSheet; renderSheet=function(){ base(); try{ const sh=document.getElementById("sheet"); if(!sh||!S.sheet||sh.querySelector(".mn26strip")) return; const kind=S.sheet.kind==="company"?"c":"k"; const rec=mnRec(kind,S.sheet.id); if(!rec||S.readOnly&&!mnList(rec).length) return;
  if(kind==="c" && rec.kind==="other") return;
  const fu=[...sh.querySelectorAll(".fsec")].find(f=>f.textContent.trim()==="Follow-up"); const card=fu?.nextElementSibling; if(!card) return;
  card.querySelector(".mnall")?.remove(); const L=mnList(rec);
  const html=`<div class="mn26strip"><div class="mn26top"><span>${ic("doc",16)} Meeting notes${L.length?` <span class="tag">${L.length}</span>`:""}</span>${S.readOnly?"":`<button class="btn sm primary" data-act="mn26-open" data-kind="${kind}" data-id="${esc(rec.id)}">${ic("plus",16)} Add</button>`}</div>
    ${L.length? L.slice(0,3).map(({e,i})=>mn26Card(kind,rec,e,i)).join("") : `<button class="mn26empty" data-act="mn26-open" data-kind="${kind}" data-id="${esc(rec.id)}">Just met or spoke? Paste the Granola or Wispr Flow notes here – dated, timed and saved under your name.</button>`}
    ${L.length>3?`<button class="linkbtn" data-act="mn21-all" data-kind="${kind}" data-id="${esc(rec.id)}" style="margin-top:6px">All ${L.length} meeting notes →</button>`:L.length?`<button class="linkbtn" data-act="mn21-all" data-kind="${kind}" data-id="${esc(rec.id)}" style="margin-top:6px">Read all, copy or download →</button>`:""}</div>`;
  const acts=card.querySelector(".acts"); acts? acts.insertAdjacentHTML("afterend",html) : card.insertAdjacentHTML("beforeend",html); }catch(err){ console.warn(err); } }; }
/* reading notes: show the kind of meeting, who was there and our team */
{ const base=mnView; mnView=function(kind,id,i){ base(kind,id,i); const e=mnRec(kind,id)?.log?.[i]; if(!e) return; const ov=document.querySelector("#modal .ovb"); const tg=ov?.querySelector(".tag"); if(!tg) return;
  const bits=[e.how?mnKindL(e.how):"", (e.with||[]).length?`With ${(e.with||[]).join(", ")}`:"", (e.ours||[]).length?`Muster: ${(e.ours||[]).map(x=>x.split(" ")[0]).join(", ")}`:""].filter(Boolean);
  if(bits.length) tg.insertAdjacentHTML("afterend",`<div class="chips" style="margin:-4px 0 10px">${bits.map(b=>`<span class="chip" style="cursor:default">${esc(b)}</span>`).join("")}</div>`); }; }
{ const base=mnText; mnText=function(rec,e){ const t=base(rec,e); const extra=[e.how?mnKindL(e.how):"", (e.with||[]).length?`With: ${(e.with||[]).join(", ")}`:"", (e.ours||[]).length?`Muster: ${(e.ours||[]).join(", ")}`:""].filter(Boolean).join("\n"); return extra? t.replace("\n\n",`\n${extra}\n\n`) : t; }; }
{ const base=mnTime; mnTime=function(e){ return e.mnTime || base(e); }; }

/* ---------- Share from Granola / Wispr Flow straight into Muster (Android: Share → Muster) ---------- */
const SHARE=(()=>{ try{ const q=new URLSearchParams(location.search); const t=[q.get("title"),q.get("text"),q.get("url")].filter(Boolean).join("\n\n").trim(); if(t){ history.replaceState(null,"",location.pathname+location.hash); return {text:t,title:q.get("title")||""}; } }catch(_){} return null; })();
function sharePicker(){ const s=SHARE; if(!s) return;
  const all=[...companies().filter(c=>c.kind!=="other").map(c=>({k:"c",x:c})),...contacts().map(k=>({k:"k",x:k}))];
  showModal(`${ovHead("Save these notes to…",`<button class="hbtn" data-act="close-modal">Cancel</button>`)}<div class="ovb">
   <div class="card box" style="max-height:110px;overflow:hidden;font-size:13.5px;color:var(--muted);white-space:pre-wrap">${esc(s.text.slice(0,300))}${s.text.length>300?"…":""}</div>
   <input id="shQ" class="ss-input" style="margin-top:10px" placeholder="Type the business or person…" autocomplete="off"><div id="shRes" class="group" style="margin-top:8px"></div></div>`,true);
  const draw=()=>{ const q=normName($("#shQ").value); const L=(q? all.filter(r=>normName(r.x.name).includes(q)) : all.filter(r=>r.k==="c"&&isAcq(r.x)).sort((a,b)=>(b.x.updatedAt||"").localeCompare(a.x.updatedAt||""))).slice(0,8);
    $("#shRes").innerHTML=L.map(r=>`<button class="rowi" data-act="share-pick" data-kind="${r.k}" data-id="${esc(r.x.id)}">${r.k==="k"?avatarP(r.x):`<span class="avatar biz">${ic("biz",20)}</span>`}<span class="main"><span class="t1" style="display:block">${esc(r.x.name)}</span><span class="t2" style="display:block">${esc(r.k==="k"?workLine(r.x):(isPartnerCo(r.x)?"Partner":STAGE[r.x.status]?.label||""))}</span></span></button>`).join("")||`<div class="card empty">No match – add them first, then share again.</div>`; };
  draw(); $("#shQ").addEventListener("input",draw); setTimeout(()=>$("#shQ")?.focus(),100); }
document.addEventListener("click",e=>{ const t=e.target.closest('[data-act="share-pick"]'); if(!t) return; e.preventDefault(); e.stopPropagation(); const s=SHARE; closeModal(); mn26Modal(t.dataset.kind,t.dataset.id,{notes:s.text,title:mnFirstLine(s.title||s.text)}); },true);
{ let done=false; const base=startData; startData=async function(){ await base(); if(SHARE && !done && S.me){ done=true; setTimeout(sharePicker,400); } }; }

/* ---------- Duplicates: pick the person who's already there ---------- */
contactDupCheck=function(){ const w=$("#kDup"); if(!w) return;
  const hits=dupPeople({name:$("#kName").value, cell:$("#kCell").value, email:$("#kEmail")?.value}, FORM.id);
  w.innerHTML=hits.length? `<div class="dup26h">${hits.some(h=>h.strong)?"⚠ Already in Muster":"Is this someone already in Muster?"}</div>${hits.slice(0,3).map(h=>`<div class="dup26">${avatarP(h.k)}<span class="main"><b>${esc(h.k.name)}</b><small>${esc([workLine(h.k), h.k.cell, h.why.join(", ")].filter(Boolean).join(" · "))}</small></span><span class="dup26a">${FORM.id?"":`<button type="button" class="btn sm primary" data-act="dup-merge" data-id="${esc(h.k.id)}">Use this person</button>`}<button type="button" class="btn sm" data-act="dup-open" data-id="${esc(h.k.id)}">View</button></span></div>`).join("")}${FORM.id?"":`<div class="tag" style="margin:4px 2px 0">“Use this person” keeps them and adds anything new you've typed. Not them? Just carry on.</div>`}` : ""; };
dupCheck=function(){ const w=$("#dupWarn"); if(!w) return; const hit=dupCompany($("#cName").value, FORM.id); const L=hit? [] : (typeof fuzzyCompanies==="function"? fuzzyCompanies($("#cName")?.value||"", FORM.id) : []);
  const row=(c,strong)=>`<div class="dup26"><span class="avatar biz">${ic(isPartnerCo(c)?pkIcon(c):"biz",18)}</span><span class="main"><b>${esc(c.name)}</b><small>${esc(isPartnerCo(c)?"Partner · "+(PKINDS[c.kind]||""):c.kind==="other"?"Network company":(STAGE[c.status]?.label||""))}${c.town?` · ${esc(c.town)}`:""}</small></span>${FORM.id?"":`<button type="button" class="btn sm primary" data-act="dup26-usebiz" data-id="${esc(c.id)}">Open this one</button>`}</div>`;
  w.innerHTML= hit? `<div class="dup26h">⚠ Already in Muster</div>${row(hit,true)}` : L.length? `<div class="dup26h">Did you mean…</div>${L.slice(0,3).map(c=>row(c)).join("")}` : ""; };
document.addEventListener("click",e=>{ const t=e.target.closest('[data-act="dup26-usebiz"]'); if(!t) return; e.preventDefault(); e.stopPropagation(); closeModal(); openSheet("company",t.dataset.id); },true);

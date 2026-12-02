/* ================= Phase 29 (security): nothing stays on the phone after signing out; one user's offline data and changes never reach another ================= */
const LOCAL_KEEP=new Set(["munger-voice","munger-install-hint"]);
function storedLoginUid(){ try{ for(const k of Object.keys(localStorage)){ if(/^sb-.+-auth-token$/.test(k)){ const v=JSON.parse(localStorage.getItem(k)||"null"); const u=v?.user?.id||v?.currentSession?.user?.id; if(u) return u; } } }catch(_){} return null; }
function wipeLocal(alsoLogin){ try{ Object.keys(localStorage).forEach(k=>{ if(LOCAL_KEEP.has(k)) return; if(k.startsWith("munger.")||(alsoLogin&&/^sb-.+-auth-token/.test(k))) localStorage.removeItem(k); }); }catch(_){}
  try{ sessionStorage.clear(); }catch(_){}
  S.companies=new Map(); S.contacts=new Map(); S.members=[]; S.me=null; S.meetings=[]; S.commitments=[]; S.links=[]; S.connections=[]; }
let wiping=false;
async function secureSignOut(reason){ if(wiping) return; wiping=true; try{ await sb.auth.signOut(); }catch(_){} try{ await sb.auth.signOut({scope:"local"}); }catch(_){} wipeLocal(true); if(reason) try{ sessionStorage.setItem("musterMsg",reason); }catch(_){} location.replace(location.pathname); }
/* the Sign out button: warn about changes not uploaded yet, then clear everything */
document.addEventListener("click",e=>{ const t=e.target.closest('[data-act="sign-out"]'); if(!t) return; e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
  const n=outbox().length; if(n) confirmBox(`${n} change${n===1?"":"s"} not uploaded yet`,"Signing out removes everything stored on this device, including these changes. Connect to the internet first so they upload, or sign out anyway.","Sign out anyway",()=>secureSignOut());
  else secureSignOut(); },true);
/* signed out anywhere else (session ended, password changed, removed from the team): clear the device too */
sb.auth.onAuthStateChange(ev=>{ if(ev==="SIGNED_OUT" && !wiping){ wipeLocal(true); } });
/* a different login on this device: start clean, never show or upload the previous person's copy */
{ const base=startData; startData=async function(){ const owner=offRead("munger.owner"); if(S.uid){ if(owner && owner!==S.uid){ wipeLocal(false); offWrite(OFF.u,S.uid); } offWrite("munger.owner",S.uid); } await base();
  /* removed from the team: the server no longer lists this login as a member */
  try{ if(navigator.onLine && S.uid && !S.offAuth){ const r=await sb.auth.getSession(); if(r?.data?.session){ const m=await sb.from("members").select("user_id").eq("user_id",S.uid); if(!m.error && !m.cached && Array.isArray(m.data) && m.data.length===0) secureSignOut("This login is no longer on the Muster team, so the data on this device was removed."); } } }catch(_){} }; }
/* message after a forced sign-out */
document.addEventListener("DOMContentLoaded",()=>{ try{ const m=sessionStorage.getItem("musterMsg"); if(m){ sessionStorage.removeItem("musterMsg"); const el=document.getElementById("lErr"); if(el) el.textContent=m; } }catch(_){} });
/* offline with no saved login: say why the app won't open */
{ const base=showLogin; showLogin=function(on){ base(on); if(on && !navigator.onLine){ const el=document.getElementById("lErr"); if(el && !el.textContent) el.textContent="You're offline. Connect to the internet to sign in – for safety, nothing is kept on this device after signing out."; } }; }

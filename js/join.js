/* Local invitation handoff. Never contacts a group server. */
(()=>{
  "use strict";
  const title=document.getElementById("invite-title"),description=document.getElementById("invite-description");
  const open=document.getElementById("open-whisper"),copy=document.getElementById("copy-invite");
  const status=document.getElementById("invite-status"),manual=document.getElementById("manual-copy"),field=document.getElementById("invite-code");
  if(!title||!description||!open||!copy||!status||!manual||!field||!globalThis.WhisperInvite)return;
  let invitation=null;
  function scrub(){
    try{history.replaceState(null,"",location.pathname+location.search)}catch{/* URL may remain visible in a restricted browser. */}
  }
  function reset(){
    invitation=null;open.hidden=true;copy.hidden=true;manual.hidden=true;field.value="";status.textContent="";
  }
  function read(){
    const fragment=location.hash;
    if(fragment==="#main")return;
    reset();
    if(location.search){
      title.textContent="Invalid invitation";
      description.textContent="Ask the group owner for a new invitation link.";
      if(fragment)scrub();
      return;
    }
    const result=WhisperInvite.parseFragment(fragment);
    if(fragment)scrub();
    if(result.status==="ready"){
      invitation=result;title.textContent="You've been invited.";
      description.textContent="Open Whisper to review the group and join. Only join groups you trust.";
      open.hidden=false;copy.hidden=false;
    }else if(result.status==="unsupported"){
      title.textContent="Unsupported invitation";
      description.textContent="This invitation uses a newer or unsupported format. Update Whisper or ask for a new link.";
    }else if(result.status==="invalid"){
      title.textContent="Invalid invitation";
      description.textContent="Ask the group owner for a new invitation link.";
    }else{
      title.textContent="Have an invitation?";
      description.textContent="Open the link sent by your group owner, or enter your invitation directly in Whisper.";
    }
  }
  open.addEventListener("click",()=>{
    if(!invitation)return;
    status.textContent="If Whisper doesn't open, install it or copy the invitation code and open it manually.";
    // Use a fixed scheme and a strictly bounded, URL-safe payload. Never auto-launch.
    try{location.href=invitation.deepLink}catch{status.textContent="Couldn't open Whisper. Copy the invitation code and open it manually."}
  });
  copy.addEventListener("click",async()=>{
    if(!invitation)return;
    const current=invitation;
    try{
      if(!navigator.clipboard?.writeText)throw Error("Clipboard unavailable");
      await navigator.clipboard.writeText(current.code);
      if(invitation===current)status.textContent="Invitation copied. Keep it private.";
    }catch{
      if(invitation!==current)return;
      field.value=current.code;manual.hidden=false;field.focus();field.select();
      status.textContent="Copy the selected code manually. Keep it private.";
    }
  });
  window.addEventListener("hashchange",read);
  window.addEventListener("pagehide",reset);
  window.addEventListener("pageshow",event=>{if(event.persisted)read()});
  read();
})();

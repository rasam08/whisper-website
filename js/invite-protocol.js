/* Whisper invitation transport, v1. The website checks framing only. */
(function(root,factory){
  "use strict";
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  else root.WhisperInvite=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const MAX_PAYLOAD=4096;
  function parseFragment(fragment){
    if(typeof fragment!=="string")return {status:"invalid"};
    if(fragment===""||fragment==="#main")return {status:"empty"};
    if(fragment.length>MAX_PAYLOAD+4)return {status:"invalid"};
    const match=/^#v1\.([A-Za-z0-9_-]{1,4096})$/.exec(fragment);
    if(!match||match[0]!==fragment){
      if(/^#v[0-9]{1,6}\./.test(fragment)&&!fragment.startsWith("#v1."))return {status:"unsupported"};
      return {status:"invalid"};
    }
    const payload=match[1],mod=payload.length%4,last=alphabet.indexOf(payload[payload.length-1]);
    if(mod===1||(mod===2&&(last&15)!==0)||(mod===3&&(last&3)!==0))return {status:"invalid"};
    return {status:"ready",code:"v1."+payload,deepLink:"whisper://join/v1/"+payload};
  }
  return Object.freeze({parseFragment,MAX_PAYLOAD});
});

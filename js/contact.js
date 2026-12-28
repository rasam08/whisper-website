/* Contact form. Sends one message to Web3Forms, and only when the visitor presses Send. */
(function(root,factory){
  "use strict";
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  else api.start(root.document);
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const ENDPOINT="https://api.web3forms.com/submit",TIMEOUT=20000;
  const TEXT={
    off:"This form is not switched on yet.",
    empty:"Please write a message first.",
    sending:"Sending…",
    sent:"Thank you for writing.",
    busy:"Too many messages right now. Your message was not sent. Please try again later.",
    failed:"Your message was not sent. Please try again later.",
    unknown:"We could not confirm that your message was sent. Check your connection and try again."
  };
  const isKey=value=>typeof value==="string"&&/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
  function build(fields,key){
    const text=name=>String(fields[name]??"").trim();
    const message=text("message");
    if(!isKey(key)||!message)return null;
    const topic=text("topic")||"Message";
    const payload={access_key:key,subject:"Whisper website: "+topic,from_name:"Whisper website",topic,message};
    if(text("name"))payload.name=text("name");
    if(text("email"))payload.email=text("email");
    // Only programs that fill in every field set this. The service then rejects the message.
    if(fields.botcheck)payload.botcheck=true;
    return payload;
  }
  // "sent" needs a clear yes from the service. Without any answer the result is unknown.
  async function send(payload,request,timeout=TIMEOUT){
    const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),timeout);
    try{
      const response=await request(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(payload),credentials:"omit",signal:stop.signal});
      if(response.status===429)return "busy";
      if(!response.ok)return "failed";
      let answer;try{answer=await response.json()}catch{return "unknown"}
      return answer?.success===true?"sent":"failed";
    }catch{return "unknown"}finally{clearTimeout(timer)}
  }
  function start(document){
    const get=id=>document.getElementById(id);
    const form=get("contact-form"),button=get("contact-send"),status=get("contact-status"),title=get("contact-title");
    if(!form||!button||!status||!title)return;
    const key=form.dataset.accessKey;
    if(!isKey(key)){status.textContent=TEXT.off;return}
    button.disabled=false;
    let busy=false;
    form.addEventListener("submit",async event=>{
      event.preventDefault();
      if(busy)return;
      const payload=build(Object.fromEntries(new FormData(form)),key);
      if(!payload){status.textContent=TEXT.empty;return}
      busy=true;button.disabled=true;status.textContent=TEXT.sending;
      const result=await send(payload,(url,options)=>fetch(url,options));
      busy=false;button.disabled=false;status.textContent=TEXT[result];
      if(result!=="sent")return;
      form.reset();form.hidden=true;title.textContent="Message sent";title.focus();
    });
  }
  return Object.freeze({isKey,build,send,start,TEXT,ENDPOINT});
});

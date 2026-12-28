const {test}=require("node:test");
const assert=require("node:assert/strict");
const {readFileSync}=require("node:fs");
const {join}=require("node:path");
const {isKey,build,send,ENDPOINT}=require("../js/contact.js");
const key="00000000-0000-4000-8000-000000000000";
const page=readFileSync(join(__dirname,"../contact/index.html"),"utf8"),script=readFileSync(join(__dirname,"../js/contact.js"),"utf8");
const answer=(status,body)=>async()=>({status,ok:status>=200&&status<300,json:async()=>{if(body===undefined)throw Error("no JSON");return body}});
test("placeholder and email addresses are not keys",()=>{for(const value of ["YOUR_ACCESS_KEY_HERE","someone@example.com","",undefined,key+"0"])assert.equal(isKey(value),false,String(value));assert.equal(isKey(key),true)});
test("nothing is built without a key or a message",()=>{assert.equal(build({message:"Hello"},"YOUR_ACCESS_KEY_HERE"),null);assert.equal(build({message:" \n "},key),null)});
test("only filled fields are sent",()=>{
  assert.deepEqual(build({topic:"Idea",message:" Hello ",name:"",email:" "},key),{access_key:key,subject:"Whisper website: Idea",from_name:"Whisper website",topic:"Idea",message:"Hello"});
  const full=build({topic:"Question",message:"Hello",name:"Rowan",email:"rowan@example.com",botcheck:"on"},key);
  assert.equal(full.email,"rowan@example.com");assert.equal(full.name,"Rowan");assert.equal(full.botcheck,true);
});
test("sent only after a clear yes",async()=>{
  assert.equal(await send({},answer(200,{success:true})),"sent");
  assert.equal(await send({},answer(200,{success:false})),"failed");
  assert.equal(await send({},answer(200)),"unknown");
  assert.equal(await send({},answer(400,{success:false})),"failed");
  assert.equal(await send({},answer(500)),"failed");
  assert.equal(await send({},answer(429)),"busy");
  assert.equal(await send({},async()=>{throw TypeError("offline")}),"unknown");
});
test("gives up when no answer comes",async()=>{
  const hang=(url,{signal})=>new Promise((_,reject)=>signal.addEventListener("abort",()=>reject(signal.reason)));
  assert.equal(await send({},hang,20),"unknown");
});
test("sends to the form service only, without cookies",async()=>{
  let seen;await send({message:"Hello"},async(url,options)=>{seen={url,options};return answer(200,{success:true})()});
  assert.equal(seen.url,ENDPOINT);assert.equal(seen.options.method,"POST");assert.equal(seen.options.credentials,"omit");assert.deepEqual(JSON.parse(seen.options.body),{message:"Hello"});
});
test("page shows no email address and may contact nothing else",()=>{
  for(const text of [page,script])assert.doesNotMatch(text,/[\w.+-]+@[\w-]+\.[a-z]{2,}|mailto:/i);
  assert.ok(isKey(/data-access-key="([^"]*)"/.exec(page)[1]),"the page needs a valid key");
  const policy=/Content-Security-Policy" content="([^"]+)"/.exec(page)[1];
  assert.match(policy,/default-src 'none'/);assert.match(policy,/connect-src https:\/\/api\.web3forms\.com;/);assert.match(policy,/form-action 'none'/);
  assert.doesNotMatch(page,/<script(?![^>]*src="\.\.\/js\/)/);
});

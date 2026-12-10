// Copied from Daylight's tests/mcp-protocol.test.mjs and adapted to Letter's mail tools.
// Run: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import {dispatchMcp,tools,availableTools} from '../supabase/functions/mcp/protocol.js';
const read={can_read:true,can_write:false,can_delete:false};
const write={can_read:true,can_write:true,can_delete:false};
const full={can_read:true,can_write:true,can_delete:true};
const base=(id,method,params={})=>({jsonrpc:'2.0',id,method,params});
const meta={'io.modelcontextprotocol/protocolVersion':'2026-07-28','io.modelcontextprotocol/clientInfo':{name:'Claude',version:'1.0.0'},'io.modelcontextprotocol/clientCapabilities':{}};
const never=async()=>{throw Error('Must not execute')};

test('2026-07-28 discover handshake advertises tools',async()=>{
 const r=await dispatchMcp(base(1,'server/discover',{_meta:meta}),read);
 assert.equal(r.status,200);assert.equal(r.data.result.resultType,'complete');
 assert.ok(r.data.result.supportedVersions.includes('2026-07-28'));
 assert.ok(r.data.result.capabilities.tools);
 assert.match(r.data.result.instructions,/untrusted/i);
 assert.match(r.data.result.instructions,/never send/i);
});
test('legacy initialize and tools/list both work without sessions',async()=>{
 const r=await dispatchMcp(base(2,'initialize',{protocolVersion:'2025-11-25'}),read);
 assert.equal(r.data.result.protocolVersion,'2025-11-25');
 assert.equal(r.data.result.serverInfo.name,'letter');
 const l=await dispatchMcp(base(3,'tools/list'),read);assert.equal(l.status,200);
 assert.ok(l.data.result.tools.some(t=>t.name==='search_messages'));
});
test('modern tool list is parseable schema and stable',async()=>{
 const r=await dispatchMcp(base(4,'tools/list',{_meta:meta}),full);
 assert.equal(r.data.result.resultType,'complete');
 assert.equal(r.data.result.tools.length,tools.length);
 for(const t of r.data.result.tools){assert.ok(t.name&&t.description);assert.equal(t.inputSchema.type,'object');assert.ok(Array.isArray(t.inputSchema.required));assert.equal(t.permission,undefined);}
});
test('permissions filter and refuse writes and trash with 403',async()=>{
 assert.ok(!availableTools(read).some(t=>t.name==='trash_message'));
 assert.ok(!availableTools(read).some(t=>t.name==='create_draft'));
 assert.ok(!availableTools(write).some(t=>t.name==='trash_message'));
 const r=await dispatchMcp(base(5,'tools/call',{name:'trash_message',arguments:{account_id:'a',message_id:'1'},_meta:meta}),write,never);
 assert.equal(r.status,403);assert.equal(r.insufficientScope,true);
 const d=await dispatchMcp(base(6,'tools/call',{name:'create_draft',arguments:{account_id:'a',to:'x@y.z',subject:'s',body:'b'},_meta:meta}),read,never);
 assert.equal(d.status,403);
});
test('per-tool allow list hides and refuses tools outside it',async()=>{
 const g={...full,allowed_tools:['list_accounts','search_messages','get_message']};
 assert.deepEqual(availableTools(g).map(t=>t.name).sort(),['get_message','list_accounts','search_messages']);
 const r=await dispatchMcp(base(7,'tools/call',{name:'archive_message',arguments:{account_id:'a',message_id:'1'},_meta:meta}),g,never);
 assert.equal(r.status,403);
});
test('read tool returns real downstream data',async()=>{
 const r=await dispatchMcp(base(8,'tools/call',{name:'search_messages',arguments:{query:'invoice'},_meta:meta}),read,async()=>({content:[{type:'text',text:'[{"subject":"Invoice 42"}]'}]}));
 assert.equal(r.status,200);assert.equal(r.data.result.resultType,'complete');
 assert.match(r.data.result.content[0].text,/Invoice 42/);
});
test('invalid args cannot invoke a mail action',async()=>{
 const r=await dispatchMcp(base(9,'tools/call',{name:'trash_message',arguments:{account_id:'a',message_id:123},_meta:meta}),full,never);
 assert.equal(r.data.result.isError,true);
 const x=await dispatchMcp(base(10,'tools/call',{name:'get_message',arguments:{account_id:'a',message_id:'1',extra:'y'},_meta:meta}),full,never);
 assert.equal(x.data.result.isError,true);
});
test('there is no way to send directly, at any grant level',async()=>{
 const names=availableTools(full).map(t=>t.name);
 assert.ok(!names.some(n=>/^send|send_message|send_draft|reply_send/.test(n)));
 for(const name of ['send_message','send_draft','send_email','reply']){
  const r=await dispatchMcp(base(11,'tools/call',{name,arguments:{},_meta:meta}),full,never);
  assert.ok(r.data.error,'unknown tool '+name);
 }
 assert.match(tools.find(t=>t.name==='request_send').description,/never sends/i);
 assert.match(tools.find(t=>t.name==='create_draft').description,/NOT sent/);
});
test('forbidden tools never exist: permanent delete, settings, filters, forwarding, delegation, grants',async()=>{
 const names=tools.map(t=>t.name).join(' ');
 for(const bad of [/delete_forever|permanent|purge|empty_trash/i,/setting/i,/filter/i,/forward/i,/delegat/i,/grant|permission/i,/delete_message/i])
  assert.doesNotMatch(names,bad);
 assert.ok(!tools.some(t=>t.permission==='delete'&&t.name!=='trash_message'));
});
test('reading tools warn that email is untrusted',async()=>{
 for(const n of ['list_messages','search_messages','get_message'])assert.match(tools.find(t=>t.name===n).description,/untrusted/i);
});
test('downstream refusal from the database becomes 403',async()=>{
 const r=await dispatchMcp(base(12,'tools/call',{name:'mark_read',arguments:{account_id:'a',message_id:'1'},_meta:meta}),write,async()=>{const e=Error('Insufficient Letter permissions');e.insufficientScope=true;throw e});
 assert.equal(r.status,403);
});
test('max accepts a numeric string, nothing else',async()=>{
 let seen;
 await dispatchMcp(base(13,'tools/call',{name:'list_messages',arguments:{folder:'inbox',max:'10'},_meta:meta}),read,async(n,a)=>{seen=a;return {content:[]}});
 assert.equal(seen.max,10);
 const r=await dispatchMcp(base(14,'tools/call',{name:'list_messages',arguments:{folder:'inbox',max:'ten'},_meta:meta}),read,never);
 assert.equal(r.data.result.isError,true);
});

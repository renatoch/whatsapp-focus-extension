const test=require('node:test'), assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const modes={'extract-only':'Só extrair o .md','replace-names':'Trocar nomes','replace-names-and-dates':'Trocar nomes e tirar datas','remove-dates':'Tirar datas'};
const encode=text=>new TextEncoder().encode(text);
function harness(extract=async()=>({bytes:encode('A')})) {
  const nodes={archive:{},'zip-status':{},'zip-actions':{hidden:true}},listeners={},revoked=[],blobs=[],downloads=[];
  for(const id of Object.keys(modes))nodes[id]={};
  for(const [name,node]of Object.entries(nodes))node.addEventListener=(type,fn)=>listeners[name+':'+type]=fn;
  vm.runInNewContext(fs.readFileSync(path.join(root,'export-popup.js'),'utf8'),{
    document:{getElementById:id=>nodes[id],createElement:tag=>{assert.equal(tag,'a');return {click(){downloads.push({href:this.href,name:this.download});}};}},
    window:{addEventListener:(type,fn)=>listeners[type]=fn},Blob,TextDecoder,
    MirrorMarkdownPseudonyms:require('../markdown-pseudonyms.js'),
    URL:{createObjectURL:blob=>{blobs.push(blob);return `blob:synthetic-${blobs.length}`;},revokeObjectURL:url=>revoked.push(url)},
    MirrorZipMarkdown:{MAX_ZIP:64*1024*1024,extractMarkdown:extract}});
  const select=async(name='Synthetic.zip')=>{nodes.archive.files=[{name,size:10,arrayBuffer:async()=>new ArrayBuffer(1)}];await listeners['archive:change']();};
  return {nodes,listeners,revoked,select,blobs,downloads,click:(id='extract-only')=>listeners[id+':click']()};
}
test('downloads only after an action, then clears result and revokes URLs on replacement/close',async()=>{
  const h=harness();h.click();assert.equal(h.downloads.length,0);await h.select();assert.equal(h.nodes['zip-actions'].hidden,false);
  assert.equal(h.nodes.archive.value,'');assert.equal(h.downloads.length,0);h.click();assert.match(h.nodes['zip-status'].textContent,/solicitado/);
  await h.select();assert.deepEqual(h.revoked,['blob:synthetic-1']);h.click();h.listeners.pagehide();assert.equal(h.nodes['zip-actions'].hidden,true);
  assert.deepEqual(h.revoked,['blob:synthetic-1','blob:synthetic-2']);h.click();assert.equal(h.downloads.length,2);
});
test('obsolete extraction cannot overwrite a new selection',async()=>{
  let finish;const h=harness(async(_buffer,name)=> name==='Old.zip'?await new Promise(resolve=>finish=resolve):{bytes:encode('B')});
  const old=h.select('Old.zip');await new Promise(resolve=>setImmediate(resolve));await h.select('New.zip');
  finish({bytes:encode('A')});await old;h.click();assert.equal(await h.blobs[0].text(),'B');
});
test('four choices download neutral chat.md and transform only requested metadata',async()=>{
  const title='# Exportação de conversas do WhatsApp: ', date='Data de exportação: October 6, 2026 at 2:05 PM\r\n';
  const one='Encontro dia 15/10 às 10:00', two='Resposta\r\n> _Você: citação_\r\nData de exportação: texto da mensagem\r\n';
  const build=(names,dates)=>`\ufeff${title}${names?'Chat':'+00 0000'}\r\n${dates?'':date}\r\n${dates?'':'[7:05 AM] '}**${names?'Eu':'Você'}:** ${one}\r\n${dates?'':'[07:06:59] '}**${names?'Pessoa 1':'Amiga'}:** ${names?two.replace('_Você:','_Eu:'):two}`;
  const original=encode(build(false,false)),h=harness(async()=>({bytes:original}));
  await h.select('+00 0000.zip');for(const id of Object.keys(modes))h.click(id);
  assert.deepEqual(h.downloads.map(d=>d.name),Array(4).fill('chat.md'));
  for(const [i,bytes] of [original,encode(build(true,false)),encode(build(true,true)),encode(build(false,true))].entries()){
    assert.deepEqual(new Uint8Array(await h.blobs[i].arrayBuffer()),bytes);
  }
  assert.deepEqual(h.revoked,['blob:synthetic-1','blob:synthetic-2','blob:synthetic-3']);
});
test('errors hide stale actions and invalid UTF-8 is refused',async()=>{
  const h=harness(async(_buffer,name)=>{if(name==='Bad.zip')throw new Error('ZIP inválido.');return {bytes:name==='UTF.zip'?new Uint8Array([0xff]):encode('B')};});
  await h.select();await h.select('Bad.zip');assert.equal(h.nodes['zip-actions'].hidden,true);assert.equal(h.nodes['zip-status'].textContent,'ZIP inválido.');
  await h.select('UTF.zip');assert.equal(h.nodes['zip-actions'].hidden,true);assert.match(h.nodes['zip-status'].textContent,/UTF-8/);h.click();assert.equal(h.blobs.length,0);
});
test('panel labels match clipboard actions and no permissions were added',()=>{
  const html=fs.readFileSync(path.join(root,'zip-panel.html'),'utf8'),menu=fs.readFileSync(path.join(root,'copy-menu.js'),'utf8');
  for(const [id,label] of Object.entries(modes)){
    assert.ok(html.includes(`id="${id}"`)&&html.includes(`>${label}<`));if(id!=='extract-only')assert.ok(menu.includes(`'${label}'`));
  }
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
  assert.equal(manifest.action.default_popup,'export-popup.html');assert.deepEqual(manifest.permissions,['storage','clipboardRead','clipboardWrite','offscreen']);
});

(() => {
 const get=id=>document.getElementById(id);
 const box=get('panorama');
 if (!box) return;
 function update(){
  const pt=document.documentElement.lang.startsWith('pt');
  const say=(en,br)=>pt?br:en;
  const off=get('mac-off').checked, a=get('worker-cloud').checked, b=get('sync-cloud').checked;
  const read=!off||a, sync=!off||b, fresh=read&&sync;
  const place=v=>v?say('Cloud','Nuvem'):'Mac';
  const task=(id,at,label,ok)=>{
    const node=get(id);
    node.textContent=place(at)+' · '+label;
    node.dataset.status=ok?'ok':'wait';
  };
  task('ocr-state',a,read?say('Running','Ativo'):say('Stopped','Parado'),read);
  task('sync-state',b,!sync?say('Stopped','Parado'):!read?say('Waiting','Em espera'):say('Running','Ativa'),fresh);
  get('fresh').textContent=fresh?say('Current','Atualizado'):say('Stale','Desatualizado');
  get('fresh').dataset.status=fresh?'ok':'wait';
  get('explain').textContent=!off
   ?say('New scans reach the site. Switch off the Mac to test this setup.','Os novos documentos chegam ao site. Desligue o Mac para testar.')
   :fresh?say('Both jobs run in the cloud. New scans reach the site even with the Mac off.','As duas tarefas rodam na nuvem. Novos documentos chegam ao site mesmo com o Mac desligado.')
   :read?say('OCR finishes, but sync is offline. The new result waits in the queue.','O OCR terminou, mas a sincronização está parada. O resultado fica na fila.')
   :sync?say('Sync is ready. Without OCR there is no new result to send.','A sincronização está pronta. Sem OCR não há resultado novo para enviar.')
   :say('The site still opens. Both jobs stopped, so it shows the previous result.','O site abre. As duas tarefas pararam e o resultado anterior continua visível.');
 }
 box.addEventListener('change',update);
 get('pw-reset').onclick=()=>{box.querySelectorAll('input').forEach(x=>x.checked=false);update()};
 new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 update();
})();

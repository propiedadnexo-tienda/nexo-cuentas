/* NEXO Finance: «Pegar código» de NEXO AUTOMATIC. Cada empresa puede estar en una cuenta distinta de NEXO AUTOMATIC:
   en cada cuenta se copia su código (Conectar → «Ver código para copiar») y se pega aquí. Se guarda en el servidor,
   uno por cuenta, y la gestión junta las empresas de todas. */
(function(){
 var RX=/^nfl1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]{43}$/;
 var disc=document.getElementById('gdisc');if(!disc)return;var anchor=disc.parentNode;
 var box=document.createElement('div');box.className='pcode';
 box.innerHTML='<label for="ncode" style="margin-top:0">Pegar código de NEXO AUTOMATIC</label>'+
  '<div style="display:flex;flex-wrap:wrap;gap:8px"><input id="ncode" autocomplete="off" spellcheck="false" placeholder="nfl1.…" style="flex:1 1 16em;font-family:ui-monospace,monospace;font-size:14px">'+
  '<button type="button" id="ncodeb" style="background:var(--cel);color:#000;border:0">Conectar con código</button></div>'+
  '<p class="hint" id="ncodem" style="margin:6px 0 14px">Para cada cuenta de NEXO AUTOMATIC donde tengas una empresa: entra a <a href="https://app.nexosistem.shop/api/integrations/nexo-finance/conectar" target="_blank" rel="noopener">Conectar</a>, pulsa «Ver código para copiar», cópialo y pégalo aquí. Puedes pegar varios, uno por cuenta.</p>';
 anchor.parentNode.insertBefore(box,anchor.nextSibling);
 var inp=document.getElementById('ncode'),btn=document.getElementById('ncodeb'),msg=document.getElementById('ncodem');
 function say(t,bad){msg.textContent=t;msg.style.color=bad?'var(--neg)':'';}
 btn.addEventListener('click',async function(){
  var v=String(inp.value||'').replace(/\s+/g,'');
  if(!RX.test(v)){say('Ese no parece un código de NEXO AUTOMATIC. Debe empezar con nfl1.',true);inp.focus();return}
  var view=document.getElementById('gview');if(!view){say('Recarga la página e intenta otra vez.',true);return}
  btn.disabled=true;btn.textContent='Conectando…';
  try{window.gLink=v;window.gErr='';
   // El programa carga la gestión con su botón «Actualizar» (data-gref); se usa uno temporal y se espera a que termine.
   var t=document.createElement('button');t.type='button';t.hidden=true;t.setAttribute('data-gref','');view.appendChild(t);t.click();t.remove();
   for(var i=0;i<120&&(window.gLoading||window.gLink===v);i++){await new Promise(function(r){setTimeout(r,250)});if(!window.gLoading&&window.gLink===v&&i>4)break}
   if(window.gLink){say('Primero inicia sesión en NEXO Finance.',true)}
   else if(window.gErr){say(window.gErr,true)}
   else{inp.value='';say('Listo: cuenta conectada. Pega otro código si tienes más cuentas.');location.hash='administracion'}}
  catch(e){say('No se pudo conectar. Intenta otra vez.',true)}
  finally{btn.disabled=false;btn.textContent='Conectar con código'}
 });
 inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();btn.click()}});
})();

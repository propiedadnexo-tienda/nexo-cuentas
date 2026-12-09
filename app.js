/* NEXO Finance: carga el programa y luego los complementos, en orden. */
(function(){var s=document.createElement('script');s.src='/app-core.js';s.onload=function(){var c=document.createElement('script');c.src='/codigo.js';c.onload=function(){var a=document.createElement('script');a.src='/empresas.js';document.body.appendChild(a)};document.body.appendChild(c)};document.body.appendChild(s)})();

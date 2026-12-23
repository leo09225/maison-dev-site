(function(){
var d=document,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
window.$=$;window.$$=$$;window.ANIM=d.documentElement.classList.contains('anim');
// Photo indisponible : elle disparaît, sans cadre vide
$$('.ph img').forEach(function(i){function ko(){i.closest('.ph').classList.add('ko')}i.addEventListener('error',ko);if(i.complete&&!i.naturalWidth&&i.loading!=='lazy')ko()});
var dl=$('dialog');
$$('button.ph').forEach(function(b){b.addEventListener('click',function(){var i=$('img',dl);i.src=b.dataset.full;i.alt=b.dataset.cap;$('span',dl).textContent=b.dataset.cap;dl.showModal()})});
dl.addEventListener('click',function(e){if(e.target===dl||e.target.tagName==='BUTTON')dl.close()});
// Ouvert ou fermé, à l'heure de Paris. HEURES = {jour:[[début,fin],…]} en heures décimales
var H=window.HEURES;
if(H){
var n=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'})),j=n.getDay(),h=n.getHours()+n.getMinutes()/60,
noms=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'],
f=function(x){var m=Math.round(x%1*60);return Math.floor(x)+'h'+(m?(m<10?'0':'')+m:'')},t='';
(H[j]||[]).forEach(function(c){if(!t){if(h<c[0])t='Ouvre aujourd’hui à '+f(c[0]);else if(h<c[1])t='Ouvert jusqu’à '+f(c[1])}});
if(!t){var k=j;do{k=(k+1)%7}while(!H[k]);t='Ouvre '+(k===(j+1)%7?'demain':noms[k])+' à '+f(H[k][0][0])}
$$('.st').forEach(function(e){e.textContent=t});
var r=$('.hor tr[data-j="'+j+'"]');if(r)r.className='auj';
}
// Formulaire : les choix écrivent un SMS. {nom} = valeur du champ, [texte {nom}] disparaît si le champ est vide
$$('form[data-num]').forEach(function(F){
function maj(){var v={};$$('input,textarea',F).forEach(function(i){if(!i.name)return;if(i.type==='radio'){if(i.checked)v[i.name]=i.value}else if(i.type==='checkbox'){if(i.checked)v[i.name]=(v[i.name]?v[i.name]+', ':'')+i.value}else v[i.name]=i.value.trim()});
var m=F.dataset.tpl.replace(/\[([^\]]*)\{(\w+)\}([^\]]*)\]/g,function(_,a,k,b){return v[k]?a+v[k]+b:''}).replace(/\{(\w+)\}/g,function(_,k){return v[k]||''});
$('.bulle',F).textContent=m;$('a.btn',F).href='sms:'+F.dataset.num+'?&body='+encodeURIComponent(m);
F.dispatchEvent(new CustomEvent('maj',{detail:v}))}
F.addEventListener('input',maj);F.addEventListener('submit',function(e){e.preventDefault()});setTimeout(maj)});
// Avant / après à glisser
$$('.ba').forEach(function(b){var i=$('input',b);function m(){b.style.setProperty('--x',i.value+'%')}i.addEventListener('input',m);m()});
var ap=$('.appel');addEventListener('scroll',function(){ap.classList.toggle('on',scrollY>520)},{passive:true});
})();

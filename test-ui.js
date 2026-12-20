// Изолированная проверка обработчиков без движка браузера и сетевых запросов.
const vm=require('node:vm'), fs=require('node:fs'), a=require('node:assert/strict');
class Elem {
  constructor(){this.children=[];this.value='';}
  append(...els){this.children.push(...els)}
  replaceChildren(){this.children=[]}
  showModal(){this.open=true}
  close(){this.open=false}
  click(){if(this.onclick)this.onclick()}
}
const storage=new Map();
let downloaded;
function load(){
  const nodes={}, $=sel=>nodes[sel]??=new Elem();
  const context=vm.createContext({
    document:{querySelector:$,createElement:()=>new Elem()},
    confirm:()=>true, Blob, URL:{createObjectURL(b){downloaded=b;return 'data:'},revokeObjectURL(){}},
    setTimeout:fn=>fn(),localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
  });
  for(const f of ['model.js','app.js'])vm.runInContext(fs.readFileSync(f,'utf8'),context);
  return $;
}
(async()=>{
  let $=load();
  $('#goal').value='Цель';$('#goal').oninput({target:$('#goal')});
  for(const n of [5,3,2,1,8]){
    $('#name').value='Карточка '+n;$('#points').value=String(n);$('#priority').value='Средний';
    $('form').onsubmit({preventDefault(){}});
  }
  const advance=i=>$('#board').children[i].children[1].children[2].children[1].click();
  for(let i=0;i<4;i++)advance(0);
  advance(1);advance(1);advance(1);a.equal($('#alert').hidden,false);
  advance(2);advance(1);$=load();
  a.equal($('#goal').value,'Цель');a.equal($('#result').textContent,'5 из 11 баллов · 45 %');
  console.log('OK  Сохранение и повторная загрузка доски');
  $('#export').click();a.equal(JSON.parse(await downloaded.text()).tasks.length,5);
  console.log('OK  Выгрузка пяти карточек в JSON');
  $('#close').click();$=load();$('#history').click();
  a.equal($('#board').children[0].children.length,5);
  a.equal($('#past').children[1].textContent,'5 из 11 баллов · 45 %');
  console.log('OK  Четыре идеи и итог спринта в истории');
})().catch(e=>{console.error(e);process.exitCode=1});

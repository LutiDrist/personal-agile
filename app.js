'use strict';
const $=selector=>document.querySelector(selector), key='takt.v1';
let data=Takt.fresh(), blocked=false;
try {data=JSON.parse(localStorage.getItem(key))||data;} catch {blocked=true;}
function item(tag,text,cls=''){
  const el=document.createElement(tag); el.textContent=text; el.className=cls; return el;
}
function message(txt=''){ $('#alert').textContent=txt; $('#alert').hidden=!txt; }
function save(){
  try {
    if (blocked) throw Error();
    localStorage.setItem(key,JSON.stringify(data));
  } catch {$('#save').textContent='Нет доступа к хранилищу. Скачайте копию до закрытия окна.';}
}
function change(fn){
  try {fn();message();save();render();} catch(error){message(error.message);}
}
function render(){
  const v=Takt.stats(data);
  $('#number').textContent='СПРИНТ '+String(data.sprint).padStart(2,'0');
  $('#goal').value=data.goal;
  $('#result').textContent=v.done+' из '+v.plan+' баллов · '+v.percent+' %';
  $('progress').value=v.percent;
  $('#board').replaceChildren();
  Takt.stages.forEach((title,i)=>{
    const col=item('section','','column c'+i);
    const tasks=data.tasks.filter(t=>t.stage===i).sort((a,b)=>Takt.priorities.indexOf(a.priority)-Takt.priorities.indexOf(b.priority));
    const head=item('h2',title); head.append(item('span',tasks.length+(i===2?' / 2':'')));
    col.append(head);
    if(!tasks.length) col.append(item('p',['Добавьте новую задачу','Выберите задачу из идей','Начните задачу из плана','Здесь появятся результаты'][i],'hint'));
    for(const t of tasks){
      const article=item('article',''), meta=item('div','','meta'), actions=item('div','','actions');
      meta.append(item('b',t.priority,'p'+Takt.priorities.indexOf(t.priority)),item('small',t.points+' б.'));
      article.append(meta,item('h3',t.title));
      if(i>0){
        const back=item('button','← Назад');back.onclick=()=>change(()=>Takt.move(data,t.id,-1));actions.append(back);
      }else{
        const del=item('button','Удалить');del.onclick=()=>{if(confirm('Удалить задачу?'))change(()=>data.tasks=data.tasks.filter(x=>x!==t))};actions.append(del);
      }
      if(i<3){
        const next=item('button',['В план →','Начать →','Готово ✓'][i],'forward');
        next.onclick=()=>change(()=>Takt.move(data,t.id,1));actions.append(next);
      }
      article.append(actions);col.append(article);
    }
    $('#board').append(col);
  });
}
$('form').onsubmit=e=>{
  e.preventDefault();
  change(()=>{Takt.add(data,$('#name').value,Number($('#points').value),$('#priority').value);$('#name').value='';});
};
$('#goal').oninput=e=>{data.goal=e.target.value;save()};
$('#close').onclick=()=>{if(confirm('Сохранить итог спринта и вернуть незавершённые задачи в идеи?'))change(()=>Takt.close(data))};
$('#history').onclick=()=>{
  $('#past').replaceChildren();
  if(!data.history.length)$('#past').append(item('p','Завершённых спринтов пока нет.'));
  for(const h of data.history){
    $('#past').append(item('h3','Спринт '+h.number+' · '+(h.goal||'Без цели')),item('p',h.done+' из '+h.plan+' баллов · '+h.percent+' %'));
    for(const t of h.finished)$('#past').append(item('p','✓ '+t.title+' · '+t.points+' б.'));
  }
  $('dialog').showModal();
};
$('#dismiss').onclick=()=>$('dialog').close();
$('#export').onclick=()=>{
  const a=item('a','');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download='takt-'+data.sprint+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
if(blocked)$('#save').textContent='Хранилище недоступно. Скачайте копию до закрытия окна.';
render();

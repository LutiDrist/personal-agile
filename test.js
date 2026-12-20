const a=require('node:assert/strict'), m=require('./model.js');
let n=0;
function check(name,fn){fn();console.log('OK '+(++n)+'  '+name);}
const s=m.fresh();
check('Пустой план',()=>a.equal(m.stats(s).percent,0));
check('Пробельное название',()=>a.throws(()=>m.add(s,'  ',3,'Средний')));
check('Недопустимая оценка',()=>a.throws(()=>m.add(s,'Задача',4,'Средний')));
for(const points of [5,3,2,1,8])m.add(s,'Задача '+points,points,'Высокий');
for(const id of [1,2,3,4])m.move(s,id,1);
check('Идеи исключены из плана',()=>a.equal(m.stats(s).plan,11));
m.move(s,1,1);m.move(s,2,1);
check('Лимит двух задач',()=>{a.throws(()=>m.move(s,3,1));a.equal(s.tasks[2].stage,1)});
m.move(s,1,1);m.move(s,3,1);
check('Обратный ход при полном лимите',()=>a.throws(()=>m.move(s,1,-1)));
check('Прогресс по баллам',()=>a.deepEqual(m.stats(s),{plan:11,done:5,percent:45}));
check('Сохранение в JSON',()=>a.deepEqual(JSON.parse(JSON.stringify(s)),s));
check('Закрытие спринта',()=>{m.close(s);a.equal(s.sprint,2);a.equal(s.history[0].finished.length,1);a.equal(s.history[0].done,5);a.equal(s.tasks.length,4);a.ok(s.tasks.every(t=>t.stage===0))});
check('Повторное закрытие пустого плана',()=>a.throws(()=>m.close(s)));

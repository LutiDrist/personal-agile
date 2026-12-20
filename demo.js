const m=require('./model.js'), s=m.fresh();
s.goal='Подготовить первую версию сайта';
for (const [title,points,priority] of [
 ['Сверстать главную страницу',5,0],['Настроить форму связи',3,0],
 ['Проверить мобильную версию',2,1],['Обновить инструкцию',1,2],
 ['Добавить раздел с отзывами',8,1]])m.add(s,title,points,m.priorities[priority]);
for (const id of [1,2,3,4]) m.move(s,id,1);
m.move(s,1,1);m.move(s,2,1);
try{m.move(s,3,1)}catch(e){console.log(e.message)}
m.move(s,1,1);m.move(s,3,1);
console.log('Спринт',s.sprint,'·',s.goal);
for(const t of s.tasks){
  console.log(m.stages[t.stage].padEnd(10),String(t.points),'б. ',t.title);
}
const v=m.stats(s);
console.log('Результат:',v.done,'из',v.plan,'баллов ·',v.percent+' %');
m.close(s);
console.log('Спринт',s.sprint,'· идей:',s.tasks.length,'· записей в истории:',s.history.length);

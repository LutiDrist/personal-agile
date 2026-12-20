'use strict';
const Takt = (() => {
  const fresh = () => ({sprint:1, goal:'', tasks:[], history:[], next:1});
  const stages=['Идеи','В плане','В работе','Готово'];
  const priorities=['Высокий','Средний','Низкий'];
  function add(s, title, points, priority) {
    title=title.trim();
    if (!title || title.length>100) throw Error('Укажите название от 1 до 100 символов.');
    if (![1,2,3,5,8].includes(points) || !priorities.includes(priority)) throw Error('Проверьте оценку и приоритет.');
    s.tasks.push({id:s.next++,title,points,priority,stage:0});
  }
  function move(s,id,step) {
    const t=s.tasks.find(t=>t.id===id);
    if (!t || Math.abs(step)!==1 || !Number.isInteger(step) || !stages[t.stage+step]) throw Error('Переход недоступен.');
    if (t.stage+step===2 && s.tasks.filter(x=>x.stage===2).length>=2)
      throw Error('В работе уже две задачи. Завершите одну или верните её в план.');
    t.stage+=step;
  }
  function stats(s) {
    const sum=filter=>s.tasks.filter(filter).reduce((n,t)=>n+t.points,0);
    const plan=sum(t=>t.stage>0), done=sum(t=>t.stage===3);
    return {plan, done, percent:plan?Math.round(100*done/plan):0};
  }
  function close(s) {
    const v=stats(s);
    if (!v.plan) throw Error('Добавьте в план хотя бы одну задачу.');
    s.history.unshift({number:s.sprint, goal:s.goal,...v,finished:s.tasks.filter(t=>t.stage===3)});
    s.tasks=s.tasks.filter(t=>t.stage!==3).map(t=>({...t,stage:0}));
    s.goal=''; s.sprint++;
  }
  return {fresh,add,move,stats,close,stages,priorities};
})();
if (typeof module!=='undefined') module.exports=Takt;

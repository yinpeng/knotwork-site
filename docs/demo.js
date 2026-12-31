'use strict';
const $ = selector => document.querySelector(selector);
const app = $('#app');
const dialog = $('dialog');
const tabs = ['需求','交付','代码','历史'];
const groups = ['全部','待开始','执行中','待处理','待集成','已完成'];
const states = ['草稿','已确认','实现中','评审中','验证中','等待验收','待集成','已集成'];
const group = [1,1,2,2,2,3,4,5];
const labels = ['确认任务','启动交付','查看实现结果','查看评审结论','查看验证结果','验收通过','集成',''];
const stages = ['实现','评审','验证','人工验收','集成'];
const outcomes = ['实现完成','已批准','检查通过','已验收','已集成'];
const $list = () => $('#list');
function samples() {
  return [
    ['补充归还说明','让读者知道借书期限和归还地点。','请在两周内将书放回原处。','请在借阅之日起两周内，将书归还至原书架。',5],
    ['整理书目分类','列出书架上的三个分类。','书目分为技术、文学和生活三类。','书架设有三个分区：技术、文学、生活。',0],
    ['标注借阅地点','方便新同事找到书架。','借阅角位于二楼茶水间。','请到二楼茶水间的借阅角选书。',3],
    ['添加新书推荐','说明如何推荐新书。','欢迎在留言本中推荐新书。','想读新书？请把书名写在留言本上。',6]
  ].map(([title,goal,line,alternate,phase],i)=>({
    id:'000'+(i+1),title,goal,line,alternate,phase,notes:[],history:states.slice(0,phase+1)
  }));
}
let tasks, current, tab, stage, filter, query, home, pending, timer;
function reset() {
  tasks=samples();
  current=tasks[0]; tab=1; stage=1; filter=0; query=''; home=false;
}
function esc(str) {
  return str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}
function button(action,label,attr='') {
  return '<button data-action="'+action+'" '+attr+'>'+label+'</button>';
}
const pressed = value => 'aria-pressed="'+value+'"';
const primary = (action,label) => button(action,label,'class="primary"');
const badge = t => '<span class="tag '+(t.phase===5?'wait':t.phase<2?'gray':'')+'">'+states[t.phase]+'</span>';
function notify(text) {
  clearTimeout(timer);
  $('#status').textContent=text;
  timer=setTimeout(()=>$('#status').textContent='',2700);
}
function members(i) {
  return tasks.filter(t=>!i||group[t.phase]===i);
}
function results() {
  return members(filter).filter(t=>(t.id+t.title).includes(query.trim()));
}
function select(t) {
  current=t;
  if(!t)return;
  tab=t.phase<2?0:1;
  stage=t.phase===5?1:Math.max(0,Math.min(t.phase-2,4));
  home=false;
}
function overview() {
  return '<h1>概览</h1><p class="sub">借阅角 / 先看待处理的任务，或从草稿开始一次完整交付。</p><div class="stats">'+
    groups.slice(1).map((label,i)=>button('filter',label+'<b>'+members(i+1).length+'</b>','data-i="'+(i+1)+'"')).join('')+
    '</div><section class="card"><div class="pad row"><h2>项目任务</h2>'+button('filter','全部任务 →','data-i="0"')+'</div>'+
    tasks.map(t=>button('select','<code>'+t.id+'</code><strong>'+t.title+'</strong>'+badge(t)+' ↗','class="activity" data-id="'+t.id+'"')).join('')+'</section>';
}
function list() {
  return results().map(t=>button('select','<span class="tags"><code>'+t.id+'</code>'+badge(t)+'</span><b>'+t.title+'</b><small>'+t.goal+'</small>',
    'data-id="'+t.id+'" class="task" '+pressed(t===current))).join('')||'<div class="pad">没有匹配的任务</div>';
}
function diff(t) {
  if(t.phase<3)return '<p>实现完成后可在这里核对差异。</p>';
  const line=t.notes.length?t.alternate:t.line;
  return '<section class="card"><div class="filebar"><code>README.md</code><span class="plus">+1　−0</span></div>'+
    '<div class="lines"><div><i>1</i># 借阅角</div><div><i>2</i></div><div><i>3</i>每人一次可以借一本书。</div><div class="add"><i>4</i>+ '+line+'</div></div></section>';
}
function progress(t) {
  if(t.phase<2)return '<p>尚无交付。启动后可查看每一步的结果。</p>';
  const selected=stage+2;
  const done=t.phase>selected||t.phase===7;
  const rail=stages.map((name,i)=>{
    const status=i+2>t.phase?'未开始':i+2<t.phase||t.phase===7?outcomes[i]:states[t.phase];
    return button('stage','0'+(i+1)+'　'+name+'<small>'+status+'</small>','class="stage" data-i="'+i+'" '+pressed(i===stage)+(i+2>t.phase?' disabled':''));
  }).join('');
  const summaries=[
    '已在借阅规则后补充一句说明，改动限于 README.md。',
    '改动符合任务范围，原有借阅规则完整保留。'+(t.notes.length?'本轮采用示例改写，请核对是否符合反馈。':''),
    '示例文档检查通过。原规则仍在，新增说明仅出现一次。没有运行真实测试。',
    '本次改动已通过人工验收。集成是单独的一步。',
    '本任务在模拟主分支 main 上已完成集成。真实仓库没有变化。'
  ];
  const body=done?summaries[stage]:['实现 Agent 正在准备示例改动。','等待独立评审。','等待执行示例文档检查。','请核对需求、代码变更和验证结果，再决定是否接受。','待你确认集成到 main。'][stage];
  return '<div class="flow"><div class="card rail">'+rail+'</div><div><section class="card"><div class="body"><h3>'+stages[stage]+' · '+(done?outcomes[stage]:states[t.phase])+'</h3><p>'+body+'</p></div></section>'+
    (t.phase>=3?'<div class="row"><p><b>代码变更</b></p><small>本轮候选 · 1 个文件</small></div>'+diff(t):'')+'</div></div>';
}
function detail() {
  const t=current;
  if(!t)return '<div class="pad">试试其他关键词或查看全部任务。<p>'+button('filter','查看全部','data-i="0"')+'</p></div>';
  const hints=['先核对范围与验收标准。确认任务后，还需单独启动交付。','示例任务卡已提交。启动后，按提示逐步查看模拟结果。','模拟实现正在进行，点击查看结果，进入独立评审。','实现已完成。查看评审结论，确认是否需要修订。','评审已批准。查看独立的项目验证结果。','评审和验证已通过。对照需求检查绿色新增行，再决定是否验收。','已验收，尚未集成。核对目标分支后即可模拟集成。','已集成。可切换到另一张任务卡，或重置体验从头开始。'];
  const controls=t.phase===7?button('home','返回概览'):primary('next',labels[t.phase])+(t.phase===5&&t.notes.length<1?button('reject','反馈并打回'):'');
  const content=[
    '<section class="spec"><small>当前登记 · specs/'+t.id+'.md</small><h3>目标</h3><p>'+t.goal+'</p><h3>范围</h3><p>仅修改 README.md 中的借阅说明。</p><h3>验收标准</h3><p>补充以下含义，允许调整措辞。</p><p>“'+t.line+'”</p><p>保留每人一次可以借一本书的规则。</p></section>',
    progress(t),diff(t),
    '<h3>任务历史</h3><ol>'+t.history.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>'
  ];
  return '<div class="top"><div class="tags"><code>'+t.id+'</code>'+badge(t)+'<small>普通</small></div><h1>'+t.title+'</h1><small>借阅角　/　main　·　修订 '+t.notes.length+' / 1</small></div>'+
    '<div class="tabs">'+tabs.map((x,i)=>button('tab',x,'data-i="'+i+'" '+pressed(tab===i))).join('')+'</div>'+
    '<div class="content"><section class="hint"><strong>'+hints[t.phase]+'</strong><div class="actions">'+controls+'</div></section>'+content[tab]+'</div>';
}
function render() {
  document.querySelector('[data-action=home]').setAttribute('aria-pressed',String(home));
  document.querySelector('[data-action=tasks]').setAttribute('aria-pressed',String(!home));
  if(home){app.innerHTML=overview();return}
  app.innerHTML='<div class="card"><div class="tabs filters">'+groups.map((s,i)=>button('filter',s+' '+members(i).length,'data-i="'+i+'" '+pressed(i===filter))).join('')+'</div>'+
    '<div class="layout"><aside><div class="search"><input type="search" aria-label="搜索任务" placeholder="任务编号或标题"></div><div id="list"></div></aside><section id="detail"></section></div></div>';
  const input=app.querySelector('input');
  input.value=query;
  input.oninput=()=>{
    query=input.value;
    if(!results().includes(current))select(results()[0]||null);
    panels();
  };
  panels();
}
function panels() {
  $list().innerHTML=list();
  $('#detail').innerHTML=detail();
  const active=$list().querySelector('[aria-pressed=true]');
  if(active)$list().scrollLeft=active.offsetLeft-$list().firstElementChild.offsetLeft;
}
function confirmAction(title,text,label,action,feedback=false) {
  $('#title').textContent=title;
  $('#message').innerHTML='<p>'+text+'</p>'+(feedback?'<label>反馈（仅保存在本页）<textarea rows="3" maxlength="200" placeholder="例如：请把期限的起算日写清楚。"></textarea></label>':'');
  $('#submit').textContent=label;
  pending=action;
  dialog.showModal();
}
function advance() {
  const t=current;
  t.phase++;
  t.history.push(states[t.phase]);
  filter=0;
  tab=1;
  stage=Math.min(4,Math.max(0,t.phase-3));
  if(t.phase===7)stage=4;
  render();
  notify(t.id+' · '+states[t.phase]);
}
function next() {
  const t=current;
  if(!t||t.phase===7)return;
  const prompts={
    0:'确认本次需求范围，不会自动启动交付。',
    1:'使用示例配置，修订上限 1 次，要求人工验收。体验版按步骤展示预设结果。',
    5:'确认本次候选满足需求？验收后仍需单独确认集成。',
    6:'将本任务的示例变更合入 main 并完成任务。此操作只更新页面中的模拟状态。'
  };
  if(prompts[t.phase])confirmAction(labels[t.phase],t.id+' · '+t.title+'<br>'+prompts[t.phase],labels[t.phase],advance);
  else advance();
}
document.addEventListener('click',event=>{
  const el=event.target.closest('button[data-action]');
  if(!el)return;
  const i=Number(el.dataset.i);
  switch(el.dataset.action){
    case 'cancel':dialog.close();return;
    case 'submit':dialog.close();pending();$('#message').replaceChildren();return;
    case 'reset':confirmAction('重置体验','清除本页的模拟操作和反馈，恢复初始示例。','重置',()=>{reset();render();notify('示例已重置')});return;
    case 'home':home=true;break;
    case 'tasks':case 'filter':filter=i||0;query='';select(results()[0]||null);break;
    case 'select':
      if(home){filter=0;query=''}
      select(tasks.find(t=>t.id===el.dataset.id));break;
    case 'tab':tab=i;break;
    case 'stage':stage=i;break;
    case 'next':next();return;
    case 'reject':
      confirmAction('反馈并打回','消耗一次修订。示例会展示预设改写，不会发送反馈给 AI。请勿输入敏感信息。','打回修订',()=>{
        const note=$('textarea').value.trim()||'请调整措辞';
        current.notes.push(note);
        current.history.push('打回修订 · '+note);
        current.phase=1;advance();
      },true);return;
  }
  render();
});
reset();
render();

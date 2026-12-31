const menu = document.querySelector('#menu');
const links = document.querySelector('#links');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  links.classList.toggle('open', open);
}
menu.onclick = () => toggleMenu(!links.classList.contains('open'));
links.onclick = () => toggleMenu(false);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

const steps = [
  ['任务卡', '写下能验收的需求', '在 Markdown 中写明空标题需要提示、输入的正文必须保留。把任务卡和代码一起提交，交付时就能核对当时的需求。', '$ knotwork task create "拒绝空白标题" --slug title-check\n$ knotwork task list\n  0001  specs/0001-title-check.md'],
  ['实现', '在独立工作树中实现', '确认已提交的任务卡后，Knotwork 为任务准备独立的 Git 工作树。实现 Agent 可以改动代码，主工作树仍留在原来的分支。', '$ knotwork delivery start 0001 --confirm --detach\n$ knotwork delivery show 0001'],
  ['评审', '让独立会话检查差异', '评审 Agent 对照固定版本的任务卡检查候选提交。如果只拦截了空字符串，却放过了纯空格标题，就可以要求修订并复审。', '$ knotwork delivery show 0001\n  changes_requested  →  approved'],
  ['验证', '核对获批提交的测试结果', '在配置了自动验证的项目中，正式批准后才运行项目指定的检查。查看验证记录，确认纯空格标题和正文保留都通过了测试。', '$ knotwork delivery show 0001 --json\n  steps  →  verify  →  report'],
  ['集成', '把确认过的变更带回主干', '确认交付完成、目标分支正确且工作树干净后，手动集成。若主干已前进，按提示同步并重新核对评审与验证结果。', '$ git status --short --branch\n$ knotwork integrate 0001\n$ git log -1 --oneline']
];
const tabs = document.querySelector('#steps');
if (tabs) {
  function select(index) {
    const [, heading, detail, example] = steps[index];
    document.querySelector('#heading').textContent = heading;
    document.querySelector('#detail').textContent = detail;
    document.querySelector('#example').textContent = example;
    document.querySelector('#count').textContent = '0' + (index + 1) + ' / 05';
    Array.from(tabs.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }
  steps.forEach(([label], i) => {
    const button = document.createElement('button');
    button.innerHTML = '<span>0' + (i + 1) + '</span>' + label;
    button.onclick = () => select(i);
    tabs.append(button);
  });
  select(0);
}

document.querySelectorAll('article pre, .online pre').forEach(block => {
  const button = document.createElement('button');
  button.className = 'copy';
  button.textContent = '复制';
  button.setAttribute('aria-live', 'polite');
  const wrapper = document.createElement('div');
  wrapper.className = 'snippet';
  block.replaceWith(wrapper);
  wrapper.append(block, button);
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(block.textContent);
      button.textContent = '已复制';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(block);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = '请手动复制';
    }
    setTimeout(() => { button.textContent = '复制'; }, 2200);
  };
});

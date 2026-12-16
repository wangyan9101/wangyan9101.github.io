import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root = path.dirname(fileURLToPath(import.meta.url));
const site = path.dirname(root);
const content = JSON.parse(fs.readFileSync(path.join(root, 'content.json'), 'utf8'));
const homepage = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
const research = content.researchHtml;
const portrait = homepage.match(/<header class="profile-intro">[\s\S]*?<\/header>/)[0];
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const hash = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 12);

function paragraph(text) {
  const [label, body] = text.split('\t');
  return body ? '<p><strong>' + escape(label) + '</strong>　' + escape(body) + '</p>' : '<p>' + escape(text) + '</p>';
}

function work() {
  return '<h2 id="experience">工作经历</h2>' + content.work.map((text, index) => {
    if (index === 0 || index === 5) {
      const [name, date] = text.split('\t');
      return '<div class="job"><strong>' + name + '</strong><span>' + date + '</span></div>';
    }
    if (index === 1) return '<p class="former-name">' + text + '</p>';
    return paragraph(text);
  }).join('');
}

function project(key) {
  const item = content.projects[key];
  return '<article class="project" id="' + key + '"><h3>' + escape(item.title) +
    '</h3><p class="stack">' + item.date + '　·　' + escape(item.stack) +
    '</p>' + item.paragraphs.map(paragraph).join('') + '</article>';
}

function education() {
  return '<h2>教育经历</h2>' + content.education.map(paragraph).join('');
}

function patents() {
  return '<h2 id="patents">授权发明专利节选</h2>' + content.patents.map(paragraph).join('');
}

const titles = {
  main: '高级三维引擎与编辑器研发工程师',
  cax: 'C++ 三维工业软件开发工程师',
  web3d: 'Web3D 图形前端开发工程师',
  unity: 'Unity 数字孪生平台开发工程师',
  editor: '三维编辑器与工具链开发工程师',
};
const introductions = {
  main: content.intro,
  cax: '11 年以上软件研发经验，独立开发 C++ 场景编辑器，负责自研引擎植被接入与粒子系统移植。实现圆弧裁剪、曲面求交与 BRep 拓扑修复，开发 CAD 坐标标定工具并实现 Revit 管网导入。目前开展 C++ / Qt 工业软件原型研究。',
  web3d: '负责 TypeScript / Three.js 硬装完成面编辑器设计与实现，以顶点、边、半边和区域组织模型，支持模板批量应用与施工图转换。参与 XMath 曲线裁剪、曲面求交和拓扑修复，处理铺贴拖拽、属性继承与空间网格吸附。',
  unity: '使用 Unity / C# 开发运行时编辑框架与 POI 系统，抽取公共编辑组件，负责业务插件编辑适配。开发批量导入、Undo/Redo、设备数据绑定与资源缓存，开发 CAD 标定及 Revit 管网导入，验证万级点位加载。',
  editor: '独立开发 C++ 三维场景编辑器，开发多层导航网格质检与 A* 路径验证工具。开展数字孪生 RuntimeEditor 三维编辑框架开发，负责对象选择、批量动作与撤销处理，设计实现 XPanel 硬装编辑模块，支持模型、交互和模板复用。',
};
const pages = {
  main: [['RuntimeEditor 与数字孪生平台', ['runtime', 'poi', 'cad', 'navigation']], ['几何算法与三维设计工具', ['xpanel', 'xmath', 'ue4']], ['自研引擎与渲染工具', ['speedtree', 'particles', 'tcg']]],
  cax: [['工程数据与计算几何', ['cad', 'xmath', 'navigation', 'tcg']], ['C++ 引擎与设计工具', ['speedtree', 'particles', 'ue4']]],
  web3d: [['Web3D 几何编辑与算法', ['xpanel', 'xmath', 'ue4']], ['编辑框架与设计数据应用', ['runtime', 'cad', 'poi']]],
  unity: [['运行时编辑与点位管理', ['runtime', 'poi', 'cad']], ['工程数据与三维设计工具', ['xpanel', 'xmath', 'ue4']]],
  editor: [['编辑框架与内容生产工具', ['runtime', 'xpanel', 'ue4']], ['C++ 工具链与引擎集成', ['navigation', 'tcg', 'speedtree']]],
};

function header(title, prefix) {
  return '<header class="print-profile"><div><h1>王彦</h1><p class="position">' + title +
    '</p><p class="meta">11 年以上软件研发经验</p><p class="meta">手机号 <a href="tel:18625003503">18625003503</a>　邮箱 <a href="mailto:wangyan9101@163.com">wangyan9101@163.com</a></p>' +
    '<p class="meta">微信 wangyan9101　<a href="https://wangyan9101.github.io/">wangyan9101.github.io</a></p>' +
    '<p class="meta"><a href="https://github.com/wangyan9101">github.com/wangyan9101</a></p></div><img class="print-portrait" src="' + prefix + 'assets/SB.jpg" alt="王彦证件照"></header>';
}

for (const [key, title] of Object.entries(titles)) {
  const main = key === 'main';
  const prefix = main ? '../' : '../../';
  const pdf = main ? 'wangyan-resume.pdf' : key + '.pdf';
  const sections = [
    header(title, prefix) + '<p class="intro">' + introductions[key] + '</p>' + work() + research,
    ...pages[key].map(([heading, projects]) => '<p class="page-label">王彦　/　' + title + '</p><h2>' + heading + '</h2>' + projects.map(project).join('')),
  ];
  sections[0] += education();
  sections[sections.length - 1] += patents();
  const html = '<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>王彦 | ' +
    title + '</title><meta name="description" content="' + escape(introductions[key]) +
    '"><link rel="stylesheet" href="' + (main ? './' : '../') + 'print.css"><link rel="stylesheet" href="' +
    (main ? './' : '../') + 'current.css?v=' + hash(path.join(root, 'current.css')) +
    '"></head><body><div class="toolbar"><a href="' + prefix + 'index.html?jdtype=1#versions">技术主页与版本类型</a><a href="' +
    pdf + '" download="王彦-' + title + '.pdf">下载简历 PDF</a><button type="button" onclick="window.print()">打印</button></div>' +
    sections.map((section, index) => '<section class="sheet">' + section +
      '<footer class="footer"><span>王彦　/　' + title + '</span><span>' + (index + 1) + ' / ' + sections.length + '</span></footer></section>').join('\n') + '</body></html>\n';
  fs.writeFileSync(path.join(root, main ? 'print.html' : 'variants/' + key + '.html'), html);
}

const projects = ['runtime', 'poi', 'cad', 'xpanel', 'xmath', 'ue4', 'speedtree', 'particles', 'tcg', 'navigation'];
const skills = '<h2 id="skills">技术能力</h2><dl class="skills">' +
  [
    ['引擎与渲染', 'C++、DirectX 9、HLSL、GLSL ES；渲染命令、资源引用、视锥裁剪、LOD 与粒子批量绘制。'],
    ['几何与建模', 'TypeScript、Three.js；完成面模型、圆弧裁剪、平面与圆柱求交、BRep 拓扑修复、参数化铺贴。'],
    ['编辑器与平台', 'Unity、C#、UGUI、UE4、Slate；插件编辑组件、拾取层、Undo/Redo、POI 数据绑定及资源缓存。'],
    ['工程数据与研究', 'CAD 双精度标定、Revit 管网导入与镜像识别；C++ / Qt / OCCT / VTK / Eigen 原型研究。'],
  ].map(([label, body]) => '<dt>' + label + '</dt><dd>' + body + '</dd>').join('') + '</dl>';
const profile = portrait.replace('三维图形与编辑器研发工程师', titles.main);
const mainBody = profile + '<h2 id="about">个人概况</h2><p>' + content.intro + '</p>' + skills + work() + research +
  '<h2 id="projects">代表项目</h2>' + projects.map(project).join('') + education() + patents();
const start = homepage.indexOf('<header class="profile-intro">');
const end = homepage.indexOf('<section class="contact">');
let updated = homepage.slice(0, start) + mainBody + homepage.slice(end);
updated = updated.replaceAll('王彦 | 三维图形与编辑器研发工程师', '王彦 | ' + titles.main);
updated = updated.replace(/(<meta name="description" content=")[^"]+"/, '$1' + escape(content.intro) + '"');
fs.writeFileSync(path.join(site, 'index.html'), updated);
console.log('Updated homepage, printable resume and four variants.');

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const root = path.dirname(fileURLToPath(import.meta.url));
const site = path.dirname(root);
if (fs.existsSync(path.join(site, 'Requirements/工作数据'))) {
  execFileSync(process.env.RESUME_PYTHON || 'python', ['-X', 'utf8', path.join(root, 'sync-content.py')], { stdio: 'inherit' });
}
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

const variantPoints = {
  runtime: [0, 1, 2], poi: [0, 1, 2], xpanel: [1, 2, 3], xmath: [0, 2],
  cad: [0, 2, 3], ue4: [0], speedtree: [1, 3, 4], particles: [0, 2, 3],
  tcg: [0], navigation: [0, 1],
};

function project(key, compact = false, withDetailsLink = false) {
  const item = content.projects[key];
  const points = compact ? variantPoints[key].map(index => item.paragraphs[index]) : item.paragraphs;
  const details = content.projectDetails[key];
  const summary = withDetailsLink && details ? paragraph(details.summary[0]) : '';
  const link = withDetailsLink && details ? '<p><a class="text-link" href="projects/#' + details.id + '">完整项目详情 ↗</a></p>' : '';
  return '<article class="project" id="' + key + '"><h3>' + escape(item.title) +
    '</h3><p class="stack">' + item.date + '　·　' + escape(item.stack) +
    '</p>' + summary + points.map(paragraph).join('') + link + '</article>';
}

function education() {
  return '<h2>教育经历</h2>' + content.education.map(paragraph).join('');
}

function patents() {
  return '<h2 id="patents">授权发明专利节选</h2>' + content.patents.map(paragraph).join('');
}

const titles = {
  main: '三维引擎与编辑器研发工程师',
  cax: 'C++ 三维工业软件开发工程师',
  web3d: 'Web3D 图形前端开发工程师',
  unity: 'Unity 数字孪生平台开发工程师',
  editor: '三维编辑器与工具链开发工程师',
};
const mainPages = [
  ['RuntimeEditor 与数字孪生平台', ['runtime', 'poi', 'cad']],
  ['几何算法与三维设计工具', ['xpanel', 'xmath', 'ue4', 'navigation']],
  ['自研引擎与渲染工具', ['speedtree', 'particles', 'tcg']],
];
const variantOrders = {
  cax: ['cad', 'xmath', 'speedtree', 'particles', 'navigation', 'tcg', 'xpanel', 'ue4', 'runtime', 'poi'],
  web3d: ['xpanel', 'xmath', 'ue4', 'runtime', 'cad', 'poi', 'speedtree', 'particles', 'navigation', 'tcg'],
  unity: ['runtime', 'poi', 'cad', 'ue4', 'navigation', 'xpanel', 'xmath', 'speedtree', 'particles', 'tcg'],
  editor: ['runtime', 'xpanel', 'navigation', 'tcg', 'cad', 'ue4', 'xmath', 'poi', 'speedtree', 'particles'],
};
const projectKeys = Object.keys(content.projects).sort().join(',');

function header(title, prefix) {
  return '<header class="print-profile"><div><h1>王彦</h1><p class="position">' + title +
    '</p><p class="meta">11 年以上软件研发经验</p><p class="meta">手机号 <a href="tel:18625003503">18625003503</a>　邮箱 <a href="mailto:wangyan9101@163.com">wangyan9101@163.com</a></p>' +
    '<p class="meta">微信 wangyan9101　<a href="https://wangyan9101.github.io/">wangyan9101.github.io</a></p>' +
    '<p class="meta"><a href="https://github.com/wangyan9101">github.com/wangyan9101</a></p></div><img class="print-portrait" src="' + prefix + 'assets/SB.jpg" alt="王彦证件照"></header>';
}

for (const [key, label] of Object.entries(titles)) {
  const main = key === 'main';
  const title = titles.main;
  const prefix = main ? '../' : '../../';
  const pdf = main ? 'wangyan-resume.pdf' : key + '.pdf';
  const order = variantOrders[key];
  if (!main && [...order].sort().join(',') !== projectKeys) {
    throw new Error('方向版须保留全部项目：' + key);
  }
  const pages = main ? mainPages : [['代表项目', order.slice(0, 5)], ['代表项目（续）', order.slice(5)]];
  const sections = [
    header(title, prefix) + '<p class="intro">' + escape(content.intro) + '</p>' + work() + education() + research,
    ...pages.map(([heading, keys]) => '<p class="page-label">王彦　/　' + title + '</p><h2>' + heading + '</h2>' + keys.map(name => project(name, !main)).join('')),
  ];
  sections[sections.length - 1] += patents();
  const html = '<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>王彦 | ' +
    title + '</title><meta name="description" content="' + escape(content.intro) +
    '"><link rel="stylesheet" href="' + (main ? './' : '../') + 'print.css"><link rel="stylesheet" href="' +
    (main ? './' : '../') + 'current.css?v=' + hash(path.join(root, 'current.css')) +
    '"></head><body' + (main ? '' : ' class="variant"') + '><div class="toolbar"><a href="' + prefix + 'index.html?jdtype=1#versions">技术主页与版本类型</a><a href="' +
    pdf + '" download="王彦-' + label + '.pdf">下载简历 PDF</a><button type="button" onclick="window.print()">打印</button></div>' +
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
const mainBody = profile + '<h2 id="about">个人概况</h2><p>' + escape(content.intro) + '</p>' + skills + work() + education() + research +
  '<h2 id="projects">代表项目</h2>' + projects.map(key => project(key, false, true)).join('') + patents();
const start = homepage.indexOf('<header class="profile-intro">');
const end = homepage.indexOf('<section class="contact">');
let updated = homepage.slice(0, start) + mainBody + homepage.slice(end);
updated = updated.replaceAll('王彦 | 三维图形与编辑器研发工程师', '王彦 | ' + titles.main);
updated = updated.replace(/(<meta name="description" content=")[^"]+"/, '$1' + escape(content.intro) + '"');
fs.writeFileSync(path.join(site, 'index.html'), updated);
console.log('Updated homepage, printable resume and four variants.');

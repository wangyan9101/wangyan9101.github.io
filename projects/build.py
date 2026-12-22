"""Build the public project index from the shared resume snapshot."""
from hashlib import sha256
from html import escape
import json
from pathlib import Path
import runpy

root = Path(__file__).resolve().parent
resume = root.parent / 'resume'
runpy.run_path(str(resume / 'sync-content.py'), run_name='__main__')
content = json.loads((resume / 'content.json').read_text(encoding='utf-8'))
details = content['projectDetails']
projects = sorted(details.values(), key=lambda item: item['date'], reverse=True)
ids = [item['id'] for item in projects]


def phase(item):
    return escape(item['date']) + ' · ' + escape(item['stack'])


def markdown_summary(item):
    lines = item['summary'] + ['', '主要工作'] + ['- ' + line for line in item['work']]
    lines += ['', '技术亮点'] + ['- ' + line for line in item['highlights']]
    if item.get('note'):
        lines += ['', item['note']]
    return '\n'.join(lines)


materials = ['# 项目公开材料']
for i, item in enumerate(details.values(), start=1):
    materials.append(f"#### 项目{i}：{item['title']}\n\n**项目时间：** {item['date']}\n\n"
                     f"**技术栈：** {item['stack']}\n\n{markdown_summary(item)}")
(root / 'materials.md').write_text('\n\n'.join(materials) + '\n', encoding='utf-8')

categories={'unity-editor':['Editor'],'poi':['Digital Twin','Editor'],'cad-bim':['Geometry','Digital Twin','Editor'],'web-design':['Geometry','Editor'],'ue4':['Geometry'],'speedtree':['Graphics'],'particles':['Graphics'],'tcg':['Editor'],'navigation':['Editor']}
filters='<div class="project-filters" role="group" aria-label="项目分类筛选">'+''.join('<button type="button" data-filter="'+value+'" aria-pressed="'+('true' if value=='all' else 'false')+'">'+label+'</button>' for value,label in [('all','全部项目'),('Graphics','Graphics'),('Editor','Editor'),('Geometry','Geometry'),('Digital Twin','Digital Twin')])+'</div><p class="filter-status" role="status" aria-live="polite">显示全部 '+str(len(projects))+' 个项目</p>'
toc=''.join('<a class="project-nav-item'+(' is-active' if i==0 else '')+'" data-categories="'+'|'.join(categories[ident])+'" href="#'+ident+'"'+(' aria-current="location"' if i==0 else '')+'><span class="nav-title">'+escape(item['title'])+'</span><span class="nav-meta" aria-hidden="'+('false' if i==0 else 'true')+'"><span>'+phase(item)+'</span></span></a>' for i,(ident,item) in enumerate(zip(ids,projects)))

def render_project(item):
    intro = ''.join(f'<p>{escape(line)}</p>' for line in item['summary'])
    work = ''.join(f'<li>{escape(line)}</li>' for line in item['work'])
    highlights = ''.join(f'<li>{escape(line)}</li>' for line in item['highlights'])
    note = f'<p>{escape(item["note"])}</p>' if item.get('note') else ''
    return intro + '<h3>主要工作</h3><ul>' + work + '</ul><h3>技术亮点</h3><ul>' + highlights + '</ul>' + note

def project_card(ident, item):
 tags = ''.join(f'<span>{escape(label)}</span>' for label in categories[ident])
 return f'''<article class="project-detail" data-categories="{'|'.join(categories[ident])}" id="{ident}">
 <div class="summary-card">
 <div class="summary-front"><div class="category-tags">{tags}</div><h2>{escape(item["title"])}</h2><p class="project-phase">{phase(item)}</p></div>
 </div><div class="project-body">{render_project(item)}</div></article>'''

cards = ''.join(project_card(ident, item) for ident, item in zip(ids, projects))
coverage = '<section class="coverage"><h3>技术方向覆盖</h3>'
for name in ('Editor', 'Geometry', 'Graphics', 'Digital Twin'):
 count = sum(name in group for group in categories.values())
 coverage += f'<div class="skill-row"><span>{name}</span><small>{count} / {len(projects)} 个项目</small><div class="skill-track"><i style="width:{count / len(projects):.2%}"></i></div></div>'
coverage += '</section>'
hero = '''<section class="project-hero"><div class="hero-copy"><p class="hero-dates">2015.09 — 2026.11</p><h1>研发项目档案</h1><p>三维图形与编辑器研发</p></div><canvas class="knot" aria-hidden="true"></canvas></section>'''
page='''<!doctype html><html lang="zh-CN" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>王彦 | 三维图形与编辑器研发工程师 | 项目详情</title><meta name="description" content="王彦，三维图形与编辑器研发工程师。九个研发项目详情：Unity 编辑器、POI、CAD/Revit、Web3D 云设计、UE4 样板间、SpeedTree、导航编辑器、TCG 编辑器和粒子系统。"><link rel="icon" href="./mark.svg" type="image/svg+xml"><link rel="stylesheet" href="../styles.css"><link rel="stylesheet" href="./styles.css"><script type="module" src="./scene.js"></script><script src="../main.js" defer></script><script src="./main.js" defer></script><link rel="stylesheet" href="../back-to-top.css"><script defer src="../back-to-top.js"></script></head><body><canvas class="ambient" aria-hidden="true"></canvas><a class="skip" href="#main">跳至正文</a><div class="site-header"><a class="brand" href="../">王彦</a><details class="page-switcher"><summary>项目详情页<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg></summary><div class="page-switcher-menu"><a href="../">技术主页</a><a href="./" aria-current="page">项目详情页</a><a href="../demo/">演示</a></div></details><button class="theme-toggle" type="button" aria-label="切换至深色主题" aria-pressed="false" title="切换至深色主题"><svg class="moon-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20.5 13.2A8.7 8.7 0 0 1 10.8 3.5a8.7 8.7 0 1 0 9.7 9.7Z"/></svg><svg class="sun-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg></button></div><main id="main" class="projects-page">'''+hero+'''<div class="projects-layout"><aside class="project-sidebar" id="project-index"><button class="project-menu-toggle" type="button" aria-expanded="true" aria-controls="project-time-nav">项目导航<span aria-hidden="true">⌄</span></button>'''+filters+'''<p class="sidebar-label">项目经历 · 由近至远</p><nav class="project-index" id="project-time-nav" aria-label="项目时间导航">'''+toc+'''</nav>'''+coverage+'''</aside><div class="project-content">'''+cards+'''</div></div></main><footer class="site-footer"><span>王彦 · 完整项目详情</span><a class="button" href="../#projects">返回技术主页</a></footer></body></html>'''
for asset, target in [('projects/scene.js','./scene.js'),('back-to-top.css','../back-to-top.css'),('back-to-top.js','../back-to-top.js'),('styles.css','../styles.css'),('main.js','../main.js'),('projects/styles.css','./styles.css'),('projects/main.js','./main.js')]:
 version=sha256((root.parent/asset).read_bytes()).hexdigest()[:12]
 page=page.replace('"'+target+'"','"'+target+'?v='+version+'"')
(root/'index.html').write_text(page,encoding='utf-8')
print(f'Built {len(projects)} public project pages from the shared resume snapshot.')

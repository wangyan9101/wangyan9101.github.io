"""Compile public resume data from the local work data, when available."""

from html import escape
import json
from pathlib import Path
import re


ROOT = Path(__file__).resolve().parent
WORK_DATA = ROOT.parent / 'Requirements' / '工作数据'
SNAPSHOT = ROOT / 'content.json'
PROJECT_KEYS = {
    'runtimeeditor': ('runtime', 'unity-editor'),
    'poi': ('poi', 'poi'),
    'cad-revit': ('cad', 'cad-bim'),
    'qubim': ('xpanel', 'web-design'),
    'quvrdesign': ('ue4', 'ue4'),
    'speedtree': ('speedtree', 'speedtree'),
    'particlesystem': ('particles', 'particles'),
    'tcgeditor': ('tcg', 'tcg'),
    'navigation': ('navigation', 'navigation'),
}


def public_text(line):
    """Keep prose, without any attachment or source-code link targets."""
    line = re.sub(r'!?\[([^\]]*)\]\((?:<[^>]*>|[^)]*)\)', r'\1', line)
    line = line.replace('**', '').replace('`', '')
    line = re.sub(r'\bMFC(?:[、/]\s*|\s*)', '', line)
    line = line.replace('【框架设计】', '').replace('【核心算法】', '')
    line = line.replace('【引擎机制】', '').replace('【性能优化】', '')
    line = line.strip()
    if re.search(r'(?:[A-Za-z]:[/\\]|(?:^|\s)\.\.[/\\]|https?://|<[^>]+>)', line):
        raise ValueError(f'公开段落仍含路径、网址或标签：{line[:60]}')
    return line


def section(body, title):
    match = re.search(r'^## \*\*' + re.escape(title) + r'\*\*[^\S\n]*\n(.*?)(?=^## |\Z)', body, re.M | re.S)
    if not match:
        raise ValueError(f'项目缺少「{title}」')
    return match[1].splitlines()


def project_details(markdown, approved):
    dates = dict(re.findall(r'^\| \[[^\]]+\]\(#([\w-]+)\) \| (\d{4}\.\d{2}\s*[–—-]\s*\d{4}\.\d{2}) \|', markdown, re.M))
    blocks = dict((anchor, (title, body)) for anchor, title, body in re.findall(
        r'^<a id="([\w-]+)"></a>\s*\n# \*\*(.*?)\*\*\n(.*?)(?=^<a id=|\Z)', markdown, re.M | re.S))
    details = {}
    for anchor, (key, published_id) in PROJECT_KEYS.items():
        title, body = blocks[anchor]
        item = approved[key]
        date = item.get('date') or re.sub(r'\s*[–—-]\s*', ' – ', dates[anchor])
        item['date'] = date
        intro = section(body, '核心职责概要')
        summary = [public_text(line) for line in intro if line.strip() and not line.startswith('**技术栈**')]
        stack = next(public_text(line).removeprefix('技术栈').strip() for line in intro if line.startswith('**技术栈**'))
        work = [public_text(line[2:]) for line in section(body, '主要工作概要条目') if line.startswith('- ')]
        highlights = [public_text(line[2:]) for line in section(body, '工作亮点概要') if line.startswith('- ')]
        if not summary or not work or not highlights:
            raise ValueError(f'项目摘要或要点为空：{title}')
        detail = {'id': published_id, 'title': public_text(title), 'date': date, 'stack': stack,
                  'summary': summary, 'work': work, 'highlights': highlights}
        if key == 'navigation':
            detail['note'] = '导航库的搜索代价、替代落点与路径简化来自历史存档。个人职责为编辑器开发、数据制作和寻路接入。'
        details[key] = detail
    return details


def research_html(markdown):
    match = re.search(r'^### ([^\n]+)\n(.*?)(?=^>|^### |\Z)', markdown, re.M | re.S)
    if not match:
        raise ValueError('近期研究资料缺少通用版本')
    title, body = match.groups()
    lines = [s.strip() for s in body.splitlines() if s.strip()]
    date = public_text(lines[0])
    paragraphs = [line for line in lines[1:] if not line.startswith('- ')]
    bullets = [line[2:] for line in lines[1:] if line.startswith('- ')]

    def inline(line):
        pieces = line.split('**')
        return '　'.join(f'<strong>{escape(public_text(piece))}</strong>' if i % 2 else escape(public_text(piece))
                        for i, piece in enumerate(pieces) if piece.strip())

    return ('<section aria-labelledby="recent-research"><h2 id="recent-research">近期研究状态</h2>'
            f'<div class="job"><strong>{escape(public_text(title))}</strong><span>{escape(date)}</span></div>'
            + ''.join(f'<p>{inline(line)}</p>' for line in paragraphs[:-1])
            + '<ul>' + ''.join(f'<li>{inline(line)}</li>' for line in bullets) + '</ul>'
            + ''.join(f'<p>{inline(line)}</p>' for line in paragraphs[-1:]) + '</section>')


def refresh_content():
    if not WORK_DATA.is_dir():
        return False

    def read(filename):
        return (WORK_DATA / filename).read_text(encoding='utf-8-sig')

    data = json.loads(read('公开简历口径.json'))
    data['projectDetails'] = project_details(read('项目介绍汇总.md'), data['projects'])
    data['researchHtml'] = research_html(read('近期研究状态.md'))
    patent_source = read('专利.md')
    patents = {}
    for block in re.split(r'^## ', patent_source, flags=re.M)[1:]:
        number = re.search(r'CN\d+B\b', block).group()
        patents[number] = block.splitlines()[0].strip()
    data['patents'] = [f'{patents[number]}\t{number}' for number in data['patents']]
    rendered = json.dumps(data, ensure_ascii=False, indent=2) + '\n'
    if not SNAPSHOT.is_file() or SNAPSHOT.read_text(encoding='utf-8') != rendered:
        SNAPSHOT.write_text(rendered, encoding='utf-8')
    return True


if __name__ == '__main__':
    refreshed = refresh_content()
    print('已同步 resume/content.json' if refreshed else '未安装本地工作数据，使用已生成的 resume/content.json')

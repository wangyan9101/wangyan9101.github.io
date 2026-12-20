# 正式简历与方向版本

- 本地 `Requirements/工作数据/` 存放完整项目分析、近期研究、专利及 `公开简历口径.json`。修改已确认的个人简介、履历或简历项目段落时，更新公开口径文件。项目日期默认取项目汇总，CAD/Revit 采用已确认的 2026.01–2026.10。
- `sync-content.py` 读取这些本地资料并更新公开快照 `content.json`。项目详情只提取项目职责概要、主要工作与亮点概要，忽略源码链接和内部附录。最近研究采用通用版本。无本地资料时直接读公开快照。
- `build.mjs` 同步生成技术主页、正式打印页和四个方向 HTML。
- `print.html` 与 `wangyan-resume.pdf` 为正式简历，目标 3～4 页，目前四页。
- `variants/` 为 C++、Web3D、Unity、编辑器工具链四个方向。各版本共用正文和项目集合，仅调整项目顺序。目标 2～3 页，目前均三页。
- `current.css` 为本轮简历共用样式。

更新正文后运行 `node resume/build.mjs`、`python -X utf8 projects/build.py` 和 `node resume/export.mjs`。两个 HTML 生成入口会先尝试从工作数据刷新快照。PDF 导出需要 Chrome 和 Playwright，导出脚本检查页尾空间并更新 PDF 缓存版本。

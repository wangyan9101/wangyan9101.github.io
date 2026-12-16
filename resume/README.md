# 正式简历与方向版本

- `content.json` 保存从 engine-framework.pdf 配套 Word 正文核对的公开简历内容，以及近期研究状态。
- `build.mjs` 同步生成技术主页、正式打印页和四个方向 HTML。
- `print.html` 与 `wangyan-resume.pdf` 为四页正式简历，完整保留原稿项目内容并增加近期研究状态。
- `variants/` 为 C++、Web3D、Unity、编辑器工具链四个方向，每份三页。
- `current.css` 为本轮简历共用样式。

更新正文后运行 `node resume/build.mjs`，再运行 `node resume/export.mjs`。PDF 导出需要 Chrome 和 Playwright，使用已有运行环境提供的模块，不需要提交依赖目录。导出脚本检查页尾空间并更新 PDF 缓存版本。

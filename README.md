# 王彦 · 技术主页

纯静态 GitHub Pages 网站，无后端。网页可直接预览，重新导出 PDF 时使用 Chrome 和 Playwright。

- `/`：正式技术主页与代表项目摘要。
- `/projects/`：全部 9 个项目的完整介绍，包含研发背景、技术栈、主要工作、价值与状态说明。不是第二份简历。
- `/demo/`：数字孪生演示视频。
- `/resume/print.html`：正式简历打印入口，打开当前四页 A4 PDF。
- `/resume/wangyan-resume.pdf`：正式四页 PDF。
- `/legacy/`：保留旧版视觉风格的技术主页。

原 `/resume-v2/` 已拆分并迁移到 `/projects/` 与 `/resume/`，站内入口已更新。

## 项目内容维护

工作数据维护在本地 `Requirements/工作数据/`。确认是否同步后，检查本地事实，再依次生成：

```powershell
node resume/build.mjs
python -X utf8 projects/build.py
node resume/export.mjs
```

有本地资料时，两个生成入口会从工作数据更新 `resume/content.json`。公开项目页及摘要 `projects/materials.md` 使用同一份快照。只克隆公开仓库时，可以使用随版本保存的快照构建。

主要简历、主页及四个方向的正文由 `resume/content.json` 和 `resume/build.mjs` 同步维护，详见 `resume/README.md`。

## 预览与发布

在仓库根目录启动本地预览。

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

需要在演示页拖动本地 MP4 的进度条时，可使用支持分段读取的预览脚本。

```powershell
python tools/preview.py
```

启动后访问 `http://127.0.0.1:4173/`、`/projects/` 或 `/demo/`。如果 4173 端口已被占用，将启动命令中的 `4173` 改为 `4174`，或运行 `python tools/preview.py 4174`。

审核后自行提交和推送；目录迁移需要暂存删除的旧路径：

```powershell
git add -A -- .
git diff --cached --stat
git commit -m "Separate project details from printable resume"
git push origin main
```

沿用 main 分支根目录的 GitHub Pages 发布设置。未经明确要求，代理不会执行提交或推送。

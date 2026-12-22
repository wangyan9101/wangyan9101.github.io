# 简历网站维护

- 默认使用现有 `Requirements/工作数据`，直接开始任务。仅在用户明确要求从外部同步工作数据时，运行 `pwsh -NoProfile -File .\Requirements\Sync-WorkData.ps1`。同步失败时说明原因，请用户决定是否用现有资料继续。
- [维护总流程](Requirements/AGENTS.md) 按任务查阅。改简历正文、运行生成脚本或导出 PDF 时读「简历生成与导出」及对应输出要求。单页面、样式或演示改动按相关页面要求验收。实际更新网站后在 `Requirements/网站更新历史/更新日志.md` 追加摘要。
- `Requirements/` 是本地维护目录。只有经审核的公开内容和相关代码可提交。收到明确要求后才执行提交、推送或部署。

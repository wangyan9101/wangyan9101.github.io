# JD 定制简历

此目录由密码解锁后展示定制简历，HTML 和 PDF 一起使用 PBKDF2-SHA256（600000 次）及 AES-256-GCM 加密至 vault.json。访问密码通过加密脚本标准输入传入。

本地 sources/ 存放独立 HTML 和 catalog.json，exports/ 存放对应 PDF。两目录由 Git 忽略，维护时需另行保存本地副本。catalog.json 为数组，每项包含 id、title 和 target，HTML 与 PDF 文件名使用 id。

修改独立 HTML 后，先通过浏览器打印为对应 PDF 并检查页数与排版，再运行 node resume/custom/encrypt.mjs，通过标准输入提供访问密码，更新 vault.json。上线只提交加密文件和栏目代码。

静态加密允许离线尝试密码，密码强度决定抵抗猜测的能力。每次打开页面需重新解锁。

# Mobile HTML Export

将公开网页按手机触屏布局保存成单文件 HTML 的 Codex Skill。默认视口为 400 × 1238 像素，自动滚动加载内容，并在离线浏览器中检查图片和页脚。

## 安装

将仓库克隆到个人 Skills 目录。在 PowerShell 中运行

```powershell
git clone https://github.com/pumi-hub/stunning-sniffle.git "$HOME/.codex/skills/mobile-html-export"
Set-Location "$HOME/.codex/skills/mobile-html-export"
npm install --no-save playwright
```

使用 Node.js 22 或更新版本，默认调用 Microsoft Edge。使用 Chromium 时，先运行 `npx playwright install chromium`，再设置 `$env:BROWSER_CHANNEL="chromium"`。

## 使用

在 Codex 中输入「用 $mobile-html-export 把 https://example.com 的手机端整页保存到桌面」。

也可以在 Skill 目录运行

```sh
node scripts/export.cjs https://example.com mobile.html 400 1238
```

输出文件重名时会停止，避免覆盖已有内容。

## 限制

仅用于有权保存的可信网页。静态快照移除脚本和嵌入页面，视频仅保留可用封面。登录、动态交互、无限滚动及部分外部资源可能无法保留。分享前请检查导出内容。

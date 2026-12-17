# Mobile HTML Export

将网页保存为手机宽度的动态 HTML 快照。默认模拟 400 × 1238 触屏视口，滚动加载整页，再用离线浏览器检查输出。

## 安装

使用 Node.js 22+ 和 Microsoft Edge。在 PowerShell 运行

```powershell
git clone https://github.com/pumi-hub/mobile-html-export.git "$HOME/.codex/skills/mobile-html-export"
Set-Location "$HOME/.codex/skills/mobile-html-export"
npm install --no-save playwright
```

也可以运行 `npx playwright install chromium` 并设置 `$env:BROWSER_CHANNEL="chromium"`。

## 使用

在 Codex 中输入「用 $mobile-html-export 导出 https://example.com 的移动端整页，保留视频与交互」。也可在 Skill 目录运行

```sh
node scripts/export.cjs https://example.com mobile.html 400 1238 --live
```

- 默认将可读取的直连音视频、图片、样式和字体嵌入 HTML。音视频按不同地址累计默认 80 MiB，可用 PowerShell 设置 `$env:MEDIA_MB="160"`。大文件会增加内存和磁盘占用。超限或获取失败的媒体保留在线地址和可用封面。
- 保留 CSS 动画，尝试重放 Web Animations，恢复原生视频控件、ARIA 标签页和展开按钮、常见轮播的按钮与触摸滑动。自动播放受浏览器策略限制。
- 可选的 `--live` 增加「在线原页」和「返回快照」切换。仅点击后才嵌入原站，需联网，部分站点禁止嵌入或依赖登录、存储权限。快照不运行原站脚本。
- 输出已存在时停止。检查报告中 embedded 为已内嵌音视频元素数，playable 为离线检查时已加载元数据的数量，不能证明每段都能完整播放。

仅处理可信且有权保存的页面。加密媒体、直播、跨域播放器、复杂应用状态和后端服务无法保证复现。动态画布仅尝试保留当前帧。文件可能含外链及临时媒体地址，分享前请检查。

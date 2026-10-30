# 农历日历生成器

Vue 3 + JavaScript + Vite 的浏览器端日历工具，支持竖版、横版和桌面壁纸布局，以及照片、字体、配色和 PNG 导出。

## 开发与验证

使用 Node.js 22、pnpm 8.15.4：

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
```

- `pnpm lint`：ESLint 与 Vue 模板检查。
- `pnpm test`：运行单元和组件测试。
- `pnpm test:watch`：交互式测试。
- `pnpm build` / `pnpm preview`：生产构建与本地预览。
- `pnpm check`：依次执行 lint、测试和构建；CI 使用相同入口。

## 节假日数据

静态文件位于 `public/{年份}.json`，目前提供 2025、2026 年数据。新增年份时添加真实、核实过的数据：

```json
{
  "year": 2026,
  "days": [
    { "name": "元旦", "date": "2026-01-01", "isOffDay": true }
  ]
}
```

`isOffDay: true` 标识休假，`false` 标识调休上班；日期不能重复，必须是该年的有效日期。`papers` 等来源信息可保留。应用会校验响应状态、年份和条目结构，成功结果在当前会话缓存，相同年份的同时请求会合并。

缺少年份（404）时清除假期和调休标记，并在预览外提示；公历、农历和节气不受影响。网络或文件格式错误会显示重试按钮，不会借用其他年份的数据。请求遵循 Vite 的 `base`，支持部署在子目录。

## 预览与导出

小于 768px 的屏幕使用覆盖式配置抽屉，支持遮罩关闭、Esc、焦点约束和返回。较大屏幕使用侧栏。预览按实际空间等比缩放，PNG 仍按日历原始尺寸导出。

导出会等待图片、背景、字体及 Vue 更新就绪，并防止重复任务。照片操作按钮与状态提示不会出现在 PNG 中。文件名及倍率：竖版 `calendar-YYYY-M.png`（3 倍）、横版 `calendar-h-YYYY-M.png`（3 倍）、桌面版 `calendar-desktop-YYYY-M.png`（2 倍）。生成期间锁定配置和预览交互，失败后显示原因并恢复操作。

日期计算、年份数据、照片交互、背景生成、导出及预览测量分别位于 `src/utils/` 和 `src/composables/`，三种布局独立保留模板和补格规则。

## 字体资源

默认字体使用现有 `public/ChalkboardSE.ttc` 中的 Regular、Bold 字形，生成的 WOFF2 位于 `src/assets/fonts/`，由 CSS 显式加载并提供系统无衬线回退。导出等待实际字体加载完成。

需要重新转换时，在临时 Python 环境安装工具后执行：

```sh
python3 -m venv /tmp/lunar-font-tools
/tmp/lunar-font-tools/bin/pip install fonttools brotli
/tmp/lunar-font-tools/bin/python scripts/convert-fonts.py
```

这些 Python 工具只负责资源转换，开发服务器和生产应用都不依赖它们。

## 浏览器验收

在 375、416、768px 和桌面视口检查三种布局：预览完整、无横向滚动；配置打开后小屏显示抽屉、大屏预览让出侧栏空间。检查 Esc、遮罩、Tab 焦点循环、关闭后焦点恢复，以及切换年份时的提示和标记。上传有效及无效图片，拖动、缩放后实际导出三种 PNG，核对字体、日期、照片和图片尺寸。

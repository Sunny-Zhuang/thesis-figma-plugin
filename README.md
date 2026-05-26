# Figma → DSL Helper

把 Figma 稿件结构转成 DSL 的小助手插件。MVP 版本支持：

- 手动按 `Page → Module / Component → View / Text / Image / ...` 的层级搭 DSL
- 选中 Figma 中的 frame/instance/text/image，把 padding / gap / testid / 颜色 / 字号等抽出，一键导入到当前选中的 DSL 节点下
- 节点属性可在右下检查器里编辑，支持自由增删任意 key
- 导出为 JSON（复制 / 下载）

DSL 形态对齐 `sample.json`：每个节点有 `type`、可选 `name` / `layout` / `children`，其它属性自由展开（testid / text / color / font-size / placeholder / content / ...）。

## 目录结构

```
manifest.json                 Figma 插件清单
vite.config.ts                双入口构建（main + ui）
sample.json                   DSL 目标格式样例
src/
  shared/                     两端共用
    dsl.ts                    DSL 类型 + 导出 helper
    messages.ts               UI ↔ main 消息协议
  main/                       Figma 沙箱端
    index.ts                  入口（注册 UI、selectionchange、消息处理）
    selection.ts              广播选中状态
    extractors/               按 Figma 节点类型分文件做属性提取
      common.ts               layout / testid 共用读取
      container.ts            Frame / Group / Component / Instance
      text.ts                 Text
      image.ts                Image-like
      index.ts                统一 dispatch
  ui/                         iframe 内 React UI
    index.html / index.tsx
    App.tsx
    components/               TreeNodeView / AddChildPanel / NodeInspector / ExportBar
    hooks/useFigmaSelection.ts
    services/bridge.ts        postMessage 封装
    state/                    DSL store + 树操作
    styles/global.css
```

## 开发与构建

```bash
npm install
npm run build            # 产出 dist/main.js + dist/ui.html
npm run dev:main         # 沙箱端 watch
npm run dev:ui           # UI watch（开另一个终端）
npm run typecheck
```

在 Figma 桌面端：`Plugins → Development → Import plugin from manifest…` 选择仓库根目录的 `manifest.json` 即可。

## 后续可扩展

- DSL 节点的拖拽排序 / 移动
- 导入时按 Figma 子树自动递归生成（目前每次只导入选中节点本身）
- 自定义类型枚举的持久化（保存在 `figma.clientStorage`）
- DSL 反向回写到 Figma（按 testid 高亮节点等）

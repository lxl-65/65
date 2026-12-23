# 怎么跟我沟通 · 个人说明书

一份给「想接近我的人」看的说明书网站。不是简历，也不是定论，而是把那些「说不清、但心里有」的东西提前写下来，按主题分组、按标签检索。

## 内容结构

- **关于我这个人**：什么在驱动我、我如何回应、什么时候会安静
- **怎么跟我沟通**：日常交流方式与偏好
- **出了问题怎么办**：冲突之后如何修复
- **边界与雷区**：不能碰的地方

每张卡片按 `src/content/cards/*.md` 维护，分组定义在 `src/content/groups.json`。

## 本地运行

```bash
npm install
npm run dev       # 本地预览
npm run build     # 构建静态站点
npm run test      # 运行测试
npm run check     # Astro 类型检查
```

技术栈：Astro + TypeScript，部署配置见 `vercel.json`。

## 许可

本仓库采用 **MIT + NO CLAUDE License (MITNC-1.0)**，详见 [LICENSE](LICENSE)。

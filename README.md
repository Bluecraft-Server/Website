# Bluecraft Server Official Website

这是 **Bluecraft 服务器**官方网站的源代码仓库（基于 **Astro** 静态站点框架重构，旧版纯静态代码完整保留在 `classic` 分支）。

## 本地开发

```bash
npm install
npm run dev
```

构建生产版本：

```bash
npm run build
npm run preview
```

## 日常内容维护（无需修改页面代码）

所有可运营数据均已抽离至 `src/data/`，管理组直接编辑对应文件即可：

- `src/data/site.ts`：服务器 IP、QQ 群、整合包下载、B 站与社交链接、BGM 配置
- `src/data/notices.json`：服务器公告（最新一条自动高亮置顶）
- `src/data/architecture.json`：玩家建筑画廊元数据（图片放入 `src/assets/architecture/` 会自动转 WebP 优化）
- `src/data/committee.json`：管理委员会成员与职能标签
- `src/data/hardware.json`：物理服务器集群硬件配置
- `src/data/reviews.json`：精选玩家评价与历史荣誉墙
- `src/data/bans.json`：封禁人员公示名单

## 持续集成（CI）

推送或提交 PR 至 `main` 分支后，GitHub Actions（`.github/workflows/ci.yml`）会自动执行 **Lint（ESLint + TypeScript 校验）、生产构建（`astro build`）与自动化测试（`npm test`）**，不再自动发布至 GitHub Pages。

---

Copyright © 2024–2026 Bluecraft Server. All rights reserved.

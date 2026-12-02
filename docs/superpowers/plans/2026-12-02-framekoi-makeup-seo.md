# FrameKoi 试眉、整体试妆、粉底 SEO 修改方案

设计：[三页试妆搜索优化设计](../specs/2026-12-02-framekoi-makeup-seo-design.md)。

### 1. 锁定生产基线和回归条件

- [x] 核对正式站 `/api/health` 与 Git 完整 SHA；在独立工作树基于正式站已有的客服页脚版本，不纳入原工作区未提交改动。
- [x] 添加 `src/components/makeup-search-landing.test.tsx`，分别检查双语标题、H1、功能边界、真实粉底预设、内链、FAQ 及 schema。运行定向用例并确认改动前失败。

### 2. 按优先级更新内容

- [x] `src/components/platform-landing-page.tsx`、`src/components/brow-preview-page.tsx`：在首页、试妆页和试眉页之间使用明确的短内链。试眉标题、示例、控件及数据统计不变。
- [x] `src/lib/content.ts`、`src/components/landing-page.tsx`：更新两页双语首屏、步骤和独立 FAQ，区分免费浏览器预览与受可用状态限制的付费高清；粉底页列出真实预设，不提供色号/品牌匹配。仅这两个页面不展示泛用生成与价格营销。
- [x] `src/lib/seo.ts`：这两个页面省略不符合其主要任务的默认生成 HowTo；保持其他页不变。核对独立 FAQ、URL、canonical、hreflang 和 `x-default`。

### 3. 验证并上线

- [x] 运行定向测试、全量 `npm test`、`npm run typecheck`、改动文件 ESLint、`npm run build` 和 `git diff --check`。确认无迁移、依赖或渠道配置变更。
- [x] 用候选构建核对双语 SEO 和可见页面，确认美国英语主词与页面一一绑定，保留首页的品牌定位和现有客服页脚。
- [ ] 绑定最终 SHA，使用受信的生产工作流；回查正式站版本、六个 URL 的 HTTP、标题、canonical、语言替代、内链、FAQ，以及 sitemap/生成和付费关闭状态；留存发布链接。不主动提交付费生成。
- [ ] 上线后用 Search Console 观察 28 天查询与落地页，不把 Semrush 估计流量当作验证结果。

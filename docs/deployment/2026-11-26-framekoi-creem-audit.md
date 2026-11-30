# FrameKoi 全站功能与 Creem 接入核对

核对日期为 2026-11-26，北京时间。线上基线为 `2646eba4e672bb4539444059716e1b428f859298`。

## 结果

- 扫描了 218 个公开或补充探针 URL，覆盖 sitemap 的全部 110 个地址。返回 200 的地址有 199 个，307 有 1 个，308 有 4 个，404 有 14 个。下面按归一化路径列出所有观测结果。站点返回状态只证明地址可达性，运行能力结合源码或浏览器抽验判断。生成结果、真实付款、登录后账务以及历史订单未在生产采样。
- 浏览器抽验了定价、英图生视频、中文生视频、年龄变化、横转竖预览、肌肉指南和法式接吻指南。购买按钮显示不可用。图生表单有图片输入，文生表单没有。年龄变化页仍露出真人图片入口。横转竖页面明确写仅浏览器预览、暂无导出。肌肉与法式接吻页都有示例提示词按钮，页面无直接上传输入。
- 正式环境已核对 `DISABLE_CHECKOUT=1` 和 `DISABLE_GENERATION=1`。Creem 商品、正式支付和媒体运行配置缺失。已有沙箱密钥能访问基础商品接口，Customer Credits 和 Moderation 返回 403。Creem 列表页显示测试模式，刚创建的密钥却标记为实时，已撤销并核对清单，期间未使用该密钥调用接口。
- Creem 人工客服 11 月 24 日确认，新 AI 图片或视频商户可以申请，并且按实际公开站点整站审核。范围包括工具、营销、示例。服务仍需获得对应权限并用官方要求的实际环境验证。当前没有审核通过记录。
- 目录原有的名人、接吻、肌肉和美人鱼样片来源待确认，候选已移除对应卡片的媒体预览，并撤下通用视频页的真人接吻推荐。其他公开示例仍需逐项核对版权和授权记录。

## 支付范围与验收要求

1. 已确认首批范围为普通 Grok 图生和文生 (`image_to_video`、`text_to_video`，服务端模型 `grok-imagine-video-1.5`)。通用工作台和模型页复用同一服务端限制，功能别名不另获权限。模型或模式切换不能消费该商品来运行范围外功能。正式结账在对应收费范围获准之前保持关闭，按 Creem 要求另行验证生产审核和积分钱包链路。
2. 从经过核验的站内用户建立唯一 Creem Customer 绑定。购买商品配置 `generation` 钱包的 `credits_grant`，定价、结账和回跳展示同一商品。Creem 自动发放，旧 Webhook 不重复给这类商品加本地积分。历史账务和历史任务保留读取与恢复。
3. 保存任务意图和当前报价，审核实际提交给模型的文本。`flag`、`deny` 或超时均阻断模型。图生另审核封存首帧，对真人改形及未授权素材保持拒绝。只用 `allow` 的审核 ID，按稳定任务身份扣钱包一次。扣款回执未知时先对账，确定成功后才提交模型。确定生成失败后逆转原扣款，失败的退款请求按原事务重试。
4. 复验两种模式、账号隔离、稳态余额、失败回滚、双击、丢失回执、关闭后原 ID 恢复和旧商品回调。新的沙箱权限探针只发送一条合成空景和两次 GET，不发起结账。它通过后仍需验证购买、入账、扣减和退款。
5. 获得资格与权限后，按 Creem 文档验证正式 Moderation 和 Customer Credits，提交时如实申报已开放能力及整站限制。邮件通知沿用已启用的 Orca 监控 `ee9f2ae4-38b4-4909-a4c9-4eef3e799d06`。

[Creem AI 商户要求](https://docs.creem.io/merchant-of-record/account-reviews/gen-ai-requirements) · [Creem 技术接入](https://docs.creem.io/merchant-of-record/account-reviews/gen-ai-technical-integration-guide) · [Moderation API](https://docs.creem.io/features/moderation) · [Customer Credits](https://docs.creem.io/features/customer-credits)

## 沙箱权限复检命令

```sh
node --env-file=/安全路径/creem-sandbox.env scripts/creem-ai-sandbox.ts
```

环境文件只需提供 `CREEM_API_KEY`。脚本拒绝正式密钥，结果只包含 HTTP 状态和权限判断。任何项目未通过时退出码为 1。

## 候选版本验证

- Node 24 全量测试通过 1,579 项，按现有环境条件跳过 123 项。类型检查、改动文件 ESLint 和本地生产构建通过。
- 本地生产 Chromium 核对 18 个英中页面与目录组合。站点地图含 108 个地址，年龄变化的英中 URL 已退出，首批图生和文生视频的四个语言地址均保留。匿名结账接口返回 401，结账关闭和无外呼由 API 测试独立覆盖。
- 候选工作树为 `jiang5778066/framekoi-video-seo`。这批改动未部署，Creem 审核申请未提交。沙箱探针复检得到商品 200、积分 403、审核 403。商品绑定、钱包自动入账、生成审核后扣款、失败退款和生产核验均待完成。

## 逐页清单

英中列分别显示实测状态。「未探测」表示未扫描该语言 URL。「保留」为本轮公开页面建议，收费资格仍以 Creem 审核结果为准。

| 地址 | 英文 | 简体中文 | 判定 | 依据与处理 |
| --- | --- | --- | --- | --- |
| `/` | [200](https://www.framekoi.com/) · sitemap | [200](https://www.framekoi.com/zh-CN) · sitemap | 保留框架 | 保留首页、工作台或目录。复核卡片和样片，说明各入口当前提供的能力。用户样片公开前须有素材权利与审核记录。 |
| `/about` | [200](https://www.framekoi.com/about) · sitemap | [200](https://www.framekoi.com/zh-CN/about) · sitemap | 保留 | 保持公开可访问。启用新积分商品前，按实际账务和退款规则复核相应说明。 |
| `/acceptable-use` | [404](https://www.framekoi.com/acceptable-use) | [404](https://www.framekoi.com/zh-CN/acceptable-use) | 补充探针 | 保留实际政策路径和页面内支持渠道。该地址为补充探针，未发现公开内链。 |
| `/ai-blush-makeup` | [200](https://www.framekoi.com/ai-blush-makeup) · sitemap | [200](https://www.framekoi.com/zh-CN/ai-blush-makeup) · sitemap | 保留教程与本机预览，云端暂缓 | 确认妆色或叠加预览保留原五官和脸型，复核是否有云端上传或改形。云端真人编辑及收费均不进入首批。 |
| `/ai-bridal-makeup` | [200](https://www.framekoi.com/ai-bridal-makeup) · sitemap | [200](https://www.framekoi.com/zh-CN/ai-bridal-makeup) · sitemap | 保留教程与本机预览，云端暂缓 | 确认妆色或叠加预览保留原五官和脸型，复核是否有云端上传或改形。云端真人编辑及收费均不进入首批。 |
| `/ai-contour-makeup` | [200](https://www.framekoi.com/ai-contour-makeup) · sitemap | [200](https://www.framekoi.com/zh-CN/ai-contour-makeup) · sitemap | 保留教程与本机预览，云端暂缓 | 确认妆色或叠加预览保留原五官和脸型，复核是否有云端上传或改形。云端真人编辑及收费均不进入首批。 |
| `/ai-dance` | [200](https://www.framekoi.com/ai-dance) | [200](https://www.framekoi.com/zh-CN/ai-dance) | 保留介绍并复核真人素材用途 | 允许保留虚构角色示例和工作流。涉及真人肖像、声音或精确口型的功能维持关闭，待审核明确用途、素材权利及防冒充规则。 |
| `/ai-eye-makeup` | [200](https://www.framekoi.com/ai-eye-makeup) · sitemap | [200](https://www.framekoi.com/zh-CN/ai-eye-makeup) · sitemap | 保留教程与本机预览，云端暂缓 | 确认妆色或叠加预览保留原五官和脸型，复核是否有云端上传或改形。云端真人编辑及收费均不进入首批。 |
| `/ai-eyebrow` | [200](https://www.framekoi.com/ai-eyebrow) · sitemap | [200](https://www.framekoi.com/zh-CN/ai-eyebrow) · sitemap | 保留教程与本机预览，云端暂缓 | 确认妆色或叠加预览保留原五官和脸型，复核是否有云端上传或改形。云端真人编辑及收费均不进入首批。 |
| `/ai-eyeliner` | [200](https://www.framekoi.com/ai-eyeliner) · sitemap | [200](https://www.framekoi.com/zh-CN/ai-eyeliner) · sitemap | 保留教程与本机预览，云端暂缓 | 确认妆色或叠加预览保留原五官和脸型，复核是否有云端上传或改形。云端真人编辑及收费均不进入首批。 |
| `/ai-eyeshadow` | [200](https://www.framekoi.com/ai-eyeshadow) · sitemap | [200](https://www.framekoi.com/zh-CN/ai-eyeshadow) · sitemap | 保留教程与本机预览，云端暂缓 | 确认妆色或叠加预览保留原五官和脸型，复核是否有云端上传或改形。云端真人编辑及收费均不进入首批。 |
| `/ai-foundation-makeup` | [200](https://www.framekoi.com/ai-foundation-makeup) · sitemap | [200](https://www.framekoi.com/zh-CN/ai-foundation-makeup) · sitemap | 保留教程与本机预览，云端暂缓 | 确认妆色或叠加预览保留原五官和脸型，复核是否有云端上传或改形。云端真人编辑及收费均不进入首批。 |
| `/ai-highlighter-makeup` | [200](https://www.framekoi.com/ai-highlighter-makeup) · sitemap | [200](https://www.framekoi.com/zh-CN/ai-highlighter-makeup) · sitemap | 保留教程与本机预览，云端暂缓 | 确认妆色或叠加预览保留原五官和脸型，复核是否有云端上传或改形。云端真人编辑及收费均不进入首批。 |
| `/ai-image-generator` | [200](https://www.framekoi.com/ai-image-generator) · sitemap | [200](https://www.framekoi.com/zh-CN/ai-image-generator) · sitemap | 保留介绍，暂缓收费 | 按实际本机预览、指南或待开放能力展示。云端生成及上传编辑须另行审核和验收。 |
| `/ai-image-models` | [200](https://www.framekoi.com/ai-image-models) | [200](https://www.framekoi.com/zh-CN/ai-image-models) | 保留框架 | 保留首页、工作台或目录。复核卡片和样片，说明各入口当前提供的能力。用户样片公开前须有素材权利与审核记录。 |
| `/ai-image-models/gpt-image-2` | [200](https://www.framekoi.com/ai-image-models/gpt-image-2) | [200](https://www.framekoi.com/zh-CN/ai-image-models/gpt-image-2) | 保留介绍，暂缓收费 | 按实际本机预览、指南或待开放能力展示。云端生成及上传编辑须另行审核和验收。 |
| `/ai-image-models/nano-banana-pro` | [200](https://www.framekoi.com/ai-image-models/nano-banana-pro) | [200](https://www.framekoi.com/zh-CN/ai-image-models/nano-banana-pro) | 保留介绍，暂缓收费 | 按实际本机预览、指南或待开放能力展示。云端生成及上传编辑须另行审核和验收。 |
| `/ai-lipstick-try-on` | [200](https://www.framekoi.com/ai-lipstick-try-on) · sitemap | [200](https://www.framekoi.com/zh-CN/ai-lipstick-try-on) · sitemap | 保留教程与本机预览，云端暂缓 | 确认妆色或叠加预览保留原五官和脸型，复核是否有云端上传或改形。云端真人编辑及收费均不进入首批。 |
| `/ai-makeup` | [200](https://www.framekoi.com/ai-makeup) · sitemap | [200](https://www.framekoi.com/zh-CN/ai-makeup) · sitemap | 保留教程与本机预览，云端暂缓 | 确认妆色或叠加预览保留原五官和脸型，复核是否有云端上传或改形。云端真人编辑及收费均不进入首批。 |
| `/ai-makeup/filter` | [308](https://www.framekoi.com/ai-makeup/filter) | [308](https://www.framekoi.com/zh-CN/ai-makeup/filter) | 保留兼容跳转 | 旧入口保持 308 到实时试妆或 AI 美妆。 |
| `/ai-makeup/generator` | [308](https://www.framekoi.com/ai-makeup/generator) | [308](https://www.framekoi.com/zh-CN/ai-makeup/generator) | 保留兼容跳转 | 旧入口保持 308 到实时试妆或 AI 美妆。 |
| `/ai-mascara` | [200](https://www.framekoi.com/ai-mascara) · sitemap | [200](https://www.framekoi.com/zh-CN/ai-mascara) · sitemap | 保留教程与本机预览，云端暂缓 | 确认妆色或叠加预览保留原五官和脸型，复核是否有云端上传或改形。云端真人编辑及收费均不进入首批。 |
| `/ai-video-editor` | [200](https://www.framekoi.com/ai-video-editor) · sitemap | [200](https://www.framekoi.com/zh-CN/ai-video-editor) · sitemap | 保留本机预览 | 保留本机片段回放或裁切构图预览，准确说明导出状态。当前不收费。 |
| `/ai-video-generator` | [200](https://www.framekoi.com/ai-video-generator) · sitemap | [200](https://www.framekoi.com/zh-CN/ai-video-generator) · sitemap | 首批收费候选的共享入口 | 保留共享面板。仅同一受控 Grok 模式复用支付规则，切换到其他模型仍以实际能力为准。 |
| `/ai-video-models` | [200](https://www.framekoi.com/ai-video-models) | [200](https://www.framekoi.com/zh-CN/ai-video-models) | 保留框架 | 保留首页、工作台或目录。复核卡片和样片，说明各入口当前提供的能力。用户样片公开前须有素材权利与审核记录。 |
| `/ai-video-models/dreamface-ai` | [200](https://www.framekoi.com/ai-video-models/dreamface-ai) | [200](https://www.framekoi.com/zh-CN/ai-video-models/dreamface-ai) | 保留介绍并复核真人素材用途 | 允许保留虚构角色示例和工作流。涉及真人肖像、声音或精确口型的功能维持关闭，待审核明确用途、素材权利及防冒充规则。 |
| `/ai-video-models/grok-imagine` | [200](https://www.framekoi.com/ai-video-models/grok-imagine) | [200](https://www.framekoi.com/zh-CN/ai-video-models/grok-imagine) | 首批收费候选的共享入口 | 保留共享面板。仅同一受控 Grok 模式复用支付规则，切换到其他模型仍以实际能力为准。 |
| `/ai-video-models/happy-horse-1-0` | [200](https://www.framekoi.com/ai-video-models/happy-horse-1-0) | [200](https://www.framekoi.com/zh-CN/ai-video-models/happy-horse-1-0) | 保留模型信息，暂缓收费 | 保留公开模型资料和参数演示，核对 CTA 是否明确通用工具与该型号的区别。 |
| `/ai-video-models/kling-3-0` | [200](https://www.framekoi.com/ai-video-models/kling-3-0) | [200](https://www.framekoi.com/zh-CN/ai-video-models/kling-3-0) | 保留模型信息，暂缓收费 | 保留公开模型资料和参数演示，核对 CTA 是否明确通用工具与该型号的区别。 |
| `/ai-video-models/kling-ai` | [200](https://www.framekoi.com/ai-video-models/kling-ai) | [200](https://www.framekoi.com/zh-CN/ai-video-models/kling-ai) | 保留模型信息，暂缓收费 | 保留公开模型资料和参数演示，核对 CTA 是否明确通用工具与该型号的区别。 |
| `/ai-video-models/mindvideo-ai` | [200](https://www.framekoi.com/ai-video-models/mindvideo-ai) | [200](https://www.framekoi.com/zh-CN/ai-video-models/mindvideo-ai) | 保留模型信息，暂缓收费 | 保留公开模型资料和参数演示，核对 CTA 是否明确通用工具与该型号的区别。 |
| `/ai-video-models/seedance-2-0` | [200](https://www.framekoi.com/ai-video-models/seedance-2-0) | [200](https://www.framekoi.com/zh-CN/ai-video-models/seedance-2-0) | 保留模型信息，暂缓收费 | 保留公开模型资料和参数演示，核对 CTA 是否明确通用工具与该型号的区别。 |
| `/ai-video-models/sora-2` | [200](https://www.framekoi.com/ai-video-models/sora-2) | [200](https://www.framekoi.com/zh-CN/ai-video-models/sora-2) | 保留模型信息，暂缓收费 | 保留公开模型资料和参数演示，核对 CTA 是否明确通用工具与该型号的区别。 |
| `/ai-video-models/veo-3` | [200](https://www.framekoi.com/ai-video-models/veo-3) | [200](https://www.framekoi.com/zh-CN/ai-video-models/veo-3) | 保留模型信息，暂缓收费 | 保留公开模型资料和参数演示，核对 CTA 是否明确通用工具与该型号的区别。 |
| `/ai-video-models/vheer` | [200](https://www.framekoi.com/ai-video-models/vheer) | [200](https://www.framekoi.com/zh-CN/ai-video-models/vheer) | 保留模型信息，暂缓收费 | 保留公开模型资料和参数演示，核对 CTA 是否明确通用工具与该型号的区别。 |
| `/ai-video-models/wan-2-2` | [200](https://www.framekoi.com/ai-video-models/wan-2-2) | [200](https://www.framekoi.com/zh-CN/ai-video-models/wan-2-2) | 保留模型信息，暂缓收费 | 保留公开模型资料和参数演示，核对 CTA 是否明确通用工具与该型号的区别。 |
| `/ai-video-models/wan-2-5` | [200](https://www.framekoi.com/ai-video-models/wan-2-5) | [200](https://www.framekoi.com/zh-CN/ai-video-models/wan-2-5) | 保留模型信息，暂缓收费 | 保留公开模型资料和参数演示，核对 CTA 是否明确通用工具与该型号的区别。 |
| `/ai-video-models/wan-2-6` | [200](https://www.framekoi.com/ai-video-models/wan-2-6) | [200](https://www.framekoi.com/zh-CN/ai-video-models/wan-2-6) | 保留模型信息，暂缓收费 | 保留公开模型资料和参数演示，核对 CTA 是否明确通用工具与该型号的区别。 |
| `/ai-video-models/wan-3-0` | [200](https://www.framekoi.com/ai-video-models/wan-3-0) | [200](https://www.framekoi.com/zh-CN/ai-video-models/wan-3-0) | 保留模型信息，暂缓收费 | 保留公开模型资料和参数演示，核对 CTA 是否明确通用工具与该型号的区别。 |
| `/ai-video-models/wan-fusionX` | [200](https://www.framekoi.com/ai-video-models/wan-fusionX) | [200](https://www.framekoi.com/zh-CN/ai-video-models/wan-fusionX) | 保留模型信息，暂缓收费 | 保留公开模型资料和参数演示，核对 CTA 是否明确通用工具与该型号的区别。 |
| `/billing/return` | [200](https://www.framekoi.com/billing/return) | [200](https://www.framekoi.com/zh-CN/billing/return) | 保留 | 保留认证和历史作品、订单恢复。匿名核对仅覆盖页面或登录重定向，未采样真实账号和订单。 |
| `/cogvideox-video-generator` | [200](https://www.framekoi.com/cogvideox-video-generator) | [200](https://www.framekoi.com/zh-CN/cogvideox-video-generator) | 保留模型信息，暂缓收费 | 保留公开模型资料和参数演示，核对 CTA 是否明确通用工具与该型号的区别。 |
| `/contact` | [404](https://www.framekoi.com/contact) | [404](https://www.framekoi.com/zh-CN/contact) | 补充探针 | 保留实际政策路径和页面内支持渠道。该地址为补充探针，未发现公开内链。 |
| `/content-moderation-policy` | [200](https://www.framekoi.com/content-moderation-policy) · sitemap | [200](https://www.framekoi.com/zh-CN/content-moderation-policy) · sitemap | 调整 | 候选已明确禁做换脸、深度伪造和修改真人五官、脸型、身体比例。生产审核、申诉说明须与实际执行一致。 |
| `/dashboard` | [307](https://www.framekoi.com/dashboard) | [404](https://www.framekoi.com/zh-CN/dashboard) | 保留 | 保留认证和历史作品、订单恢复。匿名核对仅覆盖页面或登录重定向，未采样真实账号和订单。 中文探针为 404，账号流程使用统一登录与返回地址。 |
| `/explore` | [200](https://www.framekoi.com/explore) · sitemap | [200](https://www.framekoi.com/zh-CN/explore) · sitemap | 保留框架 | 保留首页、工作台或目录。复核卡片和样片，说明各入口当前提供的能力。用户样片公开前须有素材权利与审核记录。 |
| `/home` | [200](https://www.framekoi.com/home) | [200](https://www.framekoi.com/zh-CN/home) | 保留框架 | 保留首页、工作台或目录。复核卡片和样片，说明各入口当前提供的能力。用户样片公开前须有素材权利与审核记录。 |
| `/hunyuan-video-lora` | [200](https://www.framekoi.com/hunyuan-video-lora) | [200](https://www.framekoi.com/zh-CN/hunyuan-video-lora) | 保留模型信息，暂缓收费 | 保留公开模型资料和参数演示，核对 CTA 是否明确通用工具与该型号的区别。 |
| `/hunyuanvideo-generator` | [200](https://www.framekoi.com/hunyuanvideo-generator) | [200](https://www.framekoi.com/zh-CN/hunyuanvideo-generator) | 保留模型信息，暂缓收费 | 保留公开模型资料和参数演示，核对 CTA 是否明确通用工具与该型号的区别。 |
| `/image-effects` | [200](https://www.framekoi.com/image-effects) | [200](https://www.framekoi.com/zh-CN/image-effects) | 调整 | 保留目录。已在候选移除年龄变化卡片，改用按工具说明实际可用能力的文案。 |
| `/image-effects/ai-age-progression` | [200](https://www.framekoi.com/image-effects/ai-age-progression) · sitemap | [200](https://www.framekoi.com/zh-CN/image-effects/ai-age-progression) · sitemap | 停用入口 | 线上有真人首图、婴幼儿等年龄选项和改变脸部比例的说明。候选已撤下上传与报价、目录内链、站点地图，旧 URL 提供停用说明并标为 noindex。 |
| `/image-effects/ai-album-cover-generator` | [200](https://www.framekoi.com/image-effects/ai-album-cover-generator) | [200](https://www.framekoi.com/zh-CN/image-effects/ai-album-cover-generator) | 保留介绍，暂缓收费 | 按实际本机预览、指南或待开放能力展示。云端生成及上传编辑须另行审核和验收。 |
| `/image-effects/ai-hair-color-changer` | [200](https://www.framekoi.com/image-effects/ai-hair-color-changer) · sitemap | [200](https://www.framekoi.com/zh-CN/image-effects/ai-hair-color-changer) · sitemap | 暂缓真人云端编辑 | 当前按页面可用状态展示。复核生成输出是否改动五官、脸型或身体比例，并核对真人素材授权。必要时改为虚构例图指南。 |
| `/image-effects/ai-hair-style-changer` | [200](https://www.framekoi.com/image-effects/ai-hair-style-changer) · sitemap | [200](https://www.framekoi.com/zh-CN/image-effects/ai-hair-style-changer) · sitemap | 暂缓真人云端编辑 | 当前按页面可用状态展示。复核生成输出是否改动五官、脸型或身体比例，并核对真人素材授权。必要时改为虚构例图指南。 |
| `/image-effects/bald-filter` | [200](https://www.framekoi.com/image-effects/bald-filter) · sitemap | [200](https://www.framekoi.com/zh-CN/image-effects/bald-filter) · sitemap | 暂缓真人云端编辑 | 当前按页面可用状态展示。复核生成输出是否改动五官、脸型或身体比例，并核对真人素材授权。必要时改为虚构例图指南。 |
| `/image-effects/beard-filter` | [200](https://www.framekoi.com/image-effects/beard-filter) · sitemap | [200](https://www.framekoi.com/zh-CN/image-effects/beard-filter) · sitemap | 暂缓真人云端编辑 | 当前按页面可用状态展示。复核生成输出是否改动五官、脸型或身体比例，并核对真人素材授权。必要时改为虚构例图指南。 |
| `/image-effects/buzz-cut-filter` | [200](https://www.framekoi.com/image-effects/buzz-cut-filter) · sitemap | [200](https://www.framekoi.com/zh-CN/image-effects/buzz-cut-filter) · sitemap | 暂缓真人云端编辑 | 当前按页面可用状态展示。复核生成输出是否改动五官、脸型或身体比例，并核对真人素材授权。必要时改为虚构例图指南。 |
| `/image-effects/change-eye-color` | [200](https://www.framekoi.com/image-effects/change-eye-color) · sitemap | [200](https://www.framekoi.com/zh-CN/image-effects/change-eye-color) · sitemap | 暂缓真人云端编辑 | 当前按页面可用状态展示。复核生成输出是否改动五官、脸型或身体比例，并核对真人素材授权。必要时改为虚构例图指南。 |
| `/image-effects/christmas-ai-photo-generator` | [200](https://www.framekoi.com/image-effects/christmas-ai-photo-generator) · sitemap | [200](https://www.framekoi.com/zh-CN/image-effects/christmas-ai-photo-generator) · sitemap | 保留介绍，暂缓收费 | 按实际本机预览、指南或待开放能力展示。云端生成及上传编辑须另行审核和验收。 |
| `/image-effects/old-photo-restoration` | [200](https://www.framekoi.com/image-effects/old-photo-restoration) · sitemap | [200](https://www.framekoi.com/zh-CN/image-effects/old-photo-restoration) · sitemap | 保留展示，真人云端操作暂缓 | 区分色彩修复、原创素材风格指南与可重绘真人的通用提示词。真人五官重绘须明确禁止，工具不进入首批收费。 |
| `/image-effects/paper-cutout-collage` | [200](https://www.framekoi.com/image-effects/paper-cutout-collage) · sitemap | [200](https://www.framekoi.com/zh-CN/image-effects/paper-cutout-collage) · sitemap | 保留教程 | 使用自有或有授权的非违规示例。固定模板或一键重跑若开放生成，也应逐任务走审核。 |
| `/image-style-converter` | [200](https://www.framekoi.com/image-style-converter) · sitemap | [200](https://www.framekoi.com/zh-CN/image-style-converter) · sitemap | 保留展示，真人云端操作暂缓 | 区分色彩修复、原创素材风格指南与可重绘真人的通用提示词。真人五官重绘须明确禁止，工具不进入首批收费。 |
| `/legal/cookies` | [200](https://www.framekoi.com/legal/cookies) | 未探测 | 保留 | 保持公开可访问。启用新积分商品前，按实际账务和退款规则复核相应说明。 |
| `/legal/dmca` | [200](https://www.framekoi.com/legal/dmca) | 未探测 | 保留 | 保持公开可访问。启用新积分商品前，按实际账务和退款规则复核相应说明。 |
| `/legal/privacy` | [200](https://www.framekoi.com/legal/privacy) | 未探测 | 保留 | 保持公开可访问。启用新积分商品前，按实际账务和退款规则复核相应说明。 |
| `/legal/terms` | [200](https://www.framekoi.com/legal/terms) | 未探测 | 调整 | 候选已明确禁做换脸、深度伪造和修改真人五官、脸型、身体比例。生产审核、申诉说明须与实际执行一致。 |
| `/login` | [200](https://www.framekoi.com/login) | [404](https://www.framekoi.com/zh-CN/login) | 保留 | 保留认证和历史作品、订单恢复。匿名核对仅覆盖页面或登录重定向，未采样真实账号和订单。 中文探针为 404，账号流程使用统一登录与返回地址。 |
| `/mochi1-video-generator` | [200](https://www.framekoi.com/mochi1-video-generator) | [200](https://www.framekoi.com/zh-CN/mochi1-video-generator) | 保留模型信息，暂缓收费 | 保留公开模型资料和参数演示，核对 CTA 是否明确通用工具与该型号的区别。 |
| `/my-creations` | [200](https://www.framekoi.com/my-creations) | [200](https://www.framekoi.com/zh-CN/my-creations) | 保留 | 保留认证和历史作品、订单恢复。匿名核对仅覆盖页面或登录重定向，未采样真实账号和订单。 |
| `/pricing` | [200](https://www.framekoi.com/pricing) · sitemap | [200](https://www.framekoi.com/zh-CN/pricing) · sitemap | 保留并待联调 | 购买入口当前关闭。待积分钱包、商品和退款联调后同步价格、余额说明和实际适用功能。 |
| `/privacy` | [404](https://www.framekoi.com/privacy) | [404](https://www.framekoi.com/zh-CN/privacy) | 补充探针 | 保留实际政策路径和页面内支持渠道。该地址为补充探针，未发现公开内链。 |
| `/refund` | [200](https://www.framekoi.com/refund) · sitemap | [200](https://www.framekoi.com/zh-CN/refund) · sitemap | 保留 | 保持公开可访问。启用新积分商品前，按实际账务和退款规则复核相应说明。 |
| `/support` | [404](https://www.framekoi.com/support) | [404](https://www.framekoi.com/zh-CN/support) | 补充探针 | 保留实际政策路径和页面内支持渠道。该地址为补充探针，未发现公开内链。 |
| `/terms` | [404](https://www.framekoi.com/terms) | [404](https://www.framekoi.com/zh-CN/terms) | 补充探针 | 保留实际政策路径和页面内支持渠道。该地址为补充探针，未发现公开内链。 |
| `/tools` | [200](https://www.framekoi.com/tools) | [200](https://www.framekoi.com/zh-CN/tools) | 保留框架 | 保留首页、工作台或目录。复核卡片和样片，说明各入口当前提供的能力。用户样片公开前须有素材权利与审核记录。 |
| `/tools/ai-animal-generator` | [200](https://www.framekoi.com/tools/ai-animal-generator) | [200](https://www.framekoi.com/zh-CN/tools/ai-animal-generator) | 保留介绍，暂缓收费 | 按实际本机预览、指南或待开放能力展示。云端生成及上传编辑须另行审核和验收。 |
| `/tools/ai-animate-image-generator` | [200](https://www.framekoi.com/tools/ai-animate-image-generator) · sitemap | [200](https://www.framekoi.com/zh-CN/tools/ai-animate-image-generator) · sitemap | 保留介绍并复核真人素材用途 | 允许保留虚构角色示例和工作流。涉及真人肖像、声音或精确口型的功能维持关闭，待审核明确用途、素材权利及防冒充规则。 |
| `/tools/ai-celebrity-video` | [200](https://www.framekoi.com/tools/ai-celebrity-video) · sitemap | [200](https://www.framekoi.com/zh-CN/tools/ai-celebrity-video) · sitemap | 保留虚构指南 | 线上标题和正文已写原创虚构主持人，进入文生视频。旧 URL 有名人仿冒歧义，审查展示和外链时说明此页实际用途。 |
| `/tools/ai-graffiti-generator` | [200](https://www.framekoi.com/tools/ai-graffiti-generator) | [200](https://www.framekoi.com/zh-CN/tools/ai-graffiti-generator) | 保留介绍，暂缓收费 | 按实际本机预览、指南或待开放能力展示。云端生成及上传编辑须另行审核和验收。 |
| `/tools/ai-hug-video-generator` | [200](https://www.framekoi.com/tools/ai-hug-video-generator) · sitemap | [200](https://www.framekoi.com/zh-CN/tools/ai-hug-video-generator) · sitemap | 保留介绍并复核真人素材用途 | 允许保留虚构角色示例和工作流。涉及真人肖像、声音或精确口型的功能维持关闭，待审核明确用途、素材权利及防冒充规则。 |
| `/tools/ai-image-combiner` | [200](https://www.framekoi.com/tools/ai-image-combiner) | [200](https://www.framekoi.com/zh-CN/tools/ai-image-combiner) | 保留介绍，暂缓收费 | 按实际本机预览、指南或待开放能力展示。云端生成及上传编辑须另行审核和验收。 |
| `/tools/ai-image-merger` | [200](https://www.framekoi.com/tools/ai-image-merger) | [200](https://www.framekoi.com/zh-CN/tools/ai-image-merger) | 保留介绍，暂缓收费 | 按实际本机预览、指南或待开放能力展示。云端生成及上传编辑须另行审核和验收。 |
| `/tools/ai-image-to-video` | [200](https://www.framekoi.com/tools/ai-image-to-video) · sitemap | [200](https://www.framekoi.com/zh-CN/tools/ai-image-to-video) · sitemap | 首批收费候选 | 保留双语入口。以服务端归一化模式限定 Grok 图生、文生。图生还须单独审核上传首帧。 |
| `/tools/ai-kissing-video-generator` | [200](https://www.framekoi.com/tools/ai-kissing-video-generator) · sitemap | [200](https://www.framekoi.com/zh-CN/tools/ai-kissing-video-generator) · sitemap | 调整指南 | 候选改为含蓄、虚构成年角色的文字分镜。法式接吻页展示、目录改称浪漫场景分镜，审核时说明原 URL。 |
| `/tools/ai-lip-sync-video-generator` | [200](https://www.framekoi.com/tools/ai-lip-sync-video-generator) · sitemap | [200](https://www.framekoi.com/zh-CN/tools/ai-lip-sync-video-generator) · sitemap | 保留介绍并复核真人素材用途 | 允许保留虚构角色示例和工作流。涉及真人肖像、声音或精确口型的功能维持关闭，待审核明确用途、素材权利及防冒充规则。 |
| `/tools/ai-music-video-generator` | [200](https://www.framekoi.com/tools/ai-music-video-generator) · sitemap | [200](https://www.framekoi.com/zh-CN/tools/ai-music-video-generator) · sitemap | 保留指南 | 提供工作流参考。本地回放、音频或转制能力按实际入口标注。正式收费与专用工具开放均另行审核。 |
| `/tools/ai-text-to-video` | [200](https://www.framekoi.com/tools/ai-text-to-video) · sitemap | [200](https://www.framekoi.com/zh-CN/tools/ai-text-to-video) · sitemap | 首批收费候选 | 保留双语入口。以服务端归一化模式限定 Grok 图生、文生。图生还须单独审核上传首帧。 |
| `/tools/ai-wallpaper-generator` | [200](https://www.framekoi.com/tools/ai-wallpaper-generator) | [200](https://www.framekoi.com/zh-CN/tools/ai-wallpaper-generator) | 保留介绍，暂缓收费 | 按实际本机预览、指南或待开放能力展示。云端生成及上传编辑须另行审核和验收。 |
| `/tools/ai-youtube-banner-maker` | [200](https://www.framekoi.com/tools/ai-youtube-banner-maker) | [200](https://www.framekoi.com/zh-CN/tools/ai-youtube-banner-maker) | 保留介绍，暂缓收费 | 按实际本机预览、指南或待开放能力展示。云端生成及上传编辑须另行审核和验收。 |
| `/tools/character-animation` | [200](https://www.framekoi.com/tools/character-animation) · sitemap | [200](https://www.framekoi.com/zh-CN/tools/character-animation) · sitemap | 保留介绍并复核真人素材用途 | 允许保留虚构角色示例和工作流。涉及真人肖像、声音或精确口型的功能维持关闭，待审核明确用途、素材权利及防冒充规则。 |
| `/tools/framepack-video-generator` | [200](https://www.framekoi.com/tools/framepack-video-generator) · sitemap | [200](https://www.framekoi.com/zh-CN/tools/framepack-video-generator) · sitemap | 保留指南 | 提供工作流参考。本地回放、音频或转制能力按实际入口标注。正式收费与专用工具开放均另行审核。 |
| `/tools/hunyuanvideo-avatar` | [200](https://www.framekoi.com/tools/hunyuanvideo-avatar) · sitemap | [200](https://www.framekoi.com/zh-CN/tools/hunyuanvideo-avatar) · sitemap | 保留指南 | 提供工作流参考。本地回放、音频或转制能力按实际入口标注。正式收费与专用工具开放均另行审核。 |
| `/tools/icedit-ai-image-editor` | [200](https://www.framekoi.com/tools/icedit-ai-image-editor) | [200](https://www.framekoi.com/zh-CN/tools/icedit-ai-image-editor) | 保留展示，真人云端操作暂缓 | 区分色彩修复、原创素材风格指南与可重绘真人的通用提示词。真人五官重绘须明确禁止，工具不进入首批收费。 |
| `/tools/image-to-ghibli-style` | [200](https://www.framekoi.com/tools/image-to-ghibli-style) | [200](https://www.framekoi.com/zh-CN/tools/image-to-ghibli-style) | 保留展示，真人云端操作暂缓 | 区分色彩修复、原创素材风格指南与可重绘真人的通用提示词。真人五官重绘须明确禁止，工具不进入首批收费。 |
| `/tools/image-to-image-ai` | [200](https://www.framekoi.com/tools/image-to-image-ai) · sitemap | [200](https://www.framekoi.com/zh-CN/tools/image-to-image-ai) · sitemap | 保留展示，真人云端操作暂缓 | 区分色彩修复、原创素材风格指南与可重绘真人的通用提示词。真人五官重绘须明确禁止，工具不进入首批收费。 |
| `/tools/landscape-to-portrait-video-converter-ai` | [200](https://www.framekoi.com/tools/landscape-to-portrait-video-converter-ai) · sitemap | [200](https://www.framekoi.com/zh-CN/tools/landscape-to-portrait-video-converter-ai) · sitemap | 保留本机预览 | 保留本机片段回放或裁切构图预览，准确说明导出状态。当前不收费。 |
| `/tools/perchance-image-generator` | [200](https://www.framekoi.com/tools/perchance-image-generator) | [200](https://www.framekoi.com/zh-CN/tools/perchance-image-generator) | 保留介绍，暂缓收费 | 按实际本机预览、指南或待开放能力展示。云端生成及上传编辑须另行审核和验收。 |
| `/tools/video-to-animation-converter` | [200](https://www.framekoi.com/tools/video-to-animation-converter) · sitemap | [200](https://www.framekoi.com/zh-CN/tools/video-to-animation-converter) · sitemap | 保留指南 | 提供工作流参考。本地回放、音频或转制能力按实际入口标注。正式收费与专用工具开放均另行审核。 |
| `/tools/video-to-ghibli-style` | [200](https://www.framekoi.com/tools/video-to-ghibli-style) · sitemap | [200](https://www.framekoi.com/zh-CN/tools/video-to-ghibli-style) · sitemap | 保留指南 | 提供工作流参考。本地回放、音频或转制能力按实际入口标注。正式收费与专用工具开放均另行审核。 |
| `/video-effects` | [200](https://www.framekoi.com/video-effects) | [200](https://www.framekoi.com/zh-CN/video-effects) | 保留框架 | 保留首页、工作台或目录。复核卡片和样片，说明各入口当前提供的能力。用户样片公开前须有素材权利与审核记录。 |
| `/video-effects/ai-angel-video-generator` | [200](https://www.framekoi.com/video-effects/ai-angel-video-generator) · sitemap | [200](https://www.framekoi.com/zh-CN/video-effects/ai-angel-video-generator) · sitemap | 保留教程 | 使用自有或有授权的非违规示例。固定模板或一键重跑若开放生成，也应逐任务走审核。 |
| `/video-effects/ai-french-kiss-video-generator` | [200](https://www.framekoi.com/video-effects/ai-french-kiss-video-generator) · sitemap | [200](https://www.framekoi.com/zh-CN/video-effects/ai-french-kiss-video-generator) · sitemap | 调整指南 | 候选改为含蓄、虚构成年角色的文字分镜。法式接吻页展示、目录改称浪漫场景分镜，审核时说明原 URL。 |
| `/video-effects/ai-mermaid-video` | [200](https://www.framekoi.com/video-effects/ai-mermaid-video) · sitemap | [200](https://www.framekoi.com/zh-CN/video-effects/ai-mermaid-video) · sitemap | 调整指南 | 候选使用原创虚构角色和通用文生入口，移除可能用于改动真人身体的首帧引导。 |
| `/video-effects/ai-muscle-video` | [200](https://www.framekoi.com/video-effects/ai-muscle-video) · sitemap | [200](https://www.framekoi.com/zh-CN/video-effects/ai-muscle-video) · sitemap | 调整指南 | 线上示例是虚构运动员，准备步骤却引导上传真人。候选改为虚构角色的力量动作分镜，进入通用文生。 |
| `/video-effects/earth-zoom-out` | [200](https://www.framekoi.com/video-effects/earth-zoom-out) · sitemap | [200](https://www.framekoi.com/zh-CN/video-effects/earth-zoom-out) · sitemap | 保留教程 | 使用自有或有授权的非违规示例。固定模板或一键重跑若开放生成，也应逐任务走审核。 |
| `/video-effects/lab` | [404](https://www.framekoi.com/video-effects/lab) | [404](https://www.framekoi.com/zh-CN/video-effects/lab) | 区分模板参数 | 裸路径返回 404。两个有效模板参数返回 200。核对入口保留完整参数，避免将裸 URL 提交索引。 |
| `/video-effects/lab?template_id=1200` | [200](https://www.framekoi.com/video-effects/lab?template_id=1200) | [200](https://www.framekoi.com/zh-CN/video-effects/lab?template_id=1200) | 保留教程 | 使用自有或有授权的非违规示例。固定模板或一键重跑若开放生成，也应逐任务走审核。 |
| `/video-effects/lab?template_id=508` | [200](https://www.framekoi.com/video-effects/lab?template_id=508) | [200](https://www.framekoi.com/zh-CN/video-effects/lab?template_id=508) | 保留教程 | 使用自有或有授权的非违规示例。固定模板或一键重跑若开放生成，也应逐任务走审核。 |
| `/video-to-video` | [200](https://www.framekoi.com/video-to-video) · sitemap | [200](https://www.framekoi.com/zh-CN/video-to-video) · sitemap | 保留指南 | 提供工作流参考。本地回放、音频或转制能力按实际入口标注。正式收费与专用工具开放均另行审核。 |
| `/virtual-makeup-try-on` | [200](https://www.framekoi.com/virtual-makeup-try-on) · sitemap | [200](https://www.framekoi.com/zh-CN/virtual-makeup-try-on) · sitemap | 保留教程与本机预览，云端暂缓 | 确认妆色或叠加预览保留原五官和脸型，复核是否有云端上传或改形。云端真人编辑及收费均不进入首批。 |
| `/what-makeup-suits-my-face-ai` | [200](https://www.framekoi.com/what-makeup-suits-my-face-ai) · sitemap | [200](https://www.framekoi.com/zh-CN/what-makeup-suits-my-face-ai) · sitemap | 保留教程与本机预览，云端暂缓 | 确认妆色或叠加预览保留原五官和脸型，复核是否有云端上传或改形。云端真人编辑及收费均不进入首批。 |

## 正式整改发布与 Creem 沙箱验证

正式域名已切换到 `dd7315123101b4195284cf21923b7deeae240ade`，Vercel 部署 `dpl_GBKDym8KtNWr6HX9RBSbKhJZCwFy`。健康接口确认项目 ID `prj_R5qo7SxNBBU9DAFuGnvivXasvTZj`。切换前后分别复验双语年龄变化页面、双语定价页、服务条款、内容审核政策和 108 个地址的站点地图。上一版部署 `dpl_3FvwpjjthgkCtEwTmjMR3z7z5URD` 可用于回退。公众结账和生成保持关闭。

Creem 沙箱使用具备商品、结账、客户、Customer Credits 和 Moderation 权限的专用密钥。旧测试密钥的权限拒绝可通过新密钥解决，账户分页使用官方 `limit` 参数。官方测试卡完成一次 $8 测试购买，订单为 `paid`，绑定客户的 `generation` 钱包余额从 9 升到 109。测试支付没有真实资金流动。

| 验证项 | 结果 |
| --- | --- |
| 沙箱审核 | 合成纸船提示词取得 `allow` 及审核 ID，响应与发起的提示词和任务标识一致。 |
| 沙箱钱包 | 生成钱包拒绝缺少审核 ID 的扣款，返回 `400 moderation_id_required`。 |
| 沙箱扣款 | 同一引用和幂等键重复扣款返回同一流水，只扣 4 积分，余额从 9 到 5。 |
| 沙箱冲正 | 重复冲正同一扣款返回同一冲正流水，余额回到 9。 |
| 沙箱测试结账 | 客户 ID、商品 ID 与订单一致。商品声明自动发放 100 积分并要求花费时携带审核 ID，测试购买后钱包余额变为 109。 |
| 正式权限 | 正式商品和积分钱包查询返回 200，正式审核返回 `200 allow`。正式环境只做合成数据探针。临时正式密钥已撤销，原密钥重放返回 401。 |
| 商户草稿 | 停在正式提交的确认页。后台的开始身份验证按钮说明需要先提交业务资料。审核声明仍待可用产品链路验证。 |
| 邮件 | Orca 回信监控继续按 30 分钟运行。北京时间 16:00 的 Inbox 和 Spam 检查均无匹配回信。 |

本轮新增 Creem 审核和积分客户端。Node 24 全量 1,588 项通过，123 项按环境条件跳过，类型检查和改动文件 ESLint 通过。客户端支持按客户归属读取生成钱包、审核提示词、用同一任务身份扣款和按原流水冲正。还需接入 FrameKoi 的用户会话、报价、任务存储、结账及 Webhook，才能从站点验证完整流程。

## 待接通的线上链路

1. 仅向两个普通 Grok 模式提供首发付费入口。服务端按归一化模型和模式限制创作请求。图片、真人编辑及其他视频能力保持各自已公布的预览或关闭状态。
2. 持久绑定经核验的站点账号、Creem Customer 与 `generation` 钱包。结账提交绑定的 `customer.id`。新商品由 Creem 发放积分，签名 Webhook 核对订单和争议状态，历史本地积分订单按原合同处理。
3. 报价绑定用户、规范参数及已封存文件的哈希。提示词审核拒绝、待复核或不可用时阻止任务和扣款。图生需对同一封存首帧执行适用的内容检查，确保上传权利声明和产品允许范围得到执行。
4. 在联系外部服务前落盘支付意图和任务 ID。重试沿用同一钱包、审核 ID 和扣款幂等键。扣款完成后才能提交模型。结果不明先恢复原流水或任务，确认失败后冲正原流水，并保留待核对的状态。生产数据迁移和降级路径先在隔离库验证。
5. 复用已创建的三个 Supabase 私有桶和既有通过 Linux x64 与 Vercel 探针的 FFmpeg 制品。当前只读复核确认目标项目健康且返回三个桶。仍需将存储和解码器接入正式处理路由，配置调度，并核定供应商费率和预算。上线受控候选后用实际站点入口验证双语图生与文生、审核拒绝、重复点击、恢复、失败冲正、购买发放和客服入口。验证通过后再确认商户审核声明，提交资料并按后台流程完成身份验证。正式收款以 Creem 批准为前提。

Vercel CLI 先前错误创建了一个空项目 `leiths-projects-c9172274/framekoi-video-seo`，项目 ID `prj_ICKfAktYFPR5cHwSqYgVoK02vV5P`。已核验该项目无部署，实际发布与域名仍使用原项目 `ai-makeup`。删除空项目需要由项目所有者确认。

## FrameKoi 支付与审核接入复验

首发服务端仅允许 `grok-imagine-video-1.5` 的普通图生、文生。图生首帧审核读取已封存的 JPEG 或 PNG 原字节，通过 AWS Rekognition 检查内容和人物，之后由 Creem 审核实际提交给模型的提示词。付款和任务各自保留稳定标识，真实扣款回执落库后才可能提交模型。

- 签名 Webhook 核对原结账尝试、客户、订单、钱包和 Creem 原始发放流水。普通订单按实付记账，符合全额折扣合同且发放已确认的零元订单允许无支付交易 ID。已覆盖合法签名替身订单的空字段和省略两种形态。真实沙箱已验证普通结账，零元订单尚无真实 Creem 回执。
- 结账前用媒体密钥重新核验同一个 Creem 客户，明确在结账发出前失败的尝试可从页面重新购买。退款或争议进入人工核对，并暂停对应钱包创建新任务，等待对账确认。
- 已在隔离 PostgreSQL 复验同一任务只写一次、旧执行器和错模式执行器均不能认领付费任务、扣款前写提交意图被拒、确定失败只冲正原 Creem 流水。清理已结算作品时保留最小账务凭证，包含关联标识、积分和结算状态。模型回执不明时沿用原任务，人工确认失败进入原流水冲正。
- 真实沙箱只读复验既有订单的原发放流水与既有任务扣款，未知扣款引用返回空列表。合成处理器复验扣款回执丢失后关停，继续查原引用和安排冲正，无第二次扣款或模型提交。现有支付和审核记录来自隔离与沙箱环境。
- Node 24 全量 1,667 项通过，95 项按环境跳过。本地生产构建、类型检查、改动文件 ESLint 与差异检查通过。

北京时间约 20:25 复读 `www.framekoi.com/api/health` 仍为 `dd7315123101b4195284cf21923b7deeae240ade`。Vercel 原项目生产变量中仍缺正式 Creem 钱包与审核配置、媒体执行和审核配置。正式申请后台显示「提交审核」确认页，四项声明均未勾选，站点尚无可核验的生产审核生成链路。

| 正式站点复验的必要条件 | 当前观察 |
| --- | --- |
| Creem 正式审核、钱包、商品和 Webhook | 临时正式密钥的权限已证明并已撤销。生产无专用密钥、对应商品或 Webhook 配置。 |
| 首帧审核和后台执行 | 正式无 Rekognition 凭据、执行器配置与持久唤醒证据。截至本轮观察 AWS、Inngest 和 Cloudflare 控制台要求登录。 |
| 媒体运行与供应商费用 | 三个私有桶已存在，Linux 解码制品有先前候选验证。正式路由尚未装载该制品，媒体供应商账号、正式费率上界和日预算仍待实证。 |
| 申请状态 | 业务资料保留在 Creem 的提审确认页，尚未提交。提交后才可开始身份验证。 |

[Creem AI 商户提审清单](https://docs.creem.io/merchant-of-record/account-reviews/ai-wrapper-compliance#before-you-request-review-or-re-review) · [Creem 商户审核及全额折扣说明](https://docs.creem.io/merchant-of-record/account-reviews)

### 受保护 Vercel 候选

发布源码提交 `733eb15447280d50df8e960cdbde456b73b4554f` 已通过 Vercel 生产构建。原项目部署 `dpl_HXx92xH1b4t9Qhd33CHyi1PSg6j7` 为 `READY`，经 Vercel 身份认证访问的健康接口与项目、源码提交一致。十项 HTTP 检查覆盖英中定价、图生、文生、条款、内容审核政策、健康接口与 108 地址的站点地图。候选和正式域名均显示购买未开放。正式域名回读仍为 `dd7315123101b4195284cf21923b7deeae240ade`。本轮未切换正式域名或应用生产数据迁移。收尾的生产库只读复查两次遇到 `ENOTFOUND`，调度和迁移状态引用本轮较早的成功只读记录。

Creem 草稿仍为提审确认页。Orca 的 Creem 回信监控已启用，最近一次检查在北京时间 20:00，Inbox 与 Spam 均无匹配邮件。

[Vercel 受保护候选](https://vercel.com/leiths-projects-c9172274/ai-makeup/HXx92xH1b4t9Qhd33CHyi1PSg6j7)

## 11 月 27 日正式接入与复验

`www.framekoi.com` 已切换到源码 `332b6aba81d1c7175c7fa4caad0959c00860f9c0`、Vercel 部署 `dpl_8dx5jXfyu4zuNmV5G1XvDu74gGma`。上一正式部署为 `dpl_GBKDym8KtNWr6HX9RBSbKhJZCwFy`。切换前后核对了健康接口、双语定价、图生和文生、条款和审核政策及 108 个站点地图地址，正式切换后也复核了首页与隐私政策。正式购买状态为 `available:false`，双语定价按钮保持禁用。 [Vercel 正式部署](https://vercel.com/leiths-projects-c9172274/ai-makeup/8dx5jXfyu4zuNmV5G1XvDu74gGma)

- 使用生产共享池的 5432 会话连接和严格 TLS 运行仓库迁移入口。结构与日志预检确认只缺 `0005_creem_video_wallet`，应用后再读结构契约，六条迁移全数一致且无待执行项。
- 已配置正式 Creem 媒体密钥和独立结账密钥。合成纸船提示词的正式 Moderation API 返回 `200 allow`，钱包只读探测返回 `200`。使用正式结账密钥从 Creem API 回读 `prod_6JXS5N5wasJN2AC2Su45vy`，模式 `prod`，一次性 8 美元，自动发放 100 生成积分且消费要求审核 ID。
- 正式 Webhook `wh_5oKQLBnw26DqBNrHhYFTke` 已启用。目标为 `https://www.framekoi.com/api/webhooks/creem`，订阅 `checkout.completed`、`refund.created` 和 `dispute.created`。受保护候选和正式域名的签名检查都返回无签名 `401`、合法签名 `200`。合法探针为应用忽略的合成事件，未触发账务写入。正式结账与平台真实订单投递留待商户审核链路验收。
- Creem 沙箱真实 Chromium 已完成限定于测试商品的一次性 100% 折扣结账。收据显示订单金额 800 美分、折扣 800 美分、实付和应付均为 0，结账 `completed`、订单 `paid`，钱包确认该订单自动发放 100 积分。此次实际订单含交易标识，省略或为空的事件形态仍以签名替身覆盖。
- 已在 Vercel 保存同 Supabase 项目的存储服务凭据及现有 RouterTeam Creative Center 凭据。三个私有桶用同一服务角色回读，限制为 8、8、45 MiB。RouterTeam `/config` 返回 Grok Imagine Video 1.5 按秒计费，480p 单价 0.18 美元、账户倍率 3，当前 1 秒规格的核算值为 0.54 美元。此处是配置回读，没有新增模型调用或真实结算验证。
- FFmpeg 和 FFprobe 的哈希及 `0755` 模式与先前 Linux x64 和 Vercel 探针一致，两个媒体路由的 Next 追踪与 Vercel 函数文件映射均含这两个文件。本机预构建的函数架构为 ARM64，实际部署改由 Vercel 云端从源码构建。本轮通过部署健康与页面检查，实际业务路由中的视频解码随生成履约验收复验。

Creem 草稿已切回实时模式并保留在确认页，四条声明均未勾选。AWS 控制台停在登录页，Inngest 控制台也要求登录。首帧 Rekognition 和持久调度尚未接通，正式域名仍缺图生和文生的完整审核、结算、生成及恢复证据。Orca Creem 邮件监控已运行到北京时间 10:30，未发现匹配邮件。 [Creem 提审条件](https://docs.creem.io/merchant-of-record/account-reviews/ai-wrapper-compliance#before-you-request-review-or-re-review)

## 11 月 28 日现有服务复核

用户说明从未登录 AWS 和 Inngest。Inngest 是现有后台执行的可选方案。Vercel Queues 的 Beta 支持各套餐，具备持久消息、延时和重试。若沿用已有数据库执行步骤，Supabase Cron 也是候选。生产库严格 TLS 只读复查显示 `pg_cron` 1.6.4 与 `pg_net` 0.20.0 可安装、目前均未启用，`cron.use_background_workers=off`。因此两条调度路径都尚未通过目标环境验收。 [Vercel Queues](https://vercel.com/docs/queues) · [Supabase Cron](https://supabase.com/docs/guides/cron)

此前对原 Vercel 团队的实查记录为 Hobby。本轮 CLI 查询超时，未取得新的套餐结果。Vercel 当前条款限定 Hobby 为个人或非商业使用。若团队仍为 Hobby，正式收费前需将托管切换到允许商业使用的套餐或环境。 [Vercel 条款](https://vercel.com/legal/terms) · [Vercel Pro 价格](https://vercel.com/docs/plans/pro-plan#platform-fee)

图生仍需对封存首帧核验内容和人物，现有实现依赖 Rekognition。Creem Moderation API 处理文字提示词，覆盖文生和图生的提示词审核。若缺少满足同等合同的首帧服务，仅文生首发涉及提审范围调整，需同步调整页面与申请材料并完成正式环境验收。正式购买接口复查为 `available:false`，申请仍为草稿。 [Creem Moderation API](https://docs.creem.io/features/moderation)

## 11 月 30 日正式站验收

正式域名健康回执为 `ready`，源码仍为 `332b6aba81d1c7175c7fa4caad0959c00860f9c0`。英中图生与文生的四个规范工具入口均为 200。使用同一 Supabase 项目创建已确认的临时合成账号，建立真实会话，无邮件发送。正式 `/api/account/session` 返回 200 且账号归属匹配。下面是从正式域名得到的结果。

| 验收项 | 结果 |
| --- | --- |
| 后台执行 | `POST /api/internal/media/step` 返回 `503 media_step_unconfigured`。严格 TLS 只读回查确认生产媒体任务表存在，`pg_cron` 与 `pg_net` 均未安装，也没有作业表或请求队列。本轮 Vercel 管理 API 连接超时，无法回读当前套餐或配置候选执行器。 |
| 登录后生成 | `/api/media/capabilities` 返回 503，所有模式关闭。文生与图生报价均返回 `503 media_pricing_unavailable`，未取得报价或创建任务。 |
| 任务查询与结账 | 登录后查询合成的不存在任务 ID 返回 404。登录后和匿名结账状态均为 `available:false`。 |
| 临时账号 | 删除返回 200，复查返回 404。测试未调用结账、模型提交或生成积分扣款。 |

Node 24 定向回归 137 项、真实 FFmpeg 与数据库连接生命周期 19 项、独立 PostgreSQL 17.11 迁移和 Creem 扣款及原扣款冲正 29 项通过。另有 49 项媒体 SQL 用例要求原 Orca 隔离库配置，本轮未启用。临时 PostgreSQL 容器已清理。本地结果覆盖替身供应商的原 ID 恢复及并发控制。正式站验收停在后台执行和报价，尚无生产模型输出、原 ID 恢复或扣款冲正回执。正式域名、生产配置和 Creem 申请提交状态未变更。

### 后台执行与正式域名复验

Vercel 管理访问已恢复，团队 `leiths-projects-c9172274` 仍为 Hobby，项目为 `ai-makeup`。确认 `www.framekoi.com` 是已核验自有域名，`framekoi.com` 转向该域名。发布前正式部署为 `dpl_8dx5jXfyu4zuNmV5G1XvDu74gGma`。

- 生产库的限量 `pg_cron` 和 `pg_net` 探针向旧正式路由送达一次匿名 POST，得到预期 `503 media_step_unconfigured`。探针停用后按名称取消，扩展和临时表已删除。另一次回滚测试发现 `anon`、`authenticated`、`service_role` 默认都能读取 `net.http_request_queue`，现有角色尝试撤销后权限仍在，因此未用该队列传递认证头。
- Vercel 受保护候选 `dpl_C7xA5cqFrpwkVnnaZusrPWQVwBNQ` 复现零字节 POST 返回 400，固定 `{}` 返回 200。复现测试先失败，随后最小修复允许零字节流以及严格的 `{}`，保留查询字段及其他正文拒绝。Node 24 定向 41 项、类型检查、改动文件 ESLint 和差异检查通过。修复提交为 `d487e3343586307f10ef0ee5032d7ea61b4b03fa`。
- 修复候选 `dpl_ANQxw6VgCQD5BrP2DRpzZW16EHPL` 证明匿名部署受保护，缺少及错误密钥为 401，查询字段与额外 JSON 字段为 400，合法零字节和固定 `{}` 均返回 `200 {"processed":false}`。同一候选已切换到正式域名，健康回执对应修复提交。正式域名缺少及错误密钥为 401，带参为 400，两种合法正文均为空扫描 200。购买状态为 `available:false`，匿名生成能力查询为 401，英中图生和文生的四个 `/tools/` 规范入口均为 200。
- 生产 Supabase 用私有 schema 中的 `http` 扩展完成两次受控测试，分别调用受保护候选和 `www.framekoi.com`。`anon`、`authenticated`、`service_role` 均无该 schema 和凭据表读取权限。正式请求于北京时间 12:02:01 返回 `200 {"processed":false}`。探针最多发送一次，作业、扩展和私有 schema 已清理，清理后正式媒体表仍为 0 条。该结果只证明已认证定时唤醒和数据库空扫描。
- 同项目的临时受保护队列候选 `dpl_d9CvUNWTsnbuuQQT3Z6QZmvjPXci` 以 OIDC 发布一条合成消息，私有消费者的外部 HTTP 请求返回 404。实际日志显示同一消息在北京时间 11:28:28 首次处理故意失败，11:28:34 第二次处理成功确认。队列使用一条合成消息。该临时部署与首轮空扫描候选均按部署 ID 清理，发布前的旧正式部署保留作为回退。Vercel Queues 按部署分区，长期接入还需为跨部署和漏发后的待处理任务规定补扫。 [队列部署与重试](https://vercel.com/docs/queues/concepts#deployments-and-versioning)

真实文生和图生尚无正式站报价、Creem 审核关联扣减、后台成片、原 ID 恢复及明确失败冲正回执。已确认正式 Creem 审核和 RouterTeam 凭据存在，但未启用生成运行和报价配置。图生首帧审核尚无可用 Rekognition 配置。旧供应商试跑的最终结算额仍缺可核对回执，新一轮真实生成需核定可用的费用上限。持续调度仍须用有任务的受控样本复验。公众购买仍关闭，Creem 按原要求保留申请草稿，正式审核前完成线上审核及交付验证，商业开放还需合适的 Vercel 托管套餐。 [Creem 提审要求](https://docs.creem.io/merchant-of-record/account-reviews/ai-wrapper-compliance#before-you-request-review-or-re-review) · [Vercel Hobby](https://vercel.com/docs/plans/hobby)

### 正式站后台有任务复验与钱包权限核对

| 验收项 | 实测结果 |
| --- | --- |
| 正式后台领取及推进 | 北京时间 12:23，生产 Supabase Cron 使用私有 HTTP 扩展向正式域名发送一次认证请求。合成任务从 `submitting` 推进到 `reconciling / media_manual_review_required`，保留原提交标识、释放租约，并且只写入一条 `automatic_query_paused` 事件。该分支返回 `200 {"processed":false}`，实际推进由数据库前后状态及事件证明。再次唤醒未增加事件。没有模型调用或钱包交易。Cron 作业、扩展、私有 schema、合成任务及账号均已清理，生产媒体任务表回到 0 条。 |
| 正式提示词审核 | 同项目的受保护候选 `dpl_FM1Zv6waQEyHRBC73sxtiYeskPzy` 经应用适配器调用正式 Creem，良性合成文本返回 `allow`，受限对照返回 `deny`，均为 HTTP 200。正式钱包列表及 RouterTeam `/config` 读取也返回 200。审核两次的费用共 0.0006 美元。 |
| 正式客户和钱包 | 受保护候选 `dpl_E3yxfpcSG9hz3qeoxnNj8MDb9mP7` 使用媒体密钥先通过提示词审核，随后 `POST /v1/customers` 返回 403。Vercel 请求 ID 为 `hnd1::iad1::4hdq2-1796012269440-06cec788c7ae`。未创建客户、钱包或交易。 |
| 既有结账密钥对照 | 受保护候选 `dpl_DiUMMk7ctAdJpCEbi3prypxBApzk` 以媒体密钥读取结账商品时返回 403，未走到同店比对的第二次读取及备用密钥写入。Vercel 请求 ID 为 `hnd1::iad1::wdl89-1796012894309-31d33e6aa3a2`。结果只证明媒体密钥无法读取该商品，结账密钥对客户和钱包的写权限仍待核对。 |
| 清理与当前发布 | 上述三个诊断候选已按部署 ID 删除，回读均已不可用。正式站健康回执仍为 `d487e3343586307f10ef0ee5032d7ea61b4b03fa`，发布前回退部署保持可用。 |

受控正式验收已加入限时账号门禁，覆盖能力、报价、创建及首帧上传，保留原任务查询和经签名的请求重放。该代码在工作树通过验证，尚未切换正式域名。两组共 83 项 Node 24 定向测试通过，类型、改动文件 ESLint 和差异检查通过。

文生和图生真实验收仍待 Creem 核清正式客户及钱包所需权限。Creem 后台浏览器目前由用户持有。图生还需配置可用的首帧审核服务。RouterTeam 480p 一秒的估算费用为 0.54 美元。使用既有凭据只读复核，`/config` 返回 200 及余额字段，未提供其币种或验收上限。原图片任务返回 `cost=0.0475`，币种和倍率语义仍不明确，原视频任务查询返回 404。两项都无法证明旧试跑的最终结算，本轮未发起新的模型任务。具备依赖后，使用独立验收账号完成两种模式的审核拒绝零扣、通过后单次扣分和提交、关页后台成片、原 ID 恢复及明确失败冲正，再完成 Creem 提审。 [Creem 客户与积分钱包接入](https://docs.creem.io/merchant-of-record/account-reviews/gen-ai-technical-integration-guide)

### 正式 Creem 客户和积分钱包通过复验

北京时间 12:58，两把生产密钥完成独立只读对照。结账密钥读取正式商品为 200、读取积分钱包为 403。媒体密钥读取该商品为 403、读取积分钱包为 200。两把密钥以同一合成邮箱查询客户，均返回 404。此前以媒体密钥读取商品作为开户前置检查，跨越了密钥的权限分工，已改用新建客户身份验证同一商户。只读候选请求 ID 为 `hnd1::iad1::hwp4f-1796014709651-cc2973097a3f`。

北京时间 13:16，受保护候选 `dpl_9Wf5qfgRjRUZ5y4nGSf1gFHGGsv3` 只发送一次真实探针，Vercel 请求 ID 为 `hnd1::iad1::9pvh2-1796015786084-25149d325630`。

1. 结账密钥创建合成客户返回 200。媒体密钥回读同一客户，应用适配器核对正式模式和原外部账号标识通过。
2. 媒体密钥创建 `generation` 钱包返回 201，余额为 1。提示词审核返回 200，应用使用同一审核结果 ID 扣款返回 201，以原任务引用唯一查回原扣款，回读余额为 0。
3. 同一适配器按原扣款 ID 冲正返回 201，回读余额恢复为 1。Creem 冻结合成钱包返回 200，保留合成账务证据。期间没有结账收款或提交模型任务。

两份临时候选与一次性探针密钥已清理。只读核对生产数据库没有媒体任务或正式 Creem 客户绑定。正式站健康回执仍为 `d487e3343586307f10ef0ee5032d7ea61b4b03fa`。正式环境变量清单仍未发现首帧审核配置，报价及运行配置也仍关闭。以上关闭了正式 Creem 客户及钱包权限阻断。剩余验证为从正式域名在限时验收账号下走完整交付、图生首帧审核，以及实际模型费用核对和持续调度。商户申请仍待完成正式站验收后提交。

### 11 月 30 日正式站文生视频验收与提交回执超时修复

| 验收项 | 实测结果 |
| --- | --- |
| 受控正式入口 | 受保护候选 `dpl_FXV9Edp743KC4PMT8d7Gt2s4Lrsw` 校验后切到正式域名，构建版本为 `15f3d4e`。固定 FFmpeg 和 ffprobe 随十个相关路由打包。只有限时验收账号可取得文生 1 积分报价。普通登录账号能力和报价均返回 503，购买保持关闭。 |
| 审核与创建 | 正式站拒绝对照返回 `422 media_prompt_blocked`，没有任务 ID，钱包保持 1 积分。随后在正式网页提交一次良性合成文生请求，创建一条任务并写入正式审核 ID。 |
| 关页后执行 | 浏览器关闭后，生产 Supabase Cron 使用私有 HTTP 扩展唤醒正式站八次，各返回 200 并处理一条任务。数据库只有一次扣分和一次提交意图，正式 Creem 验收钱包余额从 1 降为 0。限时 Cron、扩展和私有 schema 已移除，留存起止状态和唤醒记录。 |
| 原供应商任务 | 提交意图写入约 10.8 秒后，应用转为 `provider_unknown`，供应商随后登记任务。通过同账户已有创作凭据只读核对 RouterTeam 视频历史，找到一条与模型、完整提示词和时间吻合的记录。历史详情与按原 ID 查询均为 200，原 ID 查询返回 `completed`。历史账单字段为 `cost=0.171`，币种及换算口径待确认。生产媒体密钥为敏感变量，未从本地解密取值。 |
| 成片 | 从供应商结果地址下载的 MP4 为 854,266 字节。正式发布使用的同版本 Linux FFmpeg 与应用校验器在隔离环境中逐帧解码通过，H.264、848×480、25 帧、1,042 毫秒，6 个解码进程均正常回收。成片仍待关联站内原任务并写入私有存储。 |
| 修复与正式发布 | `4c259b9` 将视频 POST 的首字节和总等待上限分别设为 45 秒和 55 秒。延迟回执测试先复现故障，修复后通过。Node 24 定向 37 项与补充回归 47 项通过，类型检查、改动文件 ESLint、Vercel 生产构建通过。关闭态 `dpl_H7QiLAekY6zBD3YjP1aA6pNXTWSb` 已切至正式域名，健康和域名别名回读一致。支付状态 `available:false`，验收账户生成能力返回 503。修复后未再发送模型任务。 |
| 原 ID 恢复 | 验收账号查询原任务返回 200，任务仍为 `reconciling / reserved`，无站内成片，普通账号查询为 404。已准备含版本和证据摘要的 `bind_original` 操作。该次正式验收时 CLI 只有只读能力，人工写入要求可信操作员及两名独立审批人。原任务、唯一扣款和验收钱包保留待结案。 |

图生的正式首帧审核仍缺可用的 Rekognition 配置。待以生产授权身份关联原文生任务、归档成片并验证作品页恢复，再验图生封存首帧审核、真实出片、正式任务失败冲正与长期开启的调度。当前未提交 Creem 商户申请，公开付费关闭。

### 原任务签名恢复操作

运维 CLI 已接入现有恢复事务。`--task UUID` 查询状态与版本。写入由受控运维环境执行，该环境持有数据库连接和登记公钥，签署人分别持有自己的 Ed25519 私钥。生产、预览和隔离环境使用各自的签名作用域和公钥配置。

1. 运维管理员在受控环境配置 `MEDIA_OPERATION_TRUSTED_SIGNERS`。配置为 `{"scope":"环境标识","signers":[{"subject":"人员标识","publicKey":"SPKI DER 的无填充 base64url","roles":["media_reconcile"]}]}`。操作员使用 `media_reconcile`，两名独立审批人各使用 `media_approve`。确认失败并进入原扣款冲正的操作员还需 `media_settlement`。人员标识与公钥均须唯一，信任配置由掌握运行环境的管理员登记。
2. 从 `--task` 取得当前任务版本，核查供应商原 ID、任务模式、完整提示词摘要、结果和证据文件。生成操作 JSON，当次证据文件的 SHA-256 填入 `evidenceSha256`。本次受控文生已封存对应 `bind_original` 操作与证据。超过原先 24 小时窗口的任务仍停在人工核对，不延长自动查询期限。
3. 各人核对同一操作和证据后，执行 `npx tsx scripts/media-task-reconcile.ts --signing-payload <环境标识> <操作文件>` 生成签署字节。使用 Ed25519 对完整输出签名，保留末尾换行。无填充 base64url 签名写入 `{"operator":{"subject":"操作员","signature":"签名"},"approvals":[{"subject":"审批人一","signature":"签名"},{"subject":"审批人二","signature":"签名"}]}`。私钥由各签署人分别保管。
4. 在管理员配置的运维环境执行 `npx tsx scripts/media-task-reconcile.ts --write --operation <操作文件> --approvals <签名文件> --evidence <证据文件>`。证据摘要、环境作用域、人员角色、签名、任务版本和原租约共同校验，通过后写入审计事件。相同操作重放返回 `replayed:true`。原 ID 成功关联后，用后台原任务路径查询供应商和存入私有结果，再从正式站核对作品播放、归属和结算。

Node 24 的 16 项签名和操作回归通过。在隔离 PostgreSQL 17.11 应用仓库迁移后，用真实 CLI 和恢复事务验证原 ID 绑定成功、只查询和结算一次、跨账号查询拒绝，以及明确失败时只冲正原扣款一次。缺少信任配置、只提供一名审批人或证据字节被改动均被拒绝。供应商、钱包及实际对象存储在此轮使用替身。隔离库和合成密钥已清理，生产操作员及两名审批人尚未登记。

### 生产 Supabase 定时唤醒复验

11 月 30 日使用 Supabase 管理 API 回读组织套餐为 Free，生产实例为 `ACTIVE_HEALTHY`，SQL 为 PostgreSQL 17.6。Vercel 管理 API 回读为 Hobby，项目启用 Fluid Compute，默认函数区域为 `iad1`。当前验收不涉及购买或升档。免费数据库的可用性和商用托管仍须在开放前确认。 [Supabase 可用性说明](https://supabase.com/docs/guides/platform/going-into-prod#availability) · [Vercel Hobby](https://vercel.com/docs/plans/hobby)

生产试验以无密码、非超级用户、无建库或建角色权、无 RLS 绕过权的专用 `LOGIN` 角色托管限时 `pg_cron` 作业。HTTP 扩展与凭据在私有 schema，作业身份只获入口 schema 的 `USAGE` 与固定函数的 `EXECUTE`。回查 `anon`、`authenticated`、`service_role` 和专用角色均无法使用私有 schema 或读取凭据表。托管扩展保有底层 HTTP 函数默认执行 ACL，实际访问由私有 schema 的 `USAGE` 边界阻断。未改动共享 Vault 或默认权限。

同一作业的两轮分钟调度均成功。第一轮确认空扫不发 HTTP，第二轮由专用角色发出固定 POST，正式路由返回预期的 `503 media_step_unconfigured`。按原作业名清理后，作业、临时角色、schema 和新增扩展均已删除，生产媒体任务列表、状态和版本指纹与探针前一致。原始脱敏回执在本地 `.vercel/framekoi-cron-role-probe.receipt.json`。

固定步骤的安装 SQL 位于 `scripts/media-step-cron.sql`。以独立回滚事务在真实生产数据库重放，确认安装阶段无作业，缺少设置、支付环境模式不匹配和过期设置均不发 HTTP。现有到期任务匹配时，入口按固定 URL 发一次 POST 并得到预期关闭态 503。回滚后角色、扩展、schema 和媒体任务指纹已回读一致。原始脱敏回执在 `.vercel/framekoi-cron-install-check.receipt.json`。

正式启用时由部署管理员校验正式域名与目标发布匹配，生成专用随机 Bearer，通过受控配置同时写入 Vercel `MEDIA_STEP_SECRET` 和 `framekoi_media_cron_private.config`，数据库侧使用参数化写入。配置中的支付环境与发布保持一致，数据库到期时间取发布中执行和调度审批的较早期限。安装后由数据库管理员在单事务中切换到专用角色并登记固定作业，作业命令不含凭据。轮换时先暂停作业，更新两端凭据并验证旧值拒绝和新值可用，再启用作业。

```sql
BEGIN;
SET LOCAL ROLE framekoi_media_cron;
SELECT cron.schedule(
  'framekoi-media-step-v1', '*/2 * * * *',
  'SELECT framekoi_media_cron_entry.wake()'
);
COMMIT;
```

验收时保留每次运行的状态和时长，核对免认证请求被拒、空扫、到期任务、旧凭据拒绝和进程故障后一轮重扫。定期按此作业 ID 清理逾七天的运行历史，每批最多 1,000 行。停用先关新建，再按该名称取消作业，确认无活动执行后关闭 step 并撤销凭据。原任务和账务历史继续保留。此轮验证使用关闭态正式路由和一次性凭据，持续作业和正式凭据仍未启用，端到端成功回执待开始结算的真实任务复验。

### 超过自动查询期限后的已完成结果恢复

`recover_completed` 使用相同的操作员、两名审批人、证据摘要和签署格式。管理员在具备生产数据库及原供应商读取配置的受控环境执行恢复命令，使用 `NODE_ENV=production` 让仓库客户端执行正式数据库 TLS 校验。命令只接受原 ID，不接收调用者传入的结果地址。应用适配器按原账户、模型和 ID 发 GET，确认状态为完成且结果地址符合已配置的允许域名后，才把原 ID 和定位写入原任务。网络请求结束后，数据库事务再次核验状态版本与租约。原提交时钟保留，后台按现有路径下载、解码、存入私有桶并结算。

同一已写入操作可重放。供应商尚未完成、返回不同 ID 或操作期间版本改变均保留待核状态。该命令也能为同一已绑定原 ID 更新超龄任务的过期结果定位。仅绑定 ID 的 `bind_original` 仍遵循原自动查询期限。

隔离 PostgreSQL 17.11 的复验覆盖 25 小时旧任务、非完成回执、错误原 ID、并发版本改变、幂等重放、私有结果存储调用、一次结算及跨账户隔离。正式数据库只读回查仍为版本 18、无已绑定 ID、无站内结果。使用同一应用适配器复查原供应商 ID，首轮返回未知，复跑返回已完成。已生成本地待签的 `framekoi-formal-video-completed-proposal.local.json` 和配对证据，生产仍待独立签署人配置及执行。该轮没有新的模型提交或扣分。

### 供应商双栈成片下载修复

原任务的完成回执指向 `img.cxlsky.cn`。该域名现场返回五个 A 和两个 AAAA 记录。两个普通 HTTPS 对照均下载到 854,266 字节，应用下载器因拒绝任何 AAAA 记录返回 `media_transport_rejected`。

下载器验证所有 A 及 AAAA 地址，只给公网 IPv4 签发固定连接地址，按原域名验证 TLS。私网、IPv4 映射、保留 IPv6 和仅 IPv6 的下载地址均拒绝。供应商 API 请求仍使用原有地址规则。双栈测试先复现失败，再与下载、传输和视频供应商共 24 项回归一同通过。修复后的应用只读下载取回原成片，MIME 和 854,266 字节均符合预期，SHA-256 与归档一致。全量媒体持久化 50 项在隔离 PostgreSQL 17.11 通过。没有对正式任务写入或扣款。

提交 `c4d4bd8` 的关闭态候选 `dpl_8kpcS2WaXHGa4S9BpARaZM7MV6nA` 完成 Vercel Production 构建并通过保护域名复验，随后切至正式域名。版本健康、四个双语工具入口 200、原账号查询原任务 200、对照账号 404。付费 `available:false`，生成能力与后台唤醒保持关闭。原任务仍为 `reconciling / reserved`，站内成片尚未登记。

用受控生产项目存储凭据把同一成片写到正式私有结果桶中的随机临时路径。现有应用适配器的第二次不可变写入和服务端读回通过。匿名公开路径被拒，签名路径的区间播放返回 `206`，全文件返回 `200 video/mp4` 且逐字节一致。临时对象已删除并经服务端再次读取证实不可用。本轮未关联任何任务、用户或钱包。生产环境变量元数据复查仍无签署人配置或 Rekognition 配置。

### 缺少原供应商 ID 时保留待签版本

正式文生任务的原提交已受理，但应用未收到 ID。旧定时步骤会反复领取同一行。由于缺少原 ID，无法发供应商查询，每次领取仍增加版本，并使基于该版本签署的恢复操作失效。

新任务进入 `reconciling / submission / provider_unknown` 且没有原 ID 或成片定位时，保留待核状态并清空自动唤醒时间。新旧两种任务行均会被定时唤醒、批量领取和重复单任务通知跳过。签名绑定原 ID 后恢复原 ID 查询，已存在原 ID 的查询故障仍能重试。现有扣款、预算预留、原提交和恢复权限照常保留。

回归先复现未知任务仍有下一次唤醒时间。修复后隔离 PostgreSQL 17.11 媒体持久化 51 项和定向测试 36 项通过，类型、定向 ESLint 及差异检查通过。生产数据库回滚试验验证了当前旧状态不唤醒，已绑定 ID 的事务内对照仍能触达关闭态路由，回滚后任务和安装对象指纹一致。核验期间未调用模型或写入钱包。

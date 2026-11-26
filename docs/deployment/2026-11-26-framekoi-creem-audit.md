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

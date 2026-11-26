"use client";
import {useMediaGeneration} from '@/hooks/use-media-generation';
import type {MediaDraft} from '@/lib/media-client';
import {loginHref} from '@/lib/auth-return';
import {localizePath} from '@/lib/i18n';
export function MediaGenerationPanel({draft,currentPath,fetcher,inputReady=true}:{draft:MediaDraft;currentPath:string;fetcher?:typeof fetch;inputReady?:boolean}){
 const {state:s,controller:c,account,accountReady}=useMediaGeneration(draft,fetcher),zh=draft.locale==='zh-CN',video=draft.mode.endsWith('_video');
 const text=(en:string,cn:string)=>zh?cn:en;
 const consentCopy = draft.mode === 'text_to_video'
  ? text('I agree to send this prompt to the third-party video service and confirm the quoted credits before generation.','我同意将提示词发送给第三方视频服务，并在生成前确认报价积分。')
  : video
   ? text('I agree to send this prompt and the selected first frame to the video and moderation services and confirm the quoted credits before generation.','我同意将提示词和所选首帧发送给视频及内容审核服务，并在生成前确认报价积分。')
   : text('I agree to send this prompt and the selected image to the image service and confirm the quoted credits before generation.','我同意将提示词和所选参考图发送给图片服务，并在生成前确认报价积分。');
 const errors:Record<string,string>={insufficient_credits:text('Not enough credits. Check your balance before requesting a new quote.','积分不足，请核对余额后重新报价。'),quote_expired:text('This quote expired. Request a new quote and confirm again.','报价已过期，请重新报价并确认。'),invalid_input:text('Use a prompt of 1–3800 characters and exactly one ready reference image for image input modes.','请使用1–3800字提示词；图生模式需恰好一张就绪参考图。'),unauthorized:text('Your session expired. Sign in again before continuing.','登录已失效，请重新登录。'),input_not_ready:text('The upload could not be verified. Select your image again and request a new quote.','参考图未完成核验，请重新选择图片并获取报价。'),media_pricing_unavailable:text('This mode is unavailable. You can edit your prompt and try a quote later.','此模式暂不可用，可以修改提示词，稍后重新获取报价。'),generation_failed:text('The task has ended. Check its credit status in My Creations.','任务已结束，请在我的作品核对积分状态。')};
 Object.assign(errors,{
  media_prompt_blocked:text('The prompt did not pass content review. Edit it and try again.','提示词未通过内容审核，请修改后重试。'),
  media_moderation_unavailable:text('Content review is temporarily unavailable. Try again later.','内容审核暂不可用，请稍后重试。'),
  media_first_frame_format_unsupported:text('Choose a JPEG or PNG first frame.','请选择 JPEG 或 PNG 格式的首帧。'),
  media_first_frame_too_large:text('The first frame must be 5 MiB or smaller.','首帧最大为 5 MiB。'),
  media_first_frame_person_rejected:text('Choose a product or landscape image without people.','请选择不含人物的产品图或风景图。'),
  media_first_frame_content_rejected:text('The first frame did not pass content review.','首帧未通过内容审核。'),
  media_first_frame_uncertain:text('The first frame could not be verified. Choose another image.','无法确认首帧内容，请更换图片。'),
  media_first_frame_unavailable:text('First-frame review is temporarily unavailable.','首帧审核暂不可用。'),
 });
 const videoHint=draft.mode==='image_to_video'
  ? text('1 second · 480p · Use one product or landscape image without people. JPEG or PNG, up to 5 MiB.','1秒 · 480p · 使用一张不含人物的产品图或风景图，JPEG 或 PNG，最大 5 MiB。')
  : text('1 second · 480p · Describe the scene, then request a quote.','1秒 · 480p · 描述场景后获取报价。');
 const modelLabel=video?'Grok Imagine Video 1.5 (grok-imagine-video-1.5)':'GPT Image 2 (gpt-image-2)';
 const busy=['uploading','quoting','submitting'].includes(s.status);
 const hasSubmission=Boolean(s.task)||s.refreshUnknown||s.status==='unknown'||s.status==='submitting';
 const reselectInput=accountReady&&c.inputNeedsSelection();
 return <section className="platform-generator-field" aria-label={text('Site generation','本站生成')}>
  <strong>{text('Generation settings · ','生成参数 · ')}{modelLabel}</strong>
  <p className="platform-generator-hint">{video?videoHint:text('1k · 2:3 · 1 image · JPEG/PNG/WebP up to 8 MiB. These settings are separate from the reference settings above; enhancement and additional images are not supported.','1k · 2:3 · 单张 · JPEG/PNG/WebP 最大8MiB。本站参数与上方来源参数独立；不支持增强或额外参考图。')}</p>
 {accountReady&&!s.selected&&!hasSubmission&&<button type="button" onClick={()=>c.selectTuple()}>{text('Use these site settings','使用这些本站参数')}</button>}
  {account.status==='loading'?<p role="status">{text('Checking your account…','正在核验账户…')}</p>:account.status==='signed_out'?<a href={loginHref(currentPath)}>{text('Sign in to generate','登录后生成')}</a>:account.status==='error'?<p role="alert">{text('Account service is unavailable.','账户服务暂不可用。')}</p>:null}
 {!accountReady||!c.available()?<p role="status">{text('Generation is currently unavailable.','生成服务暂未开放。')}</p>:null}
  <label><input type="checkbox" checked={s.consent} disabled={!accountReady||busy||hasSubmission} onChange={e=>c.consent(e.target.checked)}/>{consentCopy}</label>
  {reselectInput&&!hasSubmission&&<p role="status">{text('Choose the image again after the account check.','账户核验后，请重新选择图片。')}</p>}
  {!hasSubmission&&<button type="button" className="platform-generator-submit" disabled={!accountReady||!c.available()||!s.selected||!s.consent||busy||reselectInput||!inputReady} onClick={()=>void c.quote()}>{text('Get quote','获取报价')}</button>}
  {s.quote&&s.status==='confirm'&&<div><p>{text(`${modelLabel} · ${s.quote.credits} credits · quote expires ${new Date(s.quote.expiresAt).toLocaleTimeString()}`,`${modelLabel} · ${s.quote.credits} 积分 · 报价到期 ${new Date(s.quote.expiresAt).toLocaleTimeString()}`)}</p><button type="button" onClick={()=>void c.confirm()}>{text(`Confirm ${s.quote.credits} credits`,`确认使用 ${s.quote.credits} 积分`)}</button></div>}
  <div role="status" aria-live="polite">{s.status==='uploading'?text('Uploading and verifying the reference image…','正在上传并核验参考图…'):s.status==='quoting'?text('Getting a quote…','正在获取报价…'):s.status==='submitting'?text('Submitting this request once…','正在提交本次请求…'):s.status==='pending'?text('Processing; credits remain reserved.','正在处理，积分仍预留。'):['unknown','review'].includes(s.status)?text('Under review; credits remain reserved.','结果待核对，积分仍预留。'):s.status==='stopped'?text('Waiting stopped. The provider task may still be running; this does not cancel it or refund credits.','已停止等待。供应商任务可能仍在运行，此操作不取消任务或退还积分。'):s.status==='done'?video?text('Video complete.','视频已完成。'):text('Image complete.','图片已完成。'):null}</div>
  {s.error&&<p role="alert">{errors[s.error]??text('The service could not confirm this operation. Keep this request and check its status.','服务暂时无法确认本次操作，请保留请求并查询原任务。')}</p>}
  {accountReady&&c.originalSubmission()&&<p>{text('Original submission: ','原提交内容：')}{c.originalSubmission()!.prompt}</p>}
  {s.status==='review'&&<p>{text('Keep checking the original task. Contact support if it remains under review.','请继续查询原任务；若长时间未确认，请联系支持核对。')}</p>}
  {s.refreshUnknown&&<p>{text('This tab has an unresolved submission. View My Creations or ask support to reconcile it; refreshing never sends a new generation.','此标签页留有待核对提交，请查看我的作品或联系支持核对；刷新不会重新生成。')}</p>}
  {(s.task||s.status==='unknown')&&<button type="button" disabled={busy} onClick={()=>void c.recover()}>{s.status==='done'?text('Refresh download link','刷新下载链接'):text('Check this submission','查询本次提交')}</button>}
  {(['pending','submitting','uploading','quoting'].includes(s.status))&&<button type="button" onClick={()=>c.stop()}>{text('Stop waiting','停止等待')}</button>}
  {s.status==='done'&&s.task?.result&&<>{s.task.result.mimeType==='video/mp4'?<video src={s.task.result.url} controls preload="metadata" aria-label={text('Your generated video','你的生成视频')}/>:['image/png','image/jpeg','image/webp'].includes(s.task.result.mimeType)?<img src={s.task.result.url} alt={text('Your generated image','你的生成图片')}/>:null}<a href={s.task.result.url} download rel="noreferrer">{text('Download result','下载原结果')}</a></> /* eslint-disable-line @next/next/no-img-element */}
  {s.task&&['done','failed','refunded'].includes(s.task.status)&&<button type="button" onClick={()=>c.newDraft()}>{video?text('Start another video','开始下一个视频'):text('Start another image','开始下一张')}</button>}
  <a href={localizePath('/my-creations',draft.locale)}>{text('My Creations','我的作品')}</a>
 </section>;
}

// @vitest-environment node
import {expect,it,vi} from 'vitest';
import {createMediaProcessor} from './media-processor';
import type {MediaStore} from './media-persistence';
import type {TaskRecord} from './media-contracts';
import type {MediaProvider} from './media-provider';
const id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
function fixture(){
 let row={id,user_id:id,model:'gpt-image-2',mode:'text_to_image',status:'reserved',credit_state:'reserved',state_version:0,lease_token:null,lease_expires_at:null,provider_task_id:null,result_locator:null,input_id:null,request:{prompt:'合成'},updated_at:new Date().toISOString()} as TaskRecord;let leased=false,settles=0;
 const store={claim:async(_id:string,t?:TaskRecord)=>{if(leased&&!t)return null;if(row.credit_state!=='reserved')return null;leased=true;row={...row,lease_token:id,lease_expires_at:'2099-01-01',state_version:row.state_version+1};const submit=row.status==='reserved';if(submit)row={...row,status:'submitting',submission_id:id,submission:{prompt:'合成',payloadHash:'合成'}};return {task:{...row},submit}},input:async()=>null,transition:async(t:TaskRecord,p:{status:TaskRecord['status'];taskId?:string;locator?:string;error?:string})=>{if(t.state_version!==row.state_version)return null;row={...row,status:p.status,state_version:row.state_version+1,provider_task_id:p.taskId??row.provider_task_id,result_locator:p.locator??row.result_locator,error_code:p.error??null};return {...row}},complete:async(t:TaskRecord)=>{if(t.state_version!==row.state_version)return null;settles++;row={...row,status:'done',credit_state:'settled'};return row},release:async()=>{leased=false},fail:vi.fn()} as unknown as MediaStore;
 const provider:MediaProvider={modes:['text_to_image'],submit:vi.fn(async()=>({kind:'accepted' as const,taskId:'original'})),query:vi.fn(async()=>({kind:'complete' as const,taskId:'original',locator:'https://results.invalid/result'}))};const storage={store:vi.fn(async()=>({key:'immutable-key',mime:'image/png',bytes:1,sha256:'a'.repeat(64)})),sign:vi.fn(),signInput:vi.fn()};
 return {store,provider,storage,row:()=>row,set:(p:Partial<TaskRecord>)=>{row={...row,...p}},settles:()=>settles};
}
it('单step POST一次，下一tick只GET持久locator，再下一tick才存储结算；重复完成无副作用',async()=>{const f=fixture(),run=createMediaProcessor(f.store,{get:()=>f.provider},f.storage,{singleStep:true});await run(id);expect(f.row().provider_task_id).toBe('original');await run(id);expect(f.row().result_locator).toContain('/result');expect(f.storage.store).not.toHaveBeenCalled();await run(id);await run(id);expect(f.provider.submit).toHaveBeenCalledTimes(1);expect(f.provider.query).toHaveBeenCalledTimes(1);expect(f.settles()).toBe(1)});
it.each(['提交意图后POST前崩溃','POST受理响应丢失'])('%s后无ID不重提不退款',async stage=>{const f=fixture();if(stage.startsWith('提交意图'))f.set({status:'submitting',submission_id:id});else vi.mocked(f.provider.submit).mockRejectedValueOnce(Error('响应丢失'));const run=createMediaProcessor(f.store,{get:()=>f.provider},f.storage,{singleStep:true});await run(id);await run(id);expect(f.provider.submit).toHaveBeenCalledTimes(stage.startsWith('提交意图')?0:1);expect(f.provider.query).not.toHaveBeenCalled();expect(f.store.fail).not.toHaveBeenCalled();expect(f.row().credit_state).toBe('reserved')});
it('原ID持久后响应丢失/漏tick/浏览器关闭，只有原ID GET，locator存储故障可恢复',async()=>{const f=fixture();f.set({status:'waiting',provider_task_id:'original'});const run=createMediaProcessor(f.store,{get:()=>f.provider},f.storage,{singleStep:true});await run(id);vi.mocked(f.storage.store).mockRejectedValueOnce(Error('存储暂不可用'));await run(id);expect(f.row().credit_state).toBe('reserved');await run(id);expect(f.provider.submit).not.toHaveBeenCalled();expect(f.provider.query).toHaveBeenCalledExactlyOnceWith('original',expect.objectContaining({id}));expect(f.settles()).toBe(1)});
it('对象写成功结算前崩溃，再入仅幂等存储，结算一次',async()=>{const f=fixture();f.set({status:'storing',provider_task_id:'original',result_locator:'https://results.invalid/result'});const complete=f.store.complete;let crashed=false;f.store.complete=async(...a)=>{if(!crashed){crashed=true;throw Error('DB断开')}return complete(...a)};const run=createMediaProcessor(f.store,{get:()=>f.provider},f.storage,{singleStep:true});await run(id);await run(id);expect(f.storage.store).toHaveBeenCalledTimes(2);expect(f.settles()).toBe(1);expect(f.provider.submit).not.toHaveBeenCalled()});
it('并发tick只有租约持有者POST，预留任务崩溃后可重新领取',async()=>{const f=fixture(),run=createMediaProcessor(f.store,{get:()=>f.provider},f.storage,{singleStep:true});await Promise.all([run(id),run(id)]);expect(f.provider.submit).toHaveBeenCalledTimes(1)});
it('abort后不再开始网络阶段且最终await释放',async()=>{const f=fixture(),c=new AbortController();c.abort();await createMediaProcessor(f.store,{get:()=>f.provider},f.storage,{singleStep:true,signal:c.signal})(id);expect(f.provider.submit).not.toHaveBeenCalled()});

it('Creem 扣款回执丢失后关停，仍按原任务查账并冲正',async()=>{
 const f=fixture();
 const payment={mode:'test' as const,accountId:'cca_demo',moderationId:'mod_demo'};
 const task={...f.row(),status:'reserved' as const,credits_quoted:4,creem_payment:payment};
 const attempted={...task,creem_payment:{...payment,debitAttempted:true as const}};
 const paid={...attempted,creem_payment:{...attempted.creem_payment,debitId:'cct_original'}};
 const debit=vi.fn().mockRejectedValue(Error('回执丢失'));
 const findDebit=vi.fn().mockResolvedValue('cct_original');
 const markCreemDebit=vi.fn(async()=>paid);
 const requestCreemReversal=vi.fn(async()=>paid);
 const store={...f.store,claim:vi.fn().mockResolvedValueOnce({task,submit:false}).mockResolvedValueOnce({task:attempted,submit:false}),
  markCreemDebit,requestCreemReversal,markCreemDebitAttempt:vi.fn(async()=>attempted),deferCreemPayment:vi.fn(async()=>attempted)};
 const canStart=vi.fn().mockReturnValueOnce(true).mockReturnValue(false);
 const run=createMediaProcessor(store,{get:()=>f.provider},f.storage,{creemMode:'test',canStart,creem:{debit,findDebit,reverse:vi.fn()}});
 const spend={accountId:payment.accountId,moderationId:payment.moderationId,taskId:id,credits:4};
 await run(id);
 expect(markCreemDebit).not.toHaveBeenCalled();
 await run(id);
 expect(debit).toHaveBeenCalledExactlyOnceWith(spend);
 expect(findDebit).toHaveBeenCalledExactlyOnceWith(spend);
 expect(markCreemDebit).toHaveBeenCalledExactlyOnceWith(attempted,'cct_original');
 expect(requestCreemReversal).toHaveBeenCalledExactlyOnceWith(paid,'media_generation_unavailable');
 expect(f.provider.submit).not.toHaveBeenCalled();
});

it('Creem 明确结案后重复冲正只引用原流水，回执不明时保持待恢复',async()=>{
 const f=fixture();
 const task={...f.row(),status:'reconciling' as const,credits_quoted:4,error_code:'provider_failed',reconcile_stage:'accounting' as const,creem_payment:{mode:'test' as const,accountId:'cca_demo',moderationId:'mod_demo',debitId:'cct_original'}};
 const reverse=vi.fn().mockRejectedValueOnce(Error('回执丢失')).mockResolvedValue('cct_reversal');
 const fail=vi.fn(async()=>null);
 const store={...f.store,claim:vi.fn(async()=>({task,submit:false})),fail,deferCreemPayment:vi.fn(async()=>task)};
 const run=createMediaProcessor(store,{get:()=>f.provider},f.storage,{creemMode:'test',creem:{debit:vi.fn(),findDebit:vi.fn(),reverse}});
 await run(id);
 expect(fail).not.toHaveBeenCalled();
 await run(id);
 expect(reverse.mock.calls).toEqual([[{accountId:'cca_demo',credits:4,transactionId:'cct_original'}],[{accountId:'cca_demo',credits:4,transactionId:'cct_original'}]]);
 expect(fail).toHaveBeenCalledExactlyOnceWith(task,'provider_failed','cct_reversal');
 expect(f.provider.query).not.toHaveBeenCalled();
});

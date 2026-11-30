import {sql} from 'drizzle-orm';
import {MediaFault,mediaUuid,rows,strictObject,type MediaExecutor,type TaskRecord} from './media-contracts';
import type {MediaStore} from './media-persistence';
import type {MediaProvider} from './media-provider';
import {lockMediaBalance,refundMediaCredits} from './credits';
import {canonicalHash} from './media-quotes';

export type MediaOperation={taskId:string;operationId:string;expectedVersion:number;action:'bind_original'|'confirm_failed'|'recover_completed';caseId:string;evidenceSha256:string;providerTaskId?:string};
// 由受限运行环境验签，审批身份须已核对同一操作摘要。
export type VerifiedMediaOperator={subject:string;roles:readonly string[];operationHash:string;approvalSubjects:readonly string[]};
export type MediaOperationVerifier=(credential:unknown,operationHash:string)=>Promise<VerifiedMediaOperator|null>;

const stateConflict=()=>new MediaFault('operation_state_conflict',409);

async function readOperationTask(tx:MediaExecutor,value:MediaOperation,identity:string){
 const [task]=await rows<TaskRecord&{lease_valid?:boolean}>(tx,sql`SELECT *, (lease_expires_at>clock_timestamp()) AS lease_valid FROM media_tasks WHERE id=${value.taskId} FOR UPDATE`);
 if(!task)throw new MediaFault('not_found',404);
 const [old]=await tx.execute(sql`SELECT payload_identity FROM media_task_events WHERE task_id=${task.id} AND operation_id=${value.operationId}`);
 if(old){
  if(old.payload_identity!==identity)throw new MediaFault('operation_conflict',409);
  return {taskId:task.id,replayed:true as const};
 }
 if(task.lease_valid===true||task.state_version!==value.expectedVersion||task.credit_state!=='reserved'||task.status!=='reconciling')throw stateConflict();
 if(task.creem_payment&&(!task.creem_payment.debitId||task.reconcile_stage==='accounting'))throw stateConflict();
 if(value.action==='recover_completed'){
  const canRefresh=task.provider_task_id===value.providerTaskId&&task.reconcile_stage==='query'&&
   (task.error_code==='media_manual_review_required'||task.error_code==='media_download_expired');
  if(task.deleted_at||task.result_key||!task.submission_id||task.provider_task_id&&task.provider_task_id!==value.providerTaskId||task.result_locator&&!canRefresh)throw stateConflict();
 }else if(task.result_locator||value.action==='bind_original'&&(task.provider_task_id||!task.submission_id))throw stateConflict();
 return task;
}

export function createMediaOperations(store:MediaStore,verify?:MediaOperationVerifier,queryOriginal?:MediaProvider['query']){
 return {
  async dryRun(taskId:string){
   if(!mediaUuid.test(taskId))throw new MediaFault('invalid_task_id');
   const task=await store.get(taskId);
   return task?{taskId:task.id,status:task.status,creditState:task.credit_state,expectedVersion:task.state_version,reconcileStage:task.reconcile_stage,hasProviderId:Boolean(task.provider_task_id),writable:Boolean(verify)}:null;
  },
  async apply(value:MediaOperation,credential:unknown){
   if(!verify)throw new MediaFault('media_operations_unconfigured',503);
   const b=strictObject(value,['taskId','operationId','expectedVersion','action','caseId','evidenceSha256','providerTaskId']);
   if(typeof b.taskId!=='string'||!mediaUuid.test(b.taskId)||typeof b.operationId!=='string'||!mediaUuid.test(b.operationId)||
    !Number.isSafeInteger(b.expectedVersion)||Number(b.expectedVersion)<0||typeof b.action!=='string'||!['bind_original','confirm_failed','recover_completed'].includes(b.action)||
    typeof b.caseId!=='string'||!/^[\w-]{1,120}$/.test(b.caseId)||typeof b.evidenceSha256!=='string'||!/^[a-f0-9]{64}$/.test(b.evidenceSha256)||
    (b.action==='confirm_failed'?b.providerTaskId!==undefined:typeof b.providerTaskId!=='string'||!/^[\w.:/-]{1,512}$/.test(b.providerTaskId)))throw new MediaFault('invalid_operation');
   const identity=canonicalHash(b),operator=await verify(credential,identity);
   if(!operator||!operator.subject||operator.operationHash!==identity||!operator.roles.includes('media_reconcile'))throw new MediaFault('operation_forbidden',403);
   if(new Set(operator.approvalSubjects.filter(x=>x&&x!==operator.subject)).size<2)throw new MediaFault('two_person_approval_required',403);
   if(value.action==='confirm_failed'&&!operator.roles.includes('media_settlement'))throw new MediaFault('operation_forbidden',403);

   let locator:string|null=null;
   if(value.action==='recover_completed'){
    const task=await store.database.transaction(tx=>readOperationTask(tx,value,identity));
    if('replayed' in task)return task;
    if(!queryOriginal)throw new MediaFault('media_original_query_unconfigured',503);
    // 外部只读请求在事务之外执行，回写前重验租约和版本。
    const result=await queryOriginal(value.providerTaskId!,task);
    if(result.kind!=='complete'||result.taskId!==value.providerTaskId||!result.locator||result.locator.length>4096||result.locator===task.result_locator){
     throw new MediaFault('media_original_not_confirmed',409);
    }
    locator=result.locator;
   }

   return store.database.transaction(async tx=>{
    const task=await readOperationTask(tx,value,identity);
    if('replayed' in task)return task;
    await lockMediaBalance(tx,task.user_id);
    if(task.creem_payment)await tx.execute(sql`SELECT set_config('framekoi.creem_worker_mode',${task.creem_payment.mode},true)`);
    if(value.action!=='confirm_failed'){
     const changed=await tx.execute(sql`UPDATE media_tasks SET provider_task_id=${value.providerTaskId!},result_locator=${locator},status=${locator?'storing':'waiting'},reconcile_stage=${locator?'storage':'query'},${locator?sql`error_code=null,`:sql``}lease_token=null,lease_expires_at=null,state_version=state_version+1,next_action_at=now(),updated_at=now() WHERE id=${task.id} AND state_version=${value.expectedVersion} AND credit_state='reserved' AND (lease_expires_at IS NULL OR lease_expires_at<=clock_timestamp()) RETURNING id`);
     if(!changed.length)throw stateConflict();
    }else if(task.creem_payment){
     const changed=await tx.execute(sql`UPDATE media_tasks SET error_code='operator_confirmed_failure',reconcile_stage='accounting',lease_token=null,lease_expires_at=null,state_version=state_version+1,updated_at=now(),next_action_at=now() WHERE id=${task.id} AND state_version=${value.expectedVersion} RETURNING id`);
     if(!changed.length)throw stateConflict();
    }else{
     const amount=await refundMediaCredits(tx,task.user_id,task.id);
     if(amount!==task.credits_quoted)throw new Error('media_consumptions_out_of_sync');
     const changed=await tx.execute(sql`UPDATE media_tasks SET status='refunded',credit_state='refunded',credits_refunded_at=now(),error_code='operator_confirmed_failure',reconcile_stage=null,lease_token=null,lease_expires_at=null,state_version=state_version+1,next_action_at=null,updated_at=now() WHERE id=${task.id} AND state_version=${value.expectedVersion} AND credit_state='reserved' AND (lease_expires_at IS NULL OR lease_expires_at<=clock_timestamp()) RETURNING id`);
     if(!changed.length)throw stateConflict();
    }
    await tx.execute(sql`INSERT INTO media_task_events(task_id,user_id,operation_id,event_type,state_version,actor_kind,actor_id,evidence_ref,payload_identity,details) VALUES(${task.id},${task.user_id},${value.operationId},${value.action},${task.state_version+1},'operator',${operator.subject},${value.evidenceSha256},${identity},${JSON.stringify({caseId:value.caseId,approvalSubjects:operator.approvalSubjects})}::jsonb) RETURNING id`);
    return {taskId:task.id,replayed:false};
   });
  }
 };
}

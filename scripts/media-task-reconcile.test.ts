import {it,expect} from 'vitest';
import {parseMediaReconcileArgs} from './media-task-reconcile';
it('CLI默认只读且不接受operator自报身份',()=>{expect(parseMediaReconcileArgs(['--task','00000000-0000-4000-8000-000000000001']).dryRun).toBe(true);expect(()=>parseMediaReconcileArgs(['--operator','admin'])).toThrow();expect(()=>parseMediaReconcileArgs(['--write','--task','00000000-0000-4000-8000-000000000001'])).toThrow('media_operations_unconfigured')});

it('接收操作文件、审批文件与对应证据，并拒绝把身份作为命令行选项传入',()=>{
 const args=['--write','--operation','operation.json','--approvals','approval.json','--evidence','evidence.json'];
 expect(parseMediaReconcileArgs(args)).toEqual({dryRun:false,operationPath:'operation.json',approvalsPath:'approval.json',evidencePath:'evidence.json'});
 expect(()=>parseMediaReconcileArgs([...args,'--operator','admin'])).toThrow();
 expect(()=>parseMediaReconcileArgs(args.slice(0,-2))).toThrow();
});

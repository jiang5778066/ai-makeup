import {it,expect,vi} from 'vitest';
import {createMediaHandlers,mediaCreationAccountAllowed} from './media-tasks';
import {closedMediaCatalog} from './media-catalog';
import {createMediaStore} from './media-persistence';
import {createQuoteSigner} from './media-quotes';
import type {MediaStore} from './media-persistence';
const request=()=>new Request('https://app.example/api/media/capabilities');
it('默认能力不可用且私有缓存，匿名与依赖错误分别401/503',async()=>{
 const handlers=createMediaHandlers({currentUser:async()=>({id:'synthetic'}),catalog:closedMediaCatalog,store:{ready:async()=>true} as never,limit:()=>true,emit:async()=>{}});
 const response=await handlers.capabilities(request());expect(response.status).toBe(503);expect(response.headers.get('vary')).toBe('Cookie');expect(response.headers.get('cache-control')).toContain('no-store');expect((await response.json()).capabilities.every((v:{enabled:boolean})=>!v.enabled)).toBe(true);
 const anonymous=createMediaHandlers({currentUser:async()=>null,catalog:closedMediaCatalog,store:{} as never,limit:()=>true,emit:async()=>{}});expect((await anonymous.capabilities(request())).status).toBe(401);
});
it('缺表与数据库不可观测分别返回去密503，不能执行写事务或投递',async()=>{
 for(const fault of [null,'permission denied: secret SQL','connection refused: secret password','unexpected SQL failure']){
  const transaction=vi.fn(async()=>{throw Error('不可执行写事务')}),emit=vi.fn();
  const store=createMediaStore({execute:async()=>{if(fault)throw Error(fault);return [{ready:false}]},transaction});
  const h=createMediaHandlers({currentUser:async()=>({id:'synthetic'}),catalog:closedMediaCatalog,store,limit:()=>true,emit});
  const response=await h.capabilities(request()),body=await response.text();
  expect(response.status).toBe(503);expect(JSON.parse(body).code).toBe(fault?'media_unavailable':'media_schema_unavailable');
  expect(body).not.toMatch(/secret|password|SQL|permission|connection/);expect(transaction).not.toHaveBeenCalled();expect(emit).not.toHaveBeenCalled();
 }
});

const acceptanceId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const regularId='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const inputId='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const economics={tariffVersion:'test',credits:2,providerUpperCents:60,dailyCapCents:120,budgetApprovalRef:'test',providerAccountRef:'test'};
const payload={clientIntentId:inputId,mediaType:'video',model:'grok-imagine-video-1.5',mode:'text_to_video',prompt:'纸船',parameters:{durationSeconds:1,resolution:'480p'},inputIds:[],locale:'zh-CN',consent:true,consentVersion:'media-v1'};
const post=(body:unknown)=>new Request('https://app.example/api/media/tasks',{method:'POST',headers:{origin:'https://app.example','Content-Type':'application/json','Idempotency-Key':'acceptance-test-idempotency-key'},body:JSON.stringify(body)});

it('正式站验收期限内仅指定账号可报价和创建，其他账号仍可读取原任务',async()=>{
 let account=acceptanceId;
 const env={MEDIA_ACCEPTANCE_ACCOUNT_ID:acceptanceId,MEDIA_ACCEPTANCE_VALID_UNTIL:'2100-01-01T00:00:00Z'};
 const preparePayment=vi.fn(async()=>({mode:'prod' as const,accountId:'test',moderationId:'test'}));
 const expiresAt='2100-01-01T00:00:00Z';
 const sign=vi.fn(async()=>({version:2 as const,backend:'r2' as const,method:'PUT' as const,inputId,objectKey:'test',uploadUrl:'https://uploads.example/test',requiredHeaders:{'Content-Type':'image/png'},maxBytes:100,expiresAt}));
 const complete=vi.fn(async()=>({version:1,inputId,status:'ready' as const,mimeType:'image/png',bytes:20,sha256:'a'.repeat(64),expiresAt}));
 const read=vi.fn(async()=>({id:inputId,media_type:'video',mode:'text_to_video',status:'reserved'}));
 const savedTask={id:inputId,media_type:'video' as const,mode:'text_to_video' as const,status:'reserved' as const,request:payload,quote:economics};
 const existing=new Map<string,typeof savedTask>();
 const create=vi.fn(async(user:string)=>{existing.set(user,savedTask);return {task:savedTask,replayed:false}});
 const h=createMediaHandlers({
  currentUser:async()=>({id:account}),
  canCreate:user=>mediaCreationAccountAllowed(user,env),
  catalog:{enabled:true,adapterModes:['text_to_video'],consentVersion:'media-v1',tariffs:{text_to_video:economics}},
  signer:createQuoteSigner(Buffer.alloc(32,1)),
  store:{ready:async()=>true,inputHashes:async()=>[],identities:async(user:string)=>existing.has(user)?[existing.get(user)]:[],replay:async(user:string)=>existing.get(user)??null,read,input:async()=>({id:inputId}),create} as unknown as MediaStore,
  inputs:{create:sign,complete,sign},
  limit:()=>true,emit:async()=>{},preparePayment
 });
 expect((await h.capabilities(request())).status).toBe(200);
 const quoted=await h.quotes(post(payload));
 expect(quoted.status).toBe(200);
 const {quoteToken}=await quoted.json();
 expect((await h.create(post({...payload,quoteToken}))).status).toBe(202);
 expect((await h.inputCreate(post({}))).status).toBe(201);
 expect((await h.inputComplete(post({}),inputId)).status).toBe(200);
 expect((await h.inputSign(post({}),inputId)).status).toBe(200);
 expect(preparePayment).toHaveBeenCalledTimes(1);
 expect(sign).toHaveBeenCalledTimes(2);
 expect(complete).toHaveBeenCalledTimes(1);
 account=regularId;
 const capabilities=await h.capabilities(request());
 expect(capabilities.status).toBe(503);
 expect((await capabilities.json()).capabilities.every((entry:{enabled:boolean})=>!entry.enabled)).toBe(true);
 const rejected=await Promise.all([h.quotes(post(payload)),h.create(post({...payload,quoteToken})),h.inputCreate(post({})),h.inputComplete(post({}),inputId),h.inputSign(post({}),inputId)]);
 expect(rejected.map(result=>result.status)).toEqual([503,503,503,503,503]);
 expect(preparePayment).toHaveBeenCalledTimes(1);
 expect(sign).toHaveBeenCalledTimes(2);
 expect(complete).toHaveBeenCalledTimes(1);
 expect((await h.read(request(),inputId)).status).toBe(200);
 expect(read).toHaveBeenCalledWith(regularId,inputId);
 account=acceptanceId;
 env.MEDIA_ACCEPTANCE_VALID_UNTIL='2000-01-01T00:00:00Z';
 const replay=await h.create(post({...payload,quoteToken}));
 expect(replay.status).toBe(200);
 expect(await replay.json()).toMatchObject({taskId:inputId,replayed:true});
 expect(create).toHaveBeenCalledTimes(1);
});

it('验收配置欠缺或过期时关闭新建，未配置时沿用常规账号访问',()=>{
 const valid={MEDIA_ACCEPTANCE_ACCOUNT_ID:acceptanceId,MEDIA_ACCEPTANCE_VALID_UNTIL:'2100-01-01T00:00:00Z'};
 expect(mediaCreationAccountAllowed(regularId,{})).toBe(true);
 expect(mediaCreationAccountAllowed(acceptanceId,valid)).toBe(true);
 expect(mediaCreationAccountAllowed(regularId,valid)).toBe(false);
 expect(mediaCreationAccountAllowed(acceptanceId,{...valid,MEDIA_ACCEPTANCE_ACCOUNT_ID:''})).toBe(false);
 expect(mediaCreationAccountAllowed(acceptanceId,{MEDIA_ACCEPTANCE_VALID_UNTIL:valid.MEDIA_ACCEPTANCE_VALID_UNTIL})).toBe(false);
 expect(mediaCreationAccountAllowed(acceptanceId,{...valid,MEDIA_ACCEPTANCE_VALID_UNTIL:undefined})).toBe(false);
 expect(mediaCreationAccountAllowed(acceptanceId,{...valid,MEDIA_ACCEPTANCE_VALID_UNTIL:'2000-01-01T00:00:00Z'})).toBe(false);
});

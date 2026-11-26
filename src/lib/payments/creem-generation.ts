import { MediaFault } from '../media-contracts';

const endpoint = '/v1/customer-credits/accounts';
const identifier = /^[\w-]{1,192}$/;
const wholeCredits = /^(0|[1-9][0-9]*)(\.0+)?$/;
const record = (value: unknown): Record<string, unknown> | undefined =>
  value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
const validId = (value: unknown): value is string => typeof value === 'string' && identifier.test(value);

type Spend = { accountId: string; taskId: string; credits: number; moderationId: string };
type Reversal = Pick<Spend, 'accountId' | 'credits'> & { transactionId: string };

function transactionId(data: Record<string, unknown>, accountId: string, credits: number, side: 'credit' | 'debit') {
  const id = data.id;
  if (!validId(id) || !id.startsWith('cct_') || !Array.isArray(data.entries) || data.entries.length !== 1) return;
  const entry = record(data.entries[0]);
  const amount = entry?.amount;
  if (entry?.account_id === accountId && entry.transaction_id === id && entry.side === side &&
      typeof amount === 'string' && wholeCredits.test(amount) && Number(amount) === credits) return id;
}

export function createCreemGeneration(apiKey: string, transport: typeof fetch = fetch) {
  if (!/^creem_[\w-]+$/.test(apiKey)) throw new MediaFault('media_creem_unconfigured', 503);
  const sandbox = apiKey.startsWith('creem_test_');
  const origin = sandbox ? 'https://test-api.creem.io' : 'https://api.creem.io';

  async function request(path: string, body: Record<string, string> | undefined, fault: string, timeout: number) {
    try {
      const response = await transport(`${origin}${path}`, {
        method: body ? 'POST' : 'GET', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(timeout),
        headers: { 'x-api-key': apiKey, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body),
      });
      const data = record(await response.json());
      if (!data) throw new Error('invalid_response');
      return { response, data };
    } catch {
      throw new MediaFault(fault, 503);
    }
  }

  async function read(path: string, fault: string) {
    const { response, data } = await request(path, undefined, fault, 5000);
    if (!response.ok) throw new MediaFault(fault, 503);
    return data;
  }

  async function verifyCustomer(customerId: string, userId: string) {
    const fault = 'media_wallet_unavailable';
    if (!validId(customerId) || !customerId.startsWith('cust_') || !validId(userId)) throw new MediaFault(fault, 503);
    const customer = await read(`/v1/customers?${new URLSearchParams({ customer_id: customerId })}`, fault);
    if (customer.object !== 'customer' || customer.id !== customerId || customer.external_id !== userId ||
        customer.mode !== (sandbox ? 'test' : 'prod')) throw new MediaFault(fault, 503);
  }

  return {
    verifyCustomer,
    async readWallet(customerId: string, userId: string) {
      const fault = 'media_wallet_unavailable';
      await verifyCustomer(customerId, userId);
      const list = await read(`${endpoint}?${new URLSearchParams({ customer_id: customerId, limit: '100' })}`, fault);
      if (list.object !== 'list' || !Array.isArray(list.data) || list.has_more !== false) throw new MediaFault(fault, 503);
      const accounts = list.data.map(record);
      if (accounts.some(account => !account || account.customer_id !== customerId)) throw new MediaFault(fault, 503);
      const generation = accounts.filter(account => account?.name === 'generation');
      if (generation.length === 0) return null;
      const accountId = generation[0]?.id;
      if (generation.length !== 1 || !validId(accountId) || !accountId.startsWith('cca_') || generation[0]?.status !== 'active') {
        throw new MediaFault(fault, 503);
      }
      const wallet = await read(`${endpoint}/${accountId}/balance`, fault);
      const balance = Number(wallet.balance);
      if ((wallet.account_id !== undefined && wallet.account_id !== accountId) ||
          typeof wallet.balance !== 'string' || !wholeCredits.test(wallet.balance) || !Number.isSafeInteger(balance)) {
        throw new MediaFault(fault, 503);
      }
      return { accountId, balance };
    },
    async readOrderCredit(orderId: string, accountId: string, credits: number) {
      const fault = 'media_order_credit_unconfirmed';
      if (!validId(orderId) || !orderId.startsWith('ord_') || !validId(accountId) || !accountId.startsWith('cca_') ||
          !Number.isSafeInteger(credits) || credits < 1) throw new MediaFault(fault, 503);
      const reference = `order:${orderId}`;
      const data = await read(`/v1/customer-credits/transactions?${new URLSearchParams({ reference })}`, fault);
      if (data.object !== 'list' || !Array.isArray(data.data) || data.has_more !== false || data.data.length !== 1) throw new MediaFault(fault, 503);
      const entry = record(data.data[0]);
      const creditId = entry && transactionId(entry, accountId, credits, 'credit');
      if (!entry || !creditId || entry.reference !== reference || (entry.reversal_of !== null && entry.reversal_of !== undefined)) throw new MediaFault(fault, 503);
      return creditId;
    },
    async screen({ prompt, externalId }: { prompt: string; externalId: string }) {
      const fault = 'media_moderation_unavailable';
      const { response, data } = await request('/v1/moderation/prompt', { prompt, external_id: externalId }, fault, 5000);
      if (!response.ok || data.object !== 'moderation_result' || !validId(data.id) ||
          data.prompt !== prompt || data.external_id !== externalId) throw new MediaFault(fault, 503);
      if (data.decision === 'flag' || data.decision === 'deny') throw new MediaFault('media_prompt_blocked', 422);
      if (data.decision !== 'allow') throw new MediaFault(fault, 503);
      return data.id;
    },
    async findDebit({ accountId, taskId, credits, moderationId }: Spend) {
      const fault = 'media_credit_debit_unconfirmed';
      const reference = `gen:${taskId}`;
      const data = await read(`/v1/customer-credits/transactions?${new URLSearchParams({ reference })}`, fault);
      if (data.object !== 'list' || !Array.isArray(data.data) || data.has_more !== false) throw new MediaFault(fault, 503);
      if (data.data.length === 0) return null;
      const debit = data.data.map(record).filter(entry => entry?.idempotency_key === `debit_${taskId}`);
      const entry = debit[0];
      const id = entry && transactionId(entry, accountId, credits, 'debit');
      if (debit.length !== 1 || !id || entry?.reference !== reference || entry.moderation_id !== moderationId || entry.reversal_of != null) throw new MediaFault(fault, 503);
      return id;
    },
    async debit({ accountId, taskId, credits, moderationId }: Spend) {
      const fault = 'media_credit_debit_unconfirmed';
      if (!validId(accountId) || !accountId.startsWith('cca_') || !validId(taskId) || !validId(moderationId) ||
          !Number.isSafeInteger(credits) || credits < 1) throw new MediaFault(fault, 503);
      const reference = `gen:${taskId}`;
      const idempotency_key = `debit_${taskId}`;
      const { response, data } = await request(`${endpoint}/${accountId}/debit`, {
        amount: String(credits), reference, idempotency_key, moderation_id: moderationId,
      }, fault, 10000);
      if (!response.ok && [400, 402, 422].includes(response.status) &&
          (record(data.error)?.code ?? data.code) === 'insufficient_balance') throw new MediaFault('insufficient_credits', 402);
      const id = transactionId(data, accountId, credits, 'debit');
      if (!response.ok || !id || data.reference !== reference || data.idempotency_key !== idempotency_key ||
          (data.reversal_of !== null && data.reversal_of !== undefined) || data.moderation_id !== moderationId) throw new MediaFault(fault, 503);
      return id;
    },
    async reverse({ accountId, credits, transactionId: original }: Reversal) {
      const fault = 'media_credit_reversal_unconfirmed';
      if (!validId(accountId) || !accountId.startsWith('cca_') || !validId(original) || !original.startsWith('cct_') ||
          !Number.isSafeInteger(credits) || credits < 1) throw new MediaFault(fault, 503);
      const { response, data } = await request(`${endpoint}/${accountId}/reverse`, { transaction_id: original }, fault, 10000);
      const id = transactionId(data, accountId, credits, 'credit');
      if (!response.ok || !id || id === original || data.reversal_of !== original) throw new MediaFault(fault, 503);
      return id;
    },
  };
}

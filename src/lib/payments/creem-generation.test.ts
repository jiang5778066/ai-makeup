import { describe, expect, it, vi } from 'vitest';
import { createCreemGeneration } from './creem-generation';

const input = { prompt: 'A paper boat on a stream', externalId: 'framekoi:test-intent' };
const spend = { accountId: 'cca_test', taskId: 'synthetic-task', credits: 5, moderationId: 'mod_test' };
const fetcher = (response: () => Response) => vi.fn<typeof fetch>().mockImplementation(async () => response());
const moderation = (decision: string, externalId = input.externalId) => Response.json({
  object: 'moderation_result', id: 'mod_test', decision, prompt: input.prompt, external_id: externalId,
});
const transaction = (side: string, reversalOf: string | null = null) => Response.json({
  id: 'cct_test', reference: 'gen:synthetic-task', idempotency_key: 'debit_synthetic-task',
  reversal_of: reversalOf, moderation_id: 'mod_test', entries: [{ account_id: 'cca_test', transaction_id: 'cct_test', side, amount: '5' }],
});

describe('Creem 生成审核与积分', () => {
  it('用固定沙箱地址发送真实提示词，校验返回的任务归属', async () => {
    const transport = fetcher(() => moderation('allow'));
    const client = createCreemGeneration('creem_test_fixture', transport);
    await expect(client.screen(input)).resolves.toBe('mod_test');
    expect(transport).toHaveBeenCalledWith('https://test-api.creem.io/v1/moderation/prompt', expect.objectContaining({
      method: 'POST', redirect: 'error', body: JSON.stringify({ prompt: input.prompt, external_id: input.externalId }),
    }));
  });

  it.each(['flag', 'deny'])('阻止 %s 并避免写入积分', async decision => {
    const transport = fetcher(() => moderation(decision));
    await expect(createCreemGeneration('creem_test_fixture', transport).screen(input)).rejects.toMatchObject({ code: 'media_prompt_blocked', status: 422 });
    expect(transport).toHaveBeenCalledTimes(1);
  });

  it('超时、错绑身份和未知决策均阻断生成', async () => {
    const transport = vi.fn<typeof fetch>()
      .mockRejectedValueOnce(new Error('private transport details'))
      .mockResolvedValueOnce(moderation('allow', 'other'))
      .mockResolvedValueOnce(moderation('unknown'));
    const client = createCreemGeneration('creem_live_fixture', transport);
    for (let attempt = 0; attempt < 3; attempt++) {
      await expect(client.screen(input)).rejects.toMatchObject({ code: 'media_moderation_unavailable', status: 503 });
    }
  });

  it('扣款重试沿用任务引用、审核 ID 和幂等键，并验证流水金额和账号', async () => {
    const transport = fetcher(() => transaction('debit'));
    const client = createCreemGeneration('creem_test_fixture', transport);
    await expect(client.debit(spend)).resolves.toBe('cct_test');
    await expect(client.debit(spend)).resolves.toBe('cct_test');
    const params = transport.mock.calls.map(([, init]) => JSON.parse(String(init?.body)));
    const expected = { amount: '5', reference: 'gen:synthetic-task', idempotency_key: 'debit_synthetic-task', moderation_id: 'mod_test' };
    expect(params).toEqual([expected, expected]);
    await expect(client.debit({ ...spend, credits: 6 })).rejects.toMatchObject({ code: 'media_credit_debit_unconfirmed' });
    await expect(client.debit({ ...spend, accountId: 'cca_other' })).rejects.toMatchObject({ code: 'media_credit_debit_unconfirmed' });
  });

  it('区分确定余额不足与不明扣款结果', async () => {
    const transport = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ code: 'insufficient_balance' }, { status: 422 }))
      .mockResolvedValueOnce(Response.json({ code: 'insufficient_balance' }, { status: 503 }));
    const client = createCreemGeneration('creem_test_fixture', transport);
    await expect(client.debit(spend)).rejects.toMatchObject({ code: 'insufficient_credits', status: 402 });
    await expect(client.debit(spend)).rejects.toMatchObject({ code: 'media_credit_debit_unconfirmed', status: 503 });
  });

  it('只确认针对原扣款和钱包的相反分录', async () => {
    const transport = vi.fn<typeof fetch>().mockResolvedValueOnce(transaction('credit', 'cct_original')).mockResolvedValueOnce(transaction('credit', 'cct_other'));
    const client = createCreemGeneration('creem_test_fixture', transport);
    await expect(client.reverse({ ...spend, transactionId: 'cct_original' })).resolves.toBe('cct_test');
    expect(transport.mock.calls[0]?.[1]?.body).toBe(JSON.stringify({ transaction_id: 'cct_original' }));
    await expect(client.reverse({ ...spend, transactionId: 'cct_original' })).rejects.toMatchObject({ code: 'media_credit_reversal_unconfirmed' });
  });

  it('核对 Creem 客户归属并只采用同一客户的生成钱包', async () => {
    const transport = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ object: 'customer', id: 'cust_test', external_id: 'user_test', mode: 'test' }))
      .mockResolvedValueOnce(Response.json({ object: 'list', data: [
        { id: 'cca_other', customer_id: 'cust_test', name: 'bonus', status: 'active' },
        { id: 'cca_test', customer_id: 'cust_test', name: 'generation', status: 'active' },
      ], has_more: false }))
      .mockResolvedValueOnce(Response.json({ account_id: 'cca_test', balance: '109' }));
    const client = createCreemGeneration('creem_test_fixture', transport);
    await expect(client.readWallet('cust_test', 'user_test')).resolves.toEqual({ accountId: 'cca_test', balance: 109 });
    const paths = transport.mock.calls.map(([url]) => new URL(String(url)).pathname);
    expect(paths).toEqual(['/v1/customers', '/v1/customer-credits/accounts', '/v1/customer-credits/accounts/cca_test/balance']);
    expect(transport.mock.calls.every(([, init]) => init?.method === 'GET')).toBe(true);
  });

  it('拒绝客户、环境或钱包归属不一致', async () => {
    const transport = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ object: 'customer', id: 'cust_test', external_id: 'other_user', mode: 'test' }))
      .mockResolvedValueOnce(Response.json({ object: 'customer', id: 'cust_test', external_id: 'user_test', mode: 'prod' }))
      .mockResolvedValueOnce(Response.json({ object: 'customer', id: 'cust_test', external_id: 'user_test', mode: 'test' }))
      .mockResolvedValueOnce(Response.json({ object: 'list', data: [
        { id: 'cca_other', customer_id: 'cust_other', name: 'generation', status: 'active' },
      ], has_more: false }));
    const client = createCreemGeneration('creem_test_fixture', transport);
    for (let attempt = 0; attempt < 3; attempt++) {
      await expect(client.readWallet('cust_test', 'user_test')).rejects.toMatchObject({ code: 'media_wallet_unavailable' });
    }
    expect(transport).toHaveBeenCalledTimes(4);
  });

});

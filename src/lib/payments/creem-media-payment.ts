import { sql } from 'drizzle-orm';
import { MediaFault, type InputRecord, type MediaExecutor, type MediaRequest } from '../media-contracts';
import { boundedMediaFetch } from '../media-execution';
import { createCreemGeneration } from './creem-generation';

export function creemMediaClient(env = process.env) {
  const key = env.CREEM_MEDIA_API_KEY;
  if (!key || !/^creem_[\w-]+$/.test(key)) return undefined;
  const mode = key.startsWith('creem_test_') ? 'test' : 'prod';
  if (env.VERCEL_ENV === 'production' && mode !== 'prod') return undefined;
  return { mode, generation: createCreemGeneration(key, boundedMediaFetch(fetch)) } as const;
}

export async function readCreemCustomer(database: MediaExecutor, userId: string, mode: 'test' | 'prod') {
  const [row] = await database.execute(sql`
    SELECT customer_id FROM creem_customer_bindings WHERE user_id=${userId}::uuid AND mode=${mode}
  `);
  return typeof row?.customer_id === 'string' ? row.customer_id : null;
}

export async function generationWalletBalance(userId: string, receipt?: { mode: string; customerId: string; accountId: string }) {
  const client = creemMediaClient();
  if (!client || receipt && receipt.mode !== client.mode) throw new MediaFault('media_wallet_unavailable', 503);
  const { mediaDatabase } = await import('../media-persistence');
  const customerId = await readCreemCustomer(mediaDatabase, userId, client.mode);
  if (receipt && receipt.customerId !== customerId) throw new MediaFault('media_wallet_unavailable', 503);
  const wallet = customerId ? await client.generation.readWallet(customerId, userId) : null;
  if (receipt && wallet?.accountId !== receipt.accountId) throw new MediaFault('media_wallet_unavailable', 503);
  return wallet?.balance ?? 0;
}

type PaymentOptions = {
  client: NonNullable<ReturnType<typeof creemMediaClient>>;
  database: MediaExecutor;
  input: (userId: string, inputId: string) => Promise<InputRecord | null>;
  reviewFirstFrame?: (input: InputRecord) => Promise<void>;
};

export function createCreemMediaPayment({ client, database, input, reviewFirstFrame }: PaymentOptions) {
  return async (userId: string, request: MediaRequest, credits: number) => {
    if (request.mediaType !== 'video' || request.model !== 'grok-imagine-video-1.5' ||
        !['text_to_video', 'image_to_video'].includes(request.mode)) throw new MediaFault('media_pricing_unavailable', 503);
    const customerId = await readCreemCustomer(database, userId, client.mode);
    const wallet = customerId && await client.generation.readWallet(customerId, userId);
    if (!wallet || wallet.balance < credits) throw new MediaFault('insufficient_credits', 402);
    if (request.mode === 'image_to_video') {
      if (!reviewFirstFrame) throw new MediaFault('media_input_moderation_unavailable', 503);
      const frame = await input(userId, request.inputIds[0]);
      if (!frame || frame.user_id !== userId || frame.status !== 'ready' || !frame.sealed_key || !frame.verified_sha256) {
        throw new MediaFault('input_not_ready', 409);
      }
      await reviewFirstFrame(frame);
    }
    const moderationId = await client.generation.screen({ prompt: request.prompt, externalId: request.clientIntentId });
    return { mode: client.mode, accountId: wallet.accountId, moderationId };
  };
}

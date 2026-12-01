import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { MediaFault, mediaUuid } from '../src/lib/media-contracts';
import { createMediaSignatureVerifier, mediaOperationSigningPayload } from '../src/lib/media-operation-signatures';
import type { MediaOperation } from '../src/lib/media-operations';
import { canonicalHash } from '../src/lib/media-quotes';

export function parseMediaReconcileArgs(args: string[]) {
  if (args.length === 2 && args[0] === '--task' && mediaUuid.test(args[1])) return { taskId: args[1], dryRun: true as const };
  if (args.length === 7 && args[0] === '--write' && args[1] === '--operation' && args[3] === '--approvals' && args[5] === '--evidence' &&
    [args[2], args[4], args[6]].every(path => path && !path.startsWith('--'))) {
    return { dryRun: false as const, operationPath: args[2], approvalsPath: args[4], evidencePath: args[6] };
  }
  if (args.includes('--write')) throw new MediaFault('media_operations_unconfigured', 503);
  throw new MediaFault('usage: --task UUID | --write --operation FILE --approvals FILE --evidence FILE');
}

export async function mediaReconcileMain(args: string[]) {
  const options = parseMediaReconcileArgs(args);
  const [{ createMediaStore }, { createMediaOperations }] = await Promise.all([
    import('../src/lib/media-persistence'), import('../src/lib/media-operations'),
  ]);
  if (options.dryRun) return createMediaOperations(createMediaStore()).dryRun(options.taskId);
  const verifier = createMediaSignatureVerifier(process.env.MEDIA_OPERATION_TRUSTED_SIGNERS);
  const [raw, approvals, evidence] = await Promise.all([
    readFile(options.operationPath, 'utf8'), readFile(options.approvalsPath, 'utf8'), readFile(options.evidencePath),
  ]);
  const operation = JSON.parse(raw) as MediaOperation;
  const credential: unknown = JSON.parse(approvals);
  if (operation?.evidenceSha256 !== createHash('sha256').update(evidence).digest('hex')) throw new MediaFault('media_operation_evidence_mismatch');
  return createMediaOperations(createMediaStore(), verifier, async (id, task) => {
    const { getMediaRuntime } = await import('../src/lib/media-runtime');
    const provider = getMediaRuntime().providers.get(task.model);
    if (!provider?.modes.includes(task.mode)) throw new MediaFault('media_original_query_unconfigured', 503);
    return provider.query(id, task);
  }).apply(operation, credential);
}

async function run(args: string[]) {
  if (args.length === 3 && args[0] === '--signing-payload' && /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/.test(args[1])) {
    const operation: unknown = JSON.parse(await readFile(args[2], 'utf8'));
    return mediaOperationSigningPayload(args[1], canonicalHash(operation)).toString('utf8');
  }
  return JSON.stringify(await mediaReconcileMain(args)) + '\n';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run(process.argv.slice(2)).then(result => {
    process.stdout.write(result, () => process.exit(0));
  }, error => {
    process.stderr.write((error instanceof MediaFault ? error.code : 'media_operations_unavailable') + '\n', () => process.exit(1));
  });
}

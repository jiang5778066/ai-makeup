import { generateKeyPairSync, sign } from 'node:crypto';
import { expect, it } from 'vitest';
import { createMediaSignatureVerifier, mediaOperationSigningPayload } from './media-operation-signatures';

function fixture() {
  const scope = 'framekoi-test';
  const operationHash = 'a'.repeat(64);
  const identities = [['operator', ['media_reconcile']], ['first', ['media_approve']], ['second', ['media_approve']]] as const;
  const signers = identities.map(([subject, roles]) => {
    const { publicKey, privateKey } = generateKeyPairSync('ed25519');
    return {
      config: { subject, roles, publicKey: publicKey.export({ format: 'der', type: 'spki' }).toString('base64url') },
      proof: { subject, signature: sign(null, mediaOperationSigningPayload(scope, operationHash), privateKey).toString('base64url') },
    };
  });
  const config = { scope, signers: signers.map(entry => entry.config) };
  return { config, operationHash, credential: { operator: signers[0].proof, approvals: signers.slice(1).map(entry => entry.proof) } };
}

it('用登记公钥核验同一原操作的操作员和两名审批人', async () => {
  const { config, operationHash, credential } = fixture();
  const verify = createMediaSignatureVerifier(JSON.stringify(config));
  await expect(verify(credential, operationHash)).resolves.toEqual({
    subject: 'operator', roles: ['media_reconcile'], operationHash, approvalSubjects: ['first', 'second'],
  });
});

it('替换环境、操作摘要、审批人签名或重复审批均无法通过验签', async () => {
  const { config, operationHash, credential } = fixture();
  const verify = createMediaSignatureVerifier(JSON.stringify(config));
  const [first, second] = credential.approvals;
  const otherScope = createMediaSignatureVerifier(JSON.stringify({ ...config, scope: 'framekoi-other' }));
  await expect(otherScope(credential, operationHash)).resolves.toBeNull();
  await expect(verify(credential, 'b'.repeat(64))).resolves.toBeNull();
  await expect(verify({ ...credential, approvals: [first, { ...second, signature: first.signature }] }, operationHash)).resolves.toBeNull();
  await expect(verify({ ...credential, approvals: [first, first] }, operationHash)).resolves.toBeNull();
});

it('同一公钥不能登记多个审批身份，缺少信任配置时关闭写入口', () => {
  const { config } = fixture();
  const [operator, first, second] = config.signers;
  expect(() => createMediaSignatureVerifier(JSON.stringify({ ...config, signers: [operator, first, { ...second, publicKey: first.publicKey }] })))
    .toThrow('media_operations_unconfigured');
  expect(() => createMediaSignatureVerifier(undefined)).toThrow('media_operations_unconfigured');
});

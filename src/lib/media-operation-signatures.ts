import { createPublicKey, verify, type KeyObject } from 'node:crypto';
import { MediaFault, strictObject } from './media-contracts';
import type { MediaOperationVerifier } from './media-operations';

const label = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/;
const roles = ['media_reconcile', 'media_settlement', 'media_approve'];
const invalidConfig = () => new MediaFault('media_operations_unconfigured', 503);

function decode(value: unknown, length: number) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]+$/.test(value)) return null;
  const decoded = Buffer.from(value, 'base64url');
  return decoded.length === length && decoded.toString('base64url') === value ? decoded : null;
}

export function mediaOperationSigningPayload(scope: string, operationHash: string) {
  return Buffer.from(`framekoi-media-operation/v1\n${scope}\n${operationHash}\n`, 'utf8');
}

export function createMediaSignatureVerifier(raw: string | undefined): MediaOperationVerifier {
  const trusted = new Map<string, { key: KeyObject; roles: string[] }>();
  const keys = new Set<string>();
  let scope: string;
  try {
    if (!raw) throw invalidConfig();
    const config = strictObject(JSON.parse(raw), ['scope', 'signers']);
    if (typeof config.scope !== 'string' || !label.test(config.scope) || !Array.isArray(config.signers)) throw invalidConfig();
    scope = config.scope;
    for (const signer of config.signers) {
      const { subject, publicKey, roles: assigned } = strictObject(signer, ['subject', 'publicKey', 'roles']);
      const bytes = decode(publicKey, 44);
      if (typeof subject !== 'string' || !label.test(subject) || trusted.has(subject) || !bytes || keys.has(String(publicKey)) ||
        !Array.isArray(assigned) || !assigned.length || assigned.some(role => typeof role !== 'string' || !roles.includes(role))) throw invalidConfig();
      const key = createPublicKey({ key: bytes, format: 'der', type: 'spki' });
      if (key.asymmetricKeyType !== 'ed25519' || !key.export({ format: 'der', type: 'spki' }).equals(bytes)) throw invalidConfig();
      keys.add(String(publicKey));
      trusted.set(subject, { key, roles: assigned });
    }
    if (trusted.size < 3) throw invalidConfig();
  } catch {
    throw invalidConfig();
  }

  return async (credential, operationHash) => {
    try {
      const proof = strictObject(credential, ['operator', 'approvals']);
      const payload = mediaOperationSigningPayload(scope, operationHash);
      const check = (signed: unknown, role: string) => {
        const { subject, signature } = strictObject(signed, ['subject', 'signature']);
        const signer = typeof subject === 'string' ? trusted.get(subject) : undefined;
        const bytes = decode(signature, 64);
        if (typeof subject !== 'string' || !signer?.roles.includes(role) || !bytes || !verify(null, payload, signer.key, bytes)) return null;
        return { subject, roles: signer.roles };
      };
      const operator = check(proof.operator, 'media_reconcile');
      if (!operator || !Array.isArray(proof.approvals) || proof.approvals.length > trusted.size) return null;
      const approvalSubjects: string[] = [];
      for (const signed of proof.approvals) {
        const approval = check(signed, 'media_approve');
        if (!approval || approval.subject === operator.subject || approvalSubjects.includes(approval.subject)) return null;
        approvalSubjects.push(approval.subject);
      }
      return { ...operator, approvalSubjects, operationHash };
    } catch {
      return null;
    }
  };
}

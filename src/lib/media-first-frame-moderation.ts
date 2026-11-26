import {createHash} from 'node:crypto';
import {
  DetectFacesCommand,
  DetectLabelsCommand,
  DetectModerationLabelsCommand,
  RekognitionClient,
  type Label,
} from '@aws-sdk/client-rekognition';
import {MediaFault, type InputRecord} from './media-contracts';
import {readBounded, sniffMediaMime} from './media-security';
import {parseMediaObjectKey, type MediaObjectStorage} from './media-storage';

import {MEDIA_FIRST_FRAME_MAX_BYTES, MEDIA_FIRST_FRAME_MIME_TYPES} from './media-video-contract';
const detectableConfidence = 50;
const confirmedConfidence = 80;
const maxLabels = 1_000;
const personLabels = new Set(['Person', 'Human', 'People']);
const personCategories = new Set(['Persons', 'Person Description', 'Expressions and Emotions', 'Profession']);
const supportedCategories = new Set([
  'Nature and Outdoors', 'Plants and Flowers', 'Buildings and Architecture', 'Popular Landmarks',
  'Everyday Objects', 'Apparel and Accessories', 'Beauty and Personal Care', 'Food and Beverage',
  'Furniture and Furnishings', 'Home Appliances', 'Kitchen and Dining', 'Technology and Computing',
  'Tools and Machinery', 'Toys and Gaming', 'Vehicles and Automotive',
]);

type FirstFrameModerationOptions = {
  client?: Pick<RekognitionClient, 'send'>;
  env?: NodeJS.ProcessEnv;
};

const invalidInput = () => new MediaFault('media_first_frame_input_invalid');
const unavailable = () => new MediaFault('media_first_frame_unavailable', 503);

function sealedFirstFrame(input: InputRecord) {
  const {sealed_key: key, verified_mime: mime, verified_bytes: bytes, verified_sha256: hash} = input;
  if (input.status !== 'ready' || !key || !mime || !bytes || !Number.isSafeInteger(bytes) || bytes < 1 ||
      !hash || hash.length !== 64 || !/^[a-f0-9]{64}$/.test(hash) ||
      mime !== input.expected_mime || bytes !== input.expected_bytes || hash !== input.expected_sha256) {
    throw invalidInput();
  }

  let path: ReturnType<typeof parseMediaObjectKey>;
  try { path = parseMediaObjectKey(key); } catch { throw invalidInput(); }
  if (path.kind !== 'inputs' || path.owner !== input.user_id || path.recordId !== input.id ||
      key.split('/')[4] !== hash) {
    throw invalidInput();
  }
  if (!MEDIA_FIRST_FRAME_MIME_TYPES.some(value => mime === value)) throw new MediaFault('media_first_frame_format_unsupported');
  if (!key.endsWith(`.${mime.slice(6)}`)) throw invalidInput();
  if (bytes > MEDIA_FIRST_FRAME_MAX_BYTES) throw new MediaFault('media_first_frame_too_large', 413);
  return {key, mime, bytes, hash};
}

async function readFirstFrame(objects: MediaObjectStorage, input: InputRecord) {
  const sealed = sealedFirstFrame(input);
  let bytes: Buffer;
  try {
    bytes = await readBounded(await objects.read(sealed.key), sealed.bytes);
  } catch (error) {
    if (error instanceof MediaFault && error.code === 'media_too_large') throw invalidInput();
    throw unavailable();
  }
  if (bytes.length !== sealed.bytes || sniffMediaMime(bytes) !== sealed.mime ||
      createHash('sha256').update(bytes).digest('hex') !== sealed.hash) {
    throw invalidInput();
  }
  return bytes;
}

function confidence(value: number | undefined) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 100) throw unavailable();
  return value;
}

function hasPersonLabel(label: Label) {
  return personLabels.has(label.Name ?? '') ||
    label.Parents?.some(({Name}) => personLabels.has(Name ?? '')) ||
    label.Aliases?.some(({Name}) => personLabels.has(Name ?? '')) ||
    label.Categories?.some(({Name}) => personCategories.has(Name ?? ''));
}

async function checkFirstFrame(client: Pick<RekognitionClient, 'send'>, bytes: Buffer) {
  const Image = {Bytes: bytes};
  const options = {abortSignal: AbortSignal.timeout(8_000)};
  const [content, subjects, faces] = await Promise.all([
    client.send(new DetectModerationLabelsCommand({Image, MinConfidence: detectableConfidence}), options),
    client.send(new DetectLabelsCommand({
      Image, Features: ['GENERAL_LABELS'], MinConfidence: detectableConfidence, MaxLabels: maxLabels,
    }), options),
    client.send(new DetectFacesCommand({Image}), options),
  ]).catch(() => { throw unavailable(); });

  const moderationLabels = content?.ModerationLabels;
  const labels = subjects?.Labels;
  const faceDetails = faces?.FaceDetails;
  if (!Array.isArray(moderationLabels) || !Array.isArray(labels) || !Array.isArray(faceDetails)) throw unavailable();

  const contentSignals = moderationLabels.map((label) => confidence(label?.Confidence));
  const faceSignals = faceDetails.map((face) => confidence(face?.Confidence));
  const personSignals: number[] = [];
  let supportedSubject = false;
  for (const label of labels) {
    if (!label?.Name?.trim()) throw unavailable();
    const certainty = confidence(label.Confidence);
    if (hasPersonLabel(label)) personSignals.push(certainty);
    if (certainty >= confirmedConfidence && label.Categories?.some(({Name}) => supportedCategories.has(Name ?? ''))) {
      supportedSubject = true;
    }
  }

  if (contentSignals.some((value) => value >= confirmedConfidence)) {
    throw new MediaFault('media_first_frame_content_rejected');
  }
  if (faceSignals.some((value) => value >= confirmedConfidence) || personSignals.some((value) => value >= confirmedConfidence)) {
    throw new MediaFault('media_first_frame_person_rejected');
  }
  if (contentSignals.length || faceSignals.length || personSignals.length || !supportedSubject || labels.length >= maxLabels) {
    throw new MediaFault('media_first_frame_uncertain');
  }
}

function configuredRekognition(env: NodeJS.ProcessEnv) {
  const region = env.AWS_REGION?.trim();
  const accessKeyId = env.AWS_ACCESS_KEY_ID?.trim();
  const secretAccessKey = env.AWS_SECRET_ACCESS_KEY?.trim();
  if (env.MEDIA_FIRST_FRAME_MODERATION !== 'aws-rekognition' || !region || !accessKeyId || !secretAccessKey) return;
  return new RekognitionClient({
    region,
    credentials: {accessKeyId, secretAccessKey, sessionToken: env.AWS_SESSION_TOKEN?.trim() || undefined},
    maxAttempts: 1,
  });
}

export function createMediaFirstFrameModeration(objects: MediaObjectStorage, options: FirstFrameModerationOptions = {}) {
  const client = options.client ?? configuredRekognition(options.env ?? process.env);
  if (!client) return undefined;
  return async (input: InputRecord): Promise<void> => {
    const bytes = await readFirstFrame(objects, input);
    try { await checkFirstFrame(client, bytes); } catch (error) {
      if (error instanceof MediaFault) throw error;
      throw unavailable();
    }
  };
}

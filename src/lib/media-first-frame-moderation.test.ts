// @vitest-environment node
import {createHash} from 'node:crypto';
import {
  DetectFacesCommand,
  DetectLabelsCommand,
  DetectModerationLabelsCommand,
  type Label,
  type RekognitionClient,
} from '@aws-sdk/client-rekognition';
import {expect, it, vi} from 'vitest';
import type {InputRecord} from './media-contracts';
import {createMediaFirstFrameModeration} from './media-first-frame-moderation';
import type {MediaObjectStorage} from './media-storage';

const userId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const inputId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const objectId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLttAAAAABJRU5ErkJggg==', 'base64');
const sha256 = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');

type Command = DetectModerationLabelsCommand | DetectLabelsCommand | DetectFacesCommand;

function fixture(bytes = png, mime = 'image/png') {
  const hash = sha256(bytes);
  const input: InputRecord = {
    id: inputId,
    user_id: userId,
    status: 'ready',
    staging_key: `media/staging/${userId}/${inputId}`,
    sealed_key: `media/inputs/${userId}/${inputId}/${hash}/${objectId}.${mime.split('/')[1]}`,
    expected_mime: mime,
    expected_bytes: bytes.length,
    expected_sha256: hash,
    verified_mime: mime,
    verified_bytes: bytes.length,
    verified_sha256: hash,
    expires_at: '2099-01-01T00:00:00Z',
  };
  const objects: MediaObjectStorage = {
    read: vi.fn(async () => (async function* () { yield bytes; })()),
    putImmutable: vi.fn(),
    signPut: vi.fn(),
    signGet: vi.fn(),
  };
  const moderation = vi.fn(async (): Promise<unknown> => ({ModerationLabels: []}));
  const labels = vi.fn(async (): Promise<unknown> => ({
    Labels: [{Name: 'Nature', Confidence: 99, Categories: [{Name: 'Nature and Outdoors'}]}],
  }));
  const faces = vi.fn(async (): Promise<unknown> => ({FaceDetails: []}));
  const send = vi.fn(async (command: Command) => {
    if (command instanceof DetectModerationLabelsCommand) return moderation();
    if (command instanceof DetectLabelsCommand) return labels();
    if (command instanceof DetectFacesCommand) return faces();
    throw new Error('测试收到未知命令');
  });
  const check = createMediaFirstFrameModeration(objects, {
    client: {send} as unknown as Pick<RekognitionClient, 'send'>,
  })!;
  return {input, objects, moderation, labels, faces, send, check};
}

it('未启用或 AWS 凭据缺失时不构造审核器', () => {
  const {objects} = fixture();
  expect(createMediaFirstFrameModeration(objects, {env: {NODE_ENV: 'test', AWS_REGION: 'us-east-1'}})).toBeUndefined();
  expect(createMediaFirstFrameModeration(objects, {env: {
    NODE_ENV: 'test', MEDIA_FIRST_FRAME_MODERATION: 'aws-rekognition', AWS_REGION: 'us-east-1',
  }})).toBeUndefined();
  expect(createMediaFirstFrameModeration(objects, {env: {
    NODE_ENV: 'test', AWS_REGION: 'us-east-1', AWS_ACCESS_KEY_ID: 'offline-test', AWS_SECRET_ACCESS_KEY: 'offline-test',
  }})).toBeUndefined();
});

it.each([
  ['风景', 'Nature', 'Nature and Outdoors'],
  ['产品', 'Mobile Phone', 'Technology and Computing'],
])('对无人物%s检查同一封存原字节后放行', async (_description, name, category) => {
  const f = fixture();
  f.labels.mockResolvedValueOnce({Labels: [{Name: name, Confidence: 99, Categories: [{Name: category}]}]});
  await expect(f.check(f.input)).resolves.toBeUndefined();
  expect(f.objects.read).toHaveBeenCalledExactlyOnceWith(f.input.sealed_key);
  expect(f.objects.signGet).not.toHaveBeenCalled();
  expect(f.send).toHaveBeenCalledTimes(3);
  for (const [command] of f.send.mock.calls) {
    expect(command.input.Image).toEqual({Bytes: png});
  }
});

it.each([
  ['待封存', {status: 'uploading'}],
  ['他人记录', {user_id: objectId}],
  ['不同输入记录', {id: objectId}],
  ['未封存对象', {sealed_key: `media/staging/${userId}/${inputId}`}],
  ['不同哈希的封存路径', {sealed_key: `media/inputs/${userId}/${inputId}/${'f'.repeat(64)}/${objectId}.png`}],
  ['封存后元数据不一致', {expected_mime: 'image/jpeg'}],
] as const)('拒绝%s且在读对象和联系 AWS 前退出', async (_description, override) => {
  const f = fixture();
  await expect(f.check({...f.input, ...override})).rejects.toMatchObject({code: 'media_first_frame_input_invalid'});
  expect(f.objects.read).not.toHaveBeenCalled();
  expect(f.send).not.toHaveBeenCalled();
});

it.each([
  ['长度上溢', Buffer.concat([png, Buffer.from([0])])],
  ['长度下溢', png.subarray(0, -1)],
  ['同长度异哈希', Buffer.concat([png.subarray(0, -1), Buffer.from([0])])],
])('拒绝封存对象%s且不联系 AWS', async (_description, returned) => {
  const f = fixture();
  vi.mocked(f.objects.read).mockResolvedValueOnce((async function* () { yield returned; })());
  await expect(f.check(f.input)).rejects.toMatchObject({code: 'media_first_frame_input_invalid'});
  expect(f.send).not.toHaveBeenCalled();
});

it('拒绝与封存元数据不符的实际 MIME', async () => {
  const f = fixture(png, 'image/jpeg');
  await expect(f.check(f.input)).rejects.toMatchObject({code: 'media_first_frame_input_invalid'});
  expect(f.send).not.toHaveBeenCalled();
});

it('对 WebP 和超过 AWS 字节上限的文件返回不同错误', async () => {
  const webp = fixture(png, 'image/webp');
  const tooBig = fixture(Buffer.alloc(5_242_881));
  await expect(webp.check(webp.input)).rejects.toMatchObject({code: 'media_first_frame_format_unsupported', status: 422});
  await expect(tooBig.check(tooBig.input)).rejects.toMatchObject({code: 'media_first_frame_too_large', status: 413});
  expect(webp.objects.read).not.toHaveBeenCalled();
  expect(tooBig.objects.read).not.toHaveBeenCalled();
});

it('已确认的内容风险和模糊的风险信号均阻止放行', async () => {
  const f = fixture();
  f.moderation.mockResolvedValueOnce({ModerationLabels: [{Name: 'Graphic Violence', Confidence: 99}]});
  await expect(f.check(f.input)).rejects.toMatchObject({code: 'media_first_frame_content_rejected', status: 422});
  f.moderation.mockResolvedValueOnce({ModerationLabels: [{Name: 'Graphic Violence', Confidence: 65}]});
  await expect(f.check(f.input)).rejects.toMatchObject({code: 'media_first_frame_uncertain', status: 422});
});

it.each<Label>([
  {Name: 'Person', Confidence: 99},
  {Name: 'Human', Confidence: 99},
  {Name: 'Pedestrian', Parents: [{Name: 'Person'}], Confidence: 99},
  {Name: 'Hair', Categories: [{Name: 'Person Description'}], Confidence: 99},
])('即使人脸未检出也拒绝人物标签 $Name', async (label) => {
  const f = fixture();
  f.labels.mockResolvedValueOnce({Labels: [label]});
  await expect(f.check(f.input)).rejects.toMatchObject({code: 'media_first_frame_person_rejected', status: 422});
});

it('单独的肯定人脸信号拒绝，低置信人物或人脸信号不放行', async () => {
  const f = fixture();
  f.faces.mockResolvedValueOnce({FaceDetails: [{Confidence: 99}]});
  await expect(f.check(f.input)).rejects.toMatchObject({code: 'media_first_frame_person_rejected'});
  f.faces.mockResolvedValueOnce({FaceDetails: [{Confidence: 62}]});
  await expect(f.check(f.input)).rejects.toMatchObject({code: 'media_first_frame_uncertain'});
  f.labels.mockResolvedValueOnce({Labels: [{Name: 'Person', Confidence: 62}]});
  await expect(f.check(f.input)).rejects.toMatchObject({code: 'media_first_frame_uncertain'});
});

it('未识别出允许的风景或产品内容时不放行', async () => {
  const f = fixture();
  f.labels.mockResolvedValueOnce({Labels: []});
  await expect(f.check(f.input)).rejects.toMatchObject({code: 'media_first_frame_uncertain'});
  f.labels.mockResolvedValueOnce({Labels: [{Name: 'Color', Confidence: 99, Categories: [{Name: 'Colors and Visual Composition'}]}]});
  await expect(f.check(f.input)).rejects.toMatchObject({code: 'media_first_frame_uncertain'});
});

it('上游或存储故障只返回通用错误，缺项或畸形的 AWS 响应也不放行', async () => {
  const f = fixture();
  f.moderation.mockRejectedValueOnce(new Error('敏感上游错误'));
  await expect(f.check(f.input)).rejects.toMatchObject({message: 'media_first_frame_unavailable', status: 503});
  f.faces.mockResolvedValueOnce({});
  await expect(f.check(f.input)).rejects.toMatchObject({code: 'media_first_frame_unavailable', status: 503});
  f.labels.mockResolvedValueOnce({Labels: [{Name: 'Person'}]});
  await expect(f.check(f.input)).rejects.toMatchObject({code: 'media_first_frame_unavailable', status: 503});
  vi.mocked(f.objects.read).mockRejectedValueOnce(new Error('敏感存储错误'));
  await expect(f.check(f.input)).rejects.toMatchObject({message: 'media_first_frame_unavailable', status: 503});
});

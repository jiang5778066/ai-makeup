// 首版网站视频统一为1秒480p；仅允许有界的成片帧时长偏差。
export const MEDIA_VIDEO_SECONDS=1;
export const MEDIA_VIDEO_MAX_BYTES=45*1024*1024;
export const MEDIA_VIDEO_MIN_MS=950;
export const MEDIA_VIDEO_MAX_MS=1100;
export const MEDIA_VIDEO_MAX_FRAMES=66;
export const MEDIA_FIRST_FRAME_MAX_BYTES=5*1024*1024;
export const MEDIA_FIRST_FRAME_MIME_TYPES=['image/jpeg','image/png'] as const;

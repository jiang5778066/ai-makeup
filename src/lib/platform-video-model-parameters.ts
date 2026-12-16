import type { GeneratorState, GeneratorParameters } from "./platform-generator-parameters";
import type { AdditionalVideoModelPath, GeneratorMode, GeneratorPath, VideoModelPath, CoreVideoModelPath, GeneratorConfig } from "./platform-generator-data";
import { generatorConfig, generatorModel, normalizeParameters } from "./platform-generator-parameters";
import { generatorModels } from "./platform-generator-data";
import { generatorSelectionKey } from "./platform-generator-session";

// 表单与导航只依赖型号、路径和可用参数，页面正文由服务端单独加载。
export const additionalModelDefaults = {
  "/ai-video-models/grok-imagine": "grok-imagine",
  "/ai-video-models/mindvideo-ai": "wan-3-0",
  "/ai-video-models/sora-2": "",
  "/ai-video-models/veo-3": "veo-3-1-fast",
  "/ai-video-models/vheer": "lanta-2-1",
} satisfies Record<AdditionalVideoModelPath, string>;
export const additionalVideoModelPaths = Object.keys(additionalModelDefaults) as AdditionalVideoModelPath[];
export function isAdditionalVideoModelPath(path: string): path is AdditionalVideoModelPath { return Object.hasOwn(additionalModelDefaults, path); }
export const additionalSelectableModels: Record<GeneratorMode, string[]> = {
  "image": [
    "lanta-2-1",
    "wan-2-2-spicy",
    "grok-imagine-video-1-5",
    "minimax-h3",
    "wan-3-0",
    "wan-3-0-pro",
    "wan-3-0-prime",
    "wan-3-0-prime-pro",
    "wan-2-7-spicy",
    "wan-2-7",
    "wan-2-6",
    "wan-2-5",
    "wan-2-2",
    "seedance-2-0-fast",
    "seedance-2-0",
    "happy-horse-1-1",
    "happy-horse-1-0",
    "grok-imagine",
    "kling-3-0",
    "kling-4-0",
    "kling-2-6",
    "kling-2-5-turbo",
    "veo-3-1-fast",
    "veo-3-1"
  ],
  "text": [
    "wan-3-0",
    "wan-3-0-pro",
    "wan-3-0-prime",
    "wan-3-0-prime-pro",
    "minimax-h3",
    "wan-2-7",
    "wan-2-6",
    "wan-2-5",
    "happy-horse-1-1",
    "happy-horse-1-0",
    "grok-imagine",
    "seedance-2-0-fast",
    "seedance-2-0",
    "kling-4-0",
    "kling-2-6",
    "kling-2-5-turbo",
    "veo-3-1-fast",
    "veo-3-1",
    "wan-2-2"
  ]
};
export function additionalDefaultModel(path: AdditionalVideoModelPath, mode: GeneratorMode): string {
  return path === "/ai-video-models/vheer" && mode === "text" ? "veo-3-1-fast" : additionalModelDefaults[path];
}

export const coreModelDetails = {
  "/ai-video-models/kling-ai": { catalogId: "kling-ai", defaultModel: "kling-2-6", faqBehavior: "multiple" },
  "/ai-video-models/kling-3-0": { catalogId: "kling-3-0", defaultModel: "kling-3-0", faqBehavior: "single" },
  "/ai-video-models/seedance-2-0": { catalogId: "seedance", defaultModel: "seedance-2-0", faqBehavior: "single" },
  "/ai-video-models/happy-horse-1-0": { catalogId: "happy-horse", defaultModel: "happy-horse-1-0", faqBehavior: "single" },
} as const satisfies Record<CoreVideoModelPath, { catalogId: string; defaultModel: string; faqBehavior: "multiple" | "single" }>;

export const coreVideoModelPaths = Object.keys(coreModelDetails) as CoreVideoModelPath[];
export const videoModelPaths: VideoModelPath[] = [...coreVideoModelPaths, ...additionalVideoModelPaths];
export function isVideoModelPath(path: string): path is VideoModelPath {
  return Object.hasOwn(coreModelDetails, path) || isAdditionalVideoModelPath(path);
}

const queryKeys = ["model", "mode", "tab", "duration", "resolution", "ratio", "sound", "multishot"] as const;
const modeFromQuery = (query: URLSearchParams): GeneratorMode => {
  const mode = query.get("mode");
  if (mode === "image-to-video") return "image";
  if (mode === "text-to-video") return "text";
  return query.get("tab") === "text" ? "text" : "image";
};
function identity(id: string | null) {
  if (!id) return null;
  return generatorModels.find((model) => model.id === id || model.referenceId === id) ?? null;
}
function defaultForMode(path: VideoModelPath, mode: GeneratorMode) {
  if (isAdditionalVideoModelPath(path)) return additionalDefaultModel(path, mode);
  if (path === "/ai-video-models/kling-3-0" && mode === "text") return "kling-2-6";
  return coreModelDetails[path].defaultModel;
}
function gated(path: VideoModelPath, model: string, mode: GeneratorMode, duration: number) {
  if (isAdditionalVideoModelPath(path)) return path === "/ai-video-models/sora-2" && model === "" && duration === 15 || path === "/ai-video-models/veo-3" && model === "veo-3-1-fast" && duration === 8 || path === "/ai-video-models/vheer" && mode === "image" && model === "lanta-2-1" && duration === 8;
  if ((path === "/ai-video-models/kling-ai" || path === "/ai-video-models/kling-3-0") && model === "kling-2-6" && [5, 10].includes(duration)) return true;
  return path === "/ai-video-models/kling-3-0" && model === "kling-3-0" && mode === "image" && [5, 10, 15].includes(duration);
}
function normalized(path: VideoModelPath, modelId: string, mode: GeneratorMode, parameters: GeneratorParameters) {
  if (path === "/ai-video-models/sora-2" && modelId === "") return normalizeUnselectedParameters(mode, parameters);
  const model = generatorModel(modelId);
  if (!model?.modes[mode]) return {};
  const next = normalizeParameters(model, mode, parameters);
  if (!isAdditionalVideoModelPath(path) && gated(path, model.id, mode, next.duration ?? 0)) next.duration = model.modes[mode]?.durations?.[0];
  return next;
}

export function initializeVideoModel(path: VideoModelPath, rawQuery: string): GeneratorState {
  const query = new URLSearchParams(rawQuery.split("#")[0]);
  const mode = modeFromQuery(query);
  const requested = identity(query.get("model"));
  const issues: string[] = [];
  if (query.get("mode") && !["image-to-video", "text-to-video"].includes(query.get("mode")!)) issues.push("unknown-mode");
  if (query.get("mode") && query.get("tab") && (mode === "image") !== (query.get("tab") === "image")) issues.push("mode-tab-conflict");
  if (query.has("model") && !requested) issues.push("unknown-model");
  let modelId: string = defaultForMode(path, mode);
  if (requested?.kind === "video" && requested.modes[mode] && selectableVideoModels(path, mode).includes(requested.id)) modelId = requested.id;
  else if (requested) {
    issues.push("unsupported-model-mode");
    if (requested.id !== modelId) issues.push("path-model-conflict");
  }
  if (requested && requested.id !== modelId && requested.modes[mode]) issues.push("path-model-conflict");

  const config = videoModelConfig({path, model:modelId, mode});
  // Mind图SSR与核定text首次合同仅用于初始化，后续用户合法编辑不回放。
  const parameters: GeneratorParameters = path === "/ai-video-models/mindvideo-ai" && modelId === "wan-3-0" ? {duration:5, ratio:"1:1", resolution:"480P", sound:true} : {};
  for (const key of ["duration", "resolution", "ratio", "sound", "multishot"] as const) {
    const raw = query.get(key);
    if (raw === null) continue;
    if (key === "duration") {
      if (!/^(0|[1-9]\d*)$/.test(raw) || !Number.isSafeInteger(Number(raw))) { issues.push("invalid-parameter:duration"); continue; }
      const value = Number(raw);
      if (!config?.durations?.includes(value) && !(config?.durationRange && value >= config.durationRange[0] && value <= config.durationRange[1])) { issues.push("unsupported-parameter:duration"); continue; }
      if (gated(path, modelId, mode, value)) { issues.push("gated-parameter:duration"); continue; }
      parameters.duration = value;
    } else if (key === "sound" || key === "multishot") {
      if (raw !== "true" && raw !== "false") { issues.push(`invalid-parameter:${key}`); continue; }
      if (!config?.[key]) { issues.push(`unsupported-parameter:${key}`); continue; }
      parameters[key] = raw === "true";
    } else {
      const allowed = key === "ratio" ? config?.ratios : config?.resolutions;
      if (!allowed?.includes(raw)) { issues.push(`unsupported-parameter:${key}`); continue; }
      parameters[key] = raw;
    }
  }
  const defaults = normalized(path, modelId, mode, parameters);
  return {
    path: path as GeneratorPath,
    mode,
    model: modelId,
    prompt: "",
    parameters: defaults,
    issues: [...new Set(issues)],
  };
}

export function normalizeVideoModelState(state: GeneratorState): GeneratorState {
  if (!isVideoModelPath(state.path)) return state;
  const current = generatorModel(state.model);
  const empty = state.path === "/ai-video-models/sora-2" && state.model === "";
  const modelId = empty ? "" : selectableVideoModels(state.path, state.mode).includes(state.model) && current?.modes[state.mode] ? state.model : defaultForMode(state.path, state.mode);
  return { ...state, model: modelId, parameters: normalized(state.path, modelId, state.mode, state.parameters) };
}

export function changeVideoModelMode(state: GeneratorState, mode: GeneratorMode): GeneratorState {
  if (!isVideoModelPath(state.path) || mode === state.mode) return state;
  const model = generatorModel(state.model);
  const modelId = model?.modes[mode] ? model.id : defaultForMode(state.path, mode);
  const next = normalizeVideoModelState({ ...state, mode, model: modelId });
  return { ...next, issues: state.issues.filter((issue) => !["unsupported-mode", "unsupported-model-mode", "path-model-conflict", "unknown-mode", "mode-tab-conflict", "model-fallback"].includes(issue)).concat(next.model !== state.model ? ["model-fallback"] : []) };
}

export function changeVideoModelSelection(state: GeneratorState, modelId: string): GeneratorState {
  if (!isVideoModelPath(state.path)) return state;
  if (state.path === "/ai-video-models/sora-2" && modelId === "") return normalizeVideoModelState({...state, model:"", issues:state.issues.filter(issue => !["unsupported-model-mode","unsupported-mode","unknown-model","path-model-conflict","model-fallback"].includes(issue))});
  const model = generatorModel(modelId);
  if (!model?.modes[state.mode] || !selectableVideoModels(state.path, state.mode).includes(modelId)) return { ...state, issues: [...new Set([...state.issues, "unsupported-model-mode"])] };
  return normalizeVideoModelState({ ...state, model: model.id, issues: state.issues.filter((issue) => !["unsupported-model-mode", "unsupported-mode", "unknown-model", "path-model-conflict", "model-fallback"].includes(issue)) });
}

export function videoModelDurationGated(state: Pick<GeneratorState, "path" | "model" | "mode">, duration: number) {
  return isVideoModelPath(state.path) && gated(state.path, state.model, state.mode, duration);
}

export function selectableVideoModels(path: VideoModelPath, mode: GeneratorMode): string[] {
  if (isAdditionalVideoModelPath(path)) return additionalSelectableModels[mode].filter(id => Boolean(generatorModel(id)?.modes[mode]));
  const ids: Record<CoreVideoModelPath, string[]> = {
    "/ai-video-models/kling-ai": mode === "image" ? ["kling-2-6", "lanta-2-1", "wan-3-0", "wan-2-2-spicy", "kling-4-0", "grok-imagine-video-1-5", "seedance-2-0", "minimax-h3"] : ["kling-2-6"],
    "/ai-video-models/kling-3-0": mode === "image" ? ["kling-3-0", "kling-2-6", "lanta-2-1", "wan-3-0", "wan-2-2-spicy", "kling-4-0"] : ["kling-2-6"],
    "/ai-video-models/seedance-2-0": mode === "image" ? ["seedance-2-0", "seedance-2-0-fast", "lanta-2-1", "wan-3-0", "wan-2-2-spicy", "kling-4-0", "grok-imagine-video-1-5", "minimax-h3"] : ["seedance-2-0", "seedance-2-0-fast"],
    "/ai-video-models/happy-horse-1-0": ["happy-horse-1-0", "happy-horse-1-1"],
  };
  return ids[path].filter((id) => Boolean(generatorModel(id)?.modes[mode]));
}

export function restoreVideoModel(path: VideoModelPath, mode: GeneratorMode): string {
  return defaultForMode(path, mode);
}

// 显式恢复是用户操作；仅Mind核定默认同时恢复四个相关字段，不重放URL。
export function restoreVideoModelState(state: GeneratorState): GeneratorState {
  if (!isVideoModelPath(state.path)) return state;
  const restored=changeVideoModelSelection(state,restoreVideoModel(state.path,state.mode));
  if(state.path !== "/ai-video-models/mindvideo-ai") return restored;
  return {...restored,parameters:{duration:5,ratio:"1:1",resolution:"480P",sound:true},issues:restored.issues.filter(issue=>!["duration","ratio","resolution","sound"].some(field=>issue.endsWith(`:${field}`)))};
}

export function videoModelSelectionKey(path: VideoModelPath, rawQuery: string) {
  const query = new URLSearchParams(rawQuery.split("#")[0]);
  return JSON.stringify([generatorSelectionKey(path, rawQuery), ...queryKeys.map((key) => query.get(key))]);
}


const videoParameterFields = ["duration", "resolution", "ratio", "sound", "multishot"] as const;
type VideoParameterField = typeof videoParameterFields[number];
export type VideoModelIssueDescription = {
  code: string;
  field?: VideoParameterField;
  availability?: "unavailable" | "gated" | "available";
};

// 只投影原URL拒绝事实与当前能力；不重新初始化、应用URL值或写入会话。
export function describeVideoModelIssues(state: GeneratorState, rawQuery: string): VideoModelIssueDescription[] {
  const query = new URLSearchParams(rawQuery.split("#")[0]);
  const config = videoModelConfig(state);
  const result: VideoModelIssueDescription[] = [];
  for (const code of new Set(state.issues)) {
    if (code === "path-model-conflict" && state.issues.includes("unsupported-model-mode")) continue;
    const field = videoParameterFields.find((key) => code.endsWith(`:${key}`));
    if (!field) { result.push({ code }); continue; }
    const raw = query.get(field);
    let available = false;
    let gatedNow = false;
    if (raw !== null && config) {
      if (field === "duration") {
        const duration = Number(raw);
        available = /^(0|[1-9]\d*)$/.test(raw) && Number.isSafeInteger(duration) && (!!config.durations?.includes(duration) || !!config.durationRange && duration >= config.durationRange[0] && duration <= config.durationRange[1]);
        gatedNow = available && videoModelDurationGated(state, duration);
      } else if (field === "sound" || field === "multishot") available = !!config[field] && (raw === "true" || raw === "false");
      else available = (field === "ratio" ? config.ratios : config.resolutions).includes(raw);
    }
    result.push({ code, field, availability: gatedNow ? "gated" : available ? "available" : "unavailable" });
  }
  return result;
}

// 空选只在Sora本批边界表达；共享registry和session仍保原形状。
export function videoModelConfig(state: Pick<GeneratorState, "path" | "model" | "mode">): GeneratorConfig | undefined {
  if (state.path === "/ai-video-models/sora-2" && state.model === "") return {promptLimit:1000, ratios:state.mode === "text" ? ["9:16", "16:9"] : [], resolutions:[], durations:[10,15], ...(state.mode === "image" ? {reference:{max:1, accept:"image/*", maxBytes:10*1024*1024, localByteLimit:true}} : {})};
  return generatorConfig(state);
}
function normalizeUnselectedParameters(mode: GeneratorMode, old: GeneratorParameters): GeneratorParameters {
  return {duration:10, ...(mode === "text" ? {ratio:["9:16","16:9"].includes(old.ratio ?? "") ? old.ratio : "9:16"} : {})};
}

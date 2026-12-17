import type { Locale } from "@/lib/i18n";

export const browPreviewPath = "/ai-eyebrow";
export const browSamplePath = "/images/eyebrow/original.webp";

export type BrowPreviewSource = "sample" | "photo" | "camera";

const copy = {
  en: {
    title: "Eyebrow Filter: Try Brow Colors Online",
    heading: "See how different brow colors look on you",
    description: "Choose a front-facing photo, pick a brow color, and adjust the intensity. The preview runs in your browser. No sign-up needed.",
    cta: "Try a brow color",
    comparison: "The same shade at two strengths",
    frames: ["Original", "Soft brown, 30%", "Soft brown, 85%"],
    caption: "We ran this preview on a synthetic portrait. Only the brow overlay changes.",
    instructions: "Use a photo that shows both brows",
    steps: "Face the camera and keep your hair out of the way. Choose a shade, then start with the slider low so you can still see the texture of your brows.",
    questions: [
      ["How do I compare eyebrow colors?", "Try Soft brown and Warm brown at 30% on one photo in daylight. Compare the brow tails with your hair roots. If the tails still fade into the background, switch to Deep brown or Brown-black before raising the intensity."],
      ["Will it change my brow shape?", "No. It adds color over the brows in your photo. It won't move your brow arch or cover stray hairs outside that area."],
      ["What if the tool can't find my face?", "Try a clear photo of one person looking straight at the camera. If a brow is in shadow, take the photo again facing a window."],
      ["Is my photo uploaded?", "No. On this page your photo or live camera frames stay in your browser."]
    ]
  },
  "zh-CN": {
    title: "在线试眉色｜用自己的照片预览",
    heading: "换个眉色，看看上脸效果",
    description: "选一张正脸照，换个眉色，再拖动滑块调深浅。预览在浏览器里完成，不用注册。",
    cta: "试个眉色",
    comparison: "同一个颜色，涂浅一点和深一点",
    frames: ["原图", "柔棕，30%", "柔棕，85%"],
    caption: "示例用的是虚拟人物，效果由本站实测生成，只叠加了眉部颜色。",
    instructions: "拍照时露出两边眉毛",
    steps: "正对镜头，把挡住眉毛的头发拨开。选好颜色后先把强度调低，看看还留不留得住原来的眉毛纹理。",
    questions: [
      ["怎么比较四种眉色？", "用同一张自然光照片，先把强度调到 30%，比较柔棕和暖棕，看看眉尾与发根的颜色是否协调。如果眉尾还是不够清晰，先换深棕或棕黑，再考虑提高强度。"],
      ["会改变我原来的眉形吗？", "不会。工具只在原来的眉毛位置加色，不会抬高眉峰，也不会去掉眉毛周围的杂毛。"],
      ["识别不到脸怎么办？", "换一张光线均匀的单人正脸照。如果有一边眉毛藏在阴影里，可以面对窗户重拍一张。"],
      ["照片会上传吗？", "不会。这个页面的照片和摄像头画面都留在浏览器里。"]
    ]
  }
} as const;

export const browPreviewCopy = (locale: Locale) => copy[locale];

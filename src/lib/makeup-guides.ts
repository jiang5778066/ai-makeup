import type { Locale } from "./i18n";
import { MAKEUP_PRESETS, type MakeupConfig, type MakeupPart } from "./makeup";

export const makeupToolSlugs: Record<MakeupPart, string> = {
  lipstick: "ai-lipstick-try-on",
  foundation: "ai-foundation-makeup",
  blush: "ai-blush-makeup",
  eyeshadow: "ai-eyeshadow",
  eyeliner: "ai-eyeliner",
  mascara: "ai-mascara",
  brows: "ai-eyebrow",
  contour: "ai-contour-makeup",
  highlight: "ai-highlighter-makeup"
};

type GuideCopy = {
  name: string;
  title: string;
  description: string;
  intro: string;
  steps: [string, string][];
  tip: [string, string];
};

export type MakeupGuide = {
  path: string;
  photo: string;
  recipe: [part: MakeupPart, preset: string, intensity: number][];
} & Record<Locale, GuideCopy>;

export const makeupGuides: MakeupGuide[] = [
  {
    path: "/makeup-guides/no-makeup-makeup",
    photo: "/images/makeup-demo/natural.webp",
    recipe: [["blush", "soft-rose", 22], ["mascara", "natural", 25], ["lipstick", "rosewood", 18]],
    en: {
      name: "No makeup makeup",
      title: "No Makeup Makeup Tutorial for a Natural Look",
      description: "Learn a light no makeup makeup routine with spot coverage, soft cheeks and a blotted lip. Preview three subtle layers on your photo for free.",
      intro: "For a barely there look, leave some skin untouched. A little color on the cheeks and lips helps the areas with concealer blend into the rest of your face.",
      steps: [
        ["Start with a small mirror, finish with a big one", "In daylight, put a pinhead of concealer only where you want to even the tone. Tap outward with a fingertip. Step back to arm’s length before deciding whether you need more."],
        ["Borrow a color from your lips", "Choose a sheer blush close to your natural lip color. Pat it onto the fullest part of the cheek with one finger and diffuse the edge with a clean finger. Leave the high points of the face bare."],
        ["Keep the lashes separate", "Comb the brows into place. Wipe excess mascara from the wand, then touch the upper lashes at the roots and pull through once. Skip liner if the roots already look defined."],
        ["Press on a lip tint", "Tap a little rosewood or berry color onto the middle of the lips. Press your lips together, then blot once. Check that the lip edge still looks like your own at conversational distance."]
      ],
      tip: ["Why does my base still look heavy?", "Check the edges around your nose and hairline. Press a barely damp sponge over any buildup before adding powder. In the preview, start with foundation off so you can judge the color layers alone."]
    },
    "zh-CN": {
      name: "伪素颜妆",
      title: "伪素颜妆教程｜局部遮瑕、自然腮红和轻薄唇色",
      description: "从局部遮瑕到轻刷睫毛，四步画出自然伪素颜妆。用自己的照片免费试柔玫瑰腮红、自然睫毛和玫瑰木唇色。",
      intro: "想保留素颜感，先给皮肤留一些不上底妆的地方。脸颊和嘴唇带一点血色，遮过瑕的区域也更容易融进原来的肤色。",
      steps: [
        ["近看遮瑕，退后检查", "在自然光下，只给想均匀肤色的位置点上针尖大小的遮瑕，用指腹向外拍开。把镜子拿到一臂远，再决定要不要补。"],
        ["借一点自己的唇色", "挑一款接近原生唇色的轻透腮红，用一根手指拍在脸颊最饱满的位置，换干净的手指晕开边缘。颧骨高处先留白。"],
        ["把睫毛梳开", "先顺着毛流梳眉。刮掉刷头多余的睫毛膏，从上睫毛根部轻刷一次。如果根部已经够清晰，就可以省去眼线。"],
        ["把口红按上去", "在唇中央点少量玫瑰木色或浆果色，抿开后用纸巾轻压一次。隔着平时说话的距离看，唇缘还应保留原来的轮廓。"]
      ],
      tip: ["底妆还是显厚怎么办？", "检查鼻翼和发际线边缘，先用微湿海绵按走积粉，再决定是否定妆。试妆台默认关闭粉底，方便单独看腮红和唇色。"]
    }
  },
  {
    path: "/makeup-guides/douyin-makeup",
    photo: "/images/makeup-demo/douyin.webp",
    recipe: [["eyeshadow", "rose-shimmer", 42], ["eyeliner", "winged", 35], ["mascara", "defined", 58], ["blush", "soft-rose", 43], ["lipstick", "berry", 32]],
    en: {
      name: "Douyin makeup",
      title: "Douyin Makeup Tutorial for Eyes, Blush and Lips",
      description: "Build a Douyin makeup look with rosy shadow, separated lashes, a soft lower-lid highlight and gradient lips. Try the color palette on your photo.",
      intro: "This version of Douyin makeup pairs pink cheeks with crisp lash clusters and a blurred berry lip. Keep the shimmer in small, deliberate spots so it catches the light when you move.",
      steps: [
        ["Sketch the eye in rose", "Blend a thin wash of rose shadow over the lid. Carry a little under the outer third of the lower lashes. Draw a fine upper line and extend it just past the corner while looking straight ahead."],
        ["Find the lower-lid highlight", "Smile gently to find the small roll just below your lower lashes, often called aegyo sal. Place a touch of light eye shadow on the raised area under the pupil. Soften the natural shadow beneath it with a trace of taupe."],
        ["Separate the lashes", "Apply a thin coat of mascara. Use the tip of the wand to group a few upper lashes at a time, spacing the groups apart. Keep the inner corner lighter so the center stands out."],
        ["Connect blush and lips", "Tap pink blush high on the cheeks, leaving a gap below the eye makeup. Apply a sheer tint across the lips, then press a deeper berry shade into the center. Add gloss only to the middle of the lower lip."]
      ],
      tip: ["How do I keep the eyes from looking too busy?", "Choose one bright point per eye, on the upper lid or just below the pupil. The preview shows the color balance. Add individual lash clusters, sparkle and the lip gradient by hand."]
    },
    "zh-CN": {
      name: "抖音甜妹妆",
      title: "抖音甜妹妆教程｜卧蚕、漫画睫毛和渐变唇",
      description: "用玫瑰眼影、分束睫毛、粉色腮红和浆果渐变唇画出抖音甜妹妆。先在自己的照片上试配色，再照步骤画卧蚕和唇妆。",
      intro: "这款甜妹妆把粉色脸颊、分束睫毛和晕开的浆果唇放在一起。亮片只点在很小的区域，转头时才会闪出细碎的光。",
      steps: [
        ["用玫瑰色铺出眼形", "上眼皮薄铺一层玫瑰眼影，余粉带到下眼尾外侧三分之一。平视前方，沿上睫毛画细线，在眼尾略微延长。"],
        ["找到卧蚕的亮面", "轻轻微笑，找到下睫毛下方微微鼓起的区域。在瞳孔正下方的凸起处点一点浅色眼影，用极少量灰棕色顺着下缘的自然阴影晕开。"],
        ["分束刷出漫画睫毛", "先薄刷一层睫毛膏，用刷头尖端把相邻的几根上睫毛梳成一小束，束与束之间留出空隙。眼头刷淡一些，突出眼中。"],
        ["用腮红衔接渐变唇", "在脸颊偏高处拍上粉色腮红，和下眼妆留一点距离。双唇先薄铺唇色，再把较深的浆果色按在唇中央，只给下唇中部添一点唇蜜。"]
      ],
      tip: ["眼妆看起来太满怎么办？", "每只眼睛只留一个亮点，可以选上眼皮中央或卧蚕。预览用于看配色，分束睫毛、局部闪片和渐变唇需要自己画。"]
    }
  },
  {
    path: "/makeup-guides/soft-glam-makeup",
    photo: "/images/makeup-demo/soft-glam.webp",
    recipe: [["eyeshadow", "bronze", 48], ["eyeliner", "soft-brown", 55], ["mascara", "volumizing", 65], ["blush", "plum", 28], ["lipstick", "rosewood", 44]],
    en: {
      name: "Soft glam makeup",
      title: "Soft Glam Makeup Tutorial with Bronze Eyes",
      description: "Blend bronze shadow, brown liner and a rosewood lip for soft glam makeup. Try the palette online and learn how to adapt the look for wedding photos.",
      intro: "Soft glam keeps the definition of an evening look and blurs the edges. Put the deepest color close to the lashes, then let it fade as it moves toward the brow.",
      steps: [
        ["Build a satin base", "Apply a thin layer of your usual foundation from the center of the face outward. Press powder around the nose and between the brows, leaving the cheekbones free of powder for now."],
        ["Blend from the outside in", "Sweep a mid-tone matte shade through the crease. Press bronze onto the mobile lid. With a clean brush, make small circles where the two shades meet, keeping the center bright."],
        ["Soften the lash line", "Draw brown liner along the outer two thirds of the upper lashes. Smudge the upper edge with a short brush before it sets. Add mascara and check the eye with the lid open before deepening the corner."],
        ["Balance with a muted lip", "Blend a muted plum blush toward the hairline. Trace your natural lip edge with a pencil close to your lip color, feather the line inward and tap rosewood lipstick over the center."]
      ],
      tip: ["How do I adapt soft glam for wedding makeup?", "Do a wear test in the same lighting as the venue. Take one daylight photo and one with flash. If shimmer dominates, move it off the brow bone and keep a small amount in the center of the lid."]
    },
    "zh-CN": {
      name: "柔焦轻欧美妆",
      title: "柔焦轻欧美妆教程｜古铜眼影、柔棕眼线和玫瑰木唇",
      description: "学习古铜眼影的晕染顺序、柔棕眼线的收边方法和玫瑰木色唇妆。在线试配色，了解婚礼拍照前怎么检查妆效。",
      intro: "这款柔焦妆保留晚妆的轮廓感，把颜色边缘一层层晕开。最深的颜色放在睫毛根部，越靠近眉毛越淡。",
      steps: [
        ["铺一层缎光底妆", "用平时的粉底从脸中央向外薄铺。鼻翼和眉心按少量散粉，颧骨高处暂时留出光泽。"],
        ["从眼尾向内晕染", "用中等深浅的哑光色扫过眼窝，再把古铜色按在活动眼皮上。用干净的刷子在两色交界处小范围打圈，保留眼中亮度。"],
        ["晕开眼线上缘", "沿上睫毛外侧三分之二画棕色眼线，趁还没定型用短毛刷晕开上缘。刷好睫毛，睁眼检查后再决定是否加深眼尾。"],
        ["用低饱和唇色平衡眼妆", "把柔和的梅子色腮红向发际线晕开。用接近唇色的唇线笔顺着原生唇缘描一圈，向内晕染，再把玫瑰木色口红点在唇中。"]
      ],
      tip: ["婚礼拍照怎么调整？", "提前在接近婚礼现场的灯光下试妆，分别拍一张自然光和闪光灯照片。如果亮片太抢眼，先去掉眉骨的闪光，只在上眼皮中央保留一点。"]
    }
  },
  {
    path: "/makeup-guides/clean-girl-makeup",
    photo: "/images/makeup-demo/clean-girl.webp",
    recipe: [["highlight", "dewy", 32], ["blush", "peach", 34], ["brows", "soft", 24], ["lipstick", "warm-coral", 24]],
    en: {
      name: "Clean girl makeup",
      title: "Clean Girl Makeup Routine for Dewy Skin",
      description: "Learn where to place glow, brush up your brows and pair peach blush with a glossy lip. Try a clean girl makeup palette on your own photo.",
      intro: "A clean girl look gets its polish from brushed brows, a lifted flush and a few glossy points. Keep the center of the face quieter so the sheen on the cheeks has room to show.",
      steps: [
        ["Map the shine", "Turn toward a window and rotate your face slightly. Notice where light catches the tops of the cheeks. Tap a small amount of liquid highlighter there and leave the sides of the nose clear."],
        ["Brush brows up and out", "Use a clean spoolie to lift the front hairs, then sweep the tails outward. Fill only visible gaps with short strokes. A little clear gel helps the hairs stay separated."],
        ["Lift with peach blush", "Pat cream blush just below the highlight. Blend toward the top of the ear with your fingers, keeping a small strip of bare skin between the blush and lower lashes."],
        ["Finish with one glossy detail", "Press a warm tint over balm and add a dab of clear gloss at the center. If the cheeks and lips already catch the light, leave the eyelids matte and simply curl the lashes."]
      ],
      tip: ["How is this different from no makeup makeup?", "Here the brushed brow and glossy cheek are visible accents. To make the same palette more understated, turn off highlight first, then lower blush intensity. The preview adds brow color only. Brush the hairs into place by hand."]
    },
    "zh-CN": {
      name: "清透水光妆",
      title: "清透水光妆教程｜毛流眉、蜜桃腮红和水润唇",
      description: "学习水光妆的高光位置、毛流眉和蜜桃腮红画法。用自己的照片在线试配色，比较高光开启和关闭时的效果。",
      intro: "清透水光妆的精致感来自梳开的眉毛、向上提的腮红和几处光泽。脸中央稍微收一收油光，脸颊的亮面就更明显。",
      steps: [
        ["转头找高光位置", "面向窗户，轻轻转头，观察光落在颧骨上方的哪里。把少量液体高光点在这里，鼻翼两侧先留白。"],
        ["眉头向上，眉尾向外", "用干净的螺旋刷向上梳眉头，顺着眉尾向外带。只在空缺处画几笔短线，再用少量透明眉胶固定毛流。"],
        ["用蜜桃腮红提气色", "在高光下方轻拍膏状腮红，用手指朝耳朵上缘晕染。腮红和下睫毛之间留出一小条原来的肤色。"],
        ["把光泽留在唇中", "先涂润唇膏，叠一层暖色唇膏，再在唇中点透明唇蜜。如果脸颊和嘴唇已经很亮，眼皮就保持哑光，简单夹翘睫毛。"]
      ],
      tip: ["和伪素颜妆有什么区别？", "这款妆把梳开的眉毛和脸颊光泽当作重点。想更低调一点，先关闭高光，再降低腮红强度。预览只能给眉毛加色，毛流需要自己梳理。"]
    }
  }
];

export function guideLayers(guide: MakeupGuide): MakeupConfig {
  const layers: MakeupConfig = {};
  for (const [part, id, intensity] of guide.recipe) {
    const preset = MAKEUP_PRESETS[part].find(item => item.id === id);
    if (!preset) throw new Error(`未知试妆预设 ${part}/${id}`);
    layers[part] = { enabled: true, presetId: id, color: preset.color, intensity };
  }
  return layers;
}

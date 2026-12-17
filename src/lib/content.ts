import type { Locale } from "./i18n";

export type LandingSlug =
  | "home"
  | "ai-makeup"
  | "ai-makeup/generator"
  | "ai-makeup/filter"
  | "virtual-makeup-try-on"
  | "what-makeup-suits-my-face-ai"
  | "ai-foundation-makeup"
  | "ai-lipstick-try-on"
  | "ai-eye-makeup"
  | "ai-blush-makeup"
  | "ai-eyeshadow"
  | "ai-eyeliner"
  | "ai-mascara"
  | "ai-eyebrow"
  | "ai-contour-makeup"
  | "ai-highlighter-makeup"
  | "ai-bridal-makeup"
  | "pricing";

export type MakeupStyle = {
  id: string;
  name: string;
  description: string;
  mood: string;
};

export type LandingPage = {
  slug: LandingSlug;
  title: string;
  eyebrow: string;
  h1: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  sections: string[];
  faqs: Array<{ question: string; answer: string }>;
  technique?: {
    title: string;
    intro: string;
    tips: [string, string][];
    comparisons: [file: string, label: string][];
  };
};

export const isMakeupPreviewLanding = (slug: LandingSlug) =>
  slug === "virtual-makeup-try-on" || slug === "ai-foundation-makeup" ||
  slug === "ai-blush-makeup" || slug === "ai-eyeliner" || slug === "ai-mascara";

export const landingSlugs: LandingSlug[] = [
  "home",
  "ai-makeup",
  "ai-makeup/generator",
  "ai-makeup/filter",
  "virtual-makeup-try-on",
  "what-makeup-suits-my-face-ai",
  "ai-foundation-makeup",
  "ai-lipstick-try-on",
  "ai-eye-makeup",
  "ai-blush-makeup",
  "ai-eyeshadow",
  "ai-eyeliner",
  "ai-mascara",
  "ai-eyebrow",
  "ai-contour-makeup",
  "ai-highlighter-makeup",
  "ai-bridal-makeup",
  "pricing"
];

const sharedEnglishFaqs = [
  {
    question: "Can I use the AI makeup generator for free?",
    answer:
      "Local live preview is free without sign-in. When available, HD and full-face generation each require sign-in and 1 credit."
  },
  {
    question: "What photos work best?",
    answer:
      "Use a clear front-facing selfie with natural light, visible eyes, and minimal blur for the most accurate virtual try-on."
  },
  {
    question: "Is my uploaded photo private?",
    answer:
      "Live preview runs on your device. When generation is available, creating a full-face or HD result uploads your photo after you confirm consent."
  }
];

const sharedChineseFaqs = [
  {
    question: "AI 妆容生成器可以免费使用吗？",
    answer: "本地实时预览免费，无需登录。高清与全脸生成开放时需登录，每次使用 1 积分。"
  },
  {
    question: "什么样的照片效果最好？",
    answer: "建议选择清晰正脸自拍，光线自然、眼睛可见、画面不模糊，这样虚拟试妆结果更稳定。"
  },
  {
    question: "上传的照片安全吗？",
    answer: "实时预览在本机处理。生成服务开放时，只有在你确认同意并发起全脸或高清生成后，才会上传照片。"
  }
];

const englishPages: Record<LandingSlug, LandingPage> = {
  home: {
    slug: "home",
    title: "FrameKoi",
    eyebrow: "AI beauty tools for creators and shoppers",
    h1: "Try makeup ideas before they touch your face",
    description:
      "Preview local live makeup for free, sign in for generated looks, and compare general style references.",
    primaryCta: "Explore makeup styles",
    secondaryCta: "View pricing",
    seoTitle: "FrameKoi | Virtual Makeup Try-On and Beauty Advisor",
    seoDescription:
      "Try free local makeup previews, sign in to generate with credits, and compare general makeup style references.",
    keywords: ["ai makeup", "virtual makeup try on", "ai beauty tools"],
    sections: ["AI makeup generator", "Virtual try-on studio", "General style reference"],
    faqs: sharedEnglishFaqs
  },
  "ai-makeup": {
    slug: "ai-makeup",
    title: "AI Makeup Generator",
    eyebrow: "Free local preview · sign in to generate",
    h1: "AI Makeup Generator Online",
    description:
      "Upload a selfie, choose a style, and sign in to generate with account credits. Compare before and after with general style notes.",
    primaryCta: "Upload selfie",
    secondaryCta: "See styles",
    seoTitle: "AI Makeup Generator | Free Local Virtual Preview",
    seoDescription:
      "Use an AI makeup generator online to try natural, glam, bridal, Douyin, K-beauty, lipstick, foundation, and eye makeup styles.",
    keywords: ["ai makeup", "ai makeup online free", "makeup ai", "ai makeup generator"],
    sections: ["Upload and generate", "Before and after preview", "General style reference"],
    faqs: [
      {
        question: "What is an AI makeup generator?",
        answer:
          "It is an online tool that applies makeup styles to your selfie with AI so you can preview looks before trying them in real life."
      },
      ...sharedEnglishFaqs
    ]
  },
  "ai-makeup/generator": {
    slug: "ai-makeup/generator",
    title: "AI Makeup Generator",
    eyebrow: "Full-face style generation",
    h1: "Generate complete makeup looks from one selfie",
    description:
      "Create natural, soft glam, wedding, editorial, and creator-ready looks with adjustable intensity and downloadable results.",
    primaryCta: "Generate a look",
    secondaryCta: "Compare plans",
    seoTitle: "AI Makeup Generator | Create Full-Face Makeup Looks",
    seoDescription:
      "Generate full-face AI makeup looks from a selfie with adjustable style intensity, before-and-after previews, and downloadable results.",
    keywords: ["ai makeup generator", "makeup ai generator", "full face makeup ai"],
    sections: ["Style presets", "Intensity control", "HD downloads"],
    faqs: sharedEnglishFaqs
  },
  "ai-makeup/filter": {
    slug: "ai-makeup/filter",
    title: "AI Makeup Filter",
    eyebrow: "Fast beauty filters",
    h1: "Apply an AI makeup filter in seconds",
    description:
      "Use lightweight makeup filters for quick previews, social posts, profile photos, and creative edits.",
    primaryCta: "Try a filter",
    secondaryCta: "Open studio",
    seoTitle: "AI Makeup Filter Online | Try Beauty Filters Free",
    seoDescription:
      "Apply AI makeup filters online for quick beauty previews, social edits, and before-and-after makeup comparisons.",
    keywords: ["ai makeup filter", "makeup filter", "beauty filter ai"],
    sections: ["Quick filters", "Social-ready exports", "One-click variations"],
    faqs: sharedEnglishFaqs
  },
  "virtual-makeup-try-on": {
    slug: "virtual-makeup-try-on",
    title: "Virtual Makeup Try-On",
    eyebrow: "Lipstick, foundation, eyes, blush",
    h1: "Virtual makeup try-on in your browser",
    description:
      "Try makeup on your own photo or with your camera. Preview lipstick, blush, eye makeup, and more for free, without signing in.",
    primaryCta: "Start try-on",
    secondaryCta: "Explore parts",
    seoTitle: "Free Virtual Makeup Try-On Online",
    seoDescription:
      "Try makeup online for free with your photo or camera. Preview lipstick, blush, foundation, and eye makeup in your browser, without signing in.",
    keywords: ["virtual makeup try on", "makeup try on"],
    sections: ["Photo and live camera preview", "Nine adjustable makeup effects", "Local preview without sign-in"],
    faqs: [
      { question: "Can I try makeup without an account?", answer: "Yes. Open a clear front-facing photo or allow camera access to preview makeup for free. You can switch shades and adjust the intensity of each effect." },
      { question: "Does my photo leave my device?", answer: "Not for the live preview. Your photo or camera frames stay in your browser. If HD generation is available and you choose it, you’ll need to sign in and agree to upload both the original photo or camera frame and the locally rendered preview image." },
      { question: "Can I combine makeup effects?", answer: "Yes. Turn on the parts you want, then adjust the shade and intensity for each. Start with one change at a time to see what each effect does." }
    ]
  },
  "what-makeup-suits-my-face-ai": {
    slug: "what-makeup-suits-my-face-ai",
    title: "What Makeup Suits My Face AI",
    eyebrow: "General style reference",
    h1: "Find what makeup suits your face with AI",
    description:
      "Compare general style references for different occasions. These notes are not an analysis of your photo, face shape, or skin tone.",
    primaryCta: "Explore style references",
    secondaryCta: "Read examples",
    seoTitle: "What Makeup Suits My Face AI | General Style References",
    seoDescription:
      "Explore makeup style examples and general notes; photo-based face shape and skin tone analysis is not available.",
    keywords: ["what makeup suits my face ai", "makeup advisor ai", "face makeup analysis"],
    sections: ["General style notes", "Occasion recommendations", "Feature emphasis"],
    faqs: sharedEnglishFaqs
  },
  "ai-foundation-makeup": {
    slug: "ai-foundation-makeup",
    title: "AI Foundation Makeup",
    eyebrow: "Base and complexion preview",
    h1: "Compare four foundation looks on your own photo",
    description:
      "Try the natural, radiant, satin, and soft matte presets on the same photo. Each is a color overlay, not a match for real texture or product shades.",
    primaryCta: "Try foundation",
    secondaryCta: "Open full makeup try-on",
    seoTitle: "AI Foundation Makeup: Try Four Looks Online",
    seoDescription:
      "Preview four foundation color overlays on your own photo for free. Compare the presets in your browser; no skin texture or product shade matching.",
    keywords: ["ai foundation makeup", "foundation makeup preview"],
    sections: ["Four foundation preview presets", "Adjustable intensity", "Photo and live camera preview"],
    faqs: [
      { question: "How do I compare foundation presets?", answer: "Use the same front-facing photo in even light. Switch between the four presets at the same intensity, then turn the effect off to compare with the original." },
      { question: "Will this find my foundation shade?", answer: "No. These presets overlay color. They do not simulate actual product texture, measure undertones, match a shade number, or recommend a brand." },
      { question: "Do I have to upload a photo to compare presets?", answer: "No. Choose a photo from your device or use the camera. The free preview stays in your browser and does not require an account." }
    ]
  },
  "ai-lipstick-try-on": {
    slug: "ai-lipstick-try-on",
    title: "AI Lipstick Try-On",
    eyebrow: "Shade previews",
    h1: "Try lipstick shades online with AI",
    description:
      "Preview nude, berry, red, coral, glossy, and matte lipstick looks on your own selfie.",
    primaryCta: "Try lipstick",
    secondaryCta: "Compare shades",
    seoTitle: "AI Lipstick Try-On | Try Lipstick Shades Online",
    seoDescription:
      "Try lipstick shades online with AI and compare nude, berry, red, coral, gloss, and matte looks on your selfie.",
    keywords: ["ai lipstick try on", "lipstick try on", "virtual lipstick"],
    sections: ["Shade comparison", "Finish control", "Downloadable previews"],
    faqs: sharedEnglishFaqs
  },
  "ai-eye-makeup": {
    slug: "ai-eye-makeup",
    title: "AI Eye Makeup",
    eyebrow: "Eyeshadow, liner, lashes",
    h1: "Try eye makeup styles with AI",
    description:
      "Generate soft shadow, winged liner, smoky eyes, lashes, brows, and editorial eye looks.",
    primaryCta: "Try eye makeup",
    secondaryCta: "See looks",
    seoTitle: "AI Eye Makeup | Try Eyeshadow, Eyeliner and Lashes",
    seoDescription:
      "Use AI eye makeup to preview eyeshadow, eyeliner, lashes, brows, smoky eyes, and editorial eye looks.",
    keywords: ["ai eye makeup", "eyeshadow ai", "eyeliner try on"],
    sections: ["Eye presets", "Feature emphasis", "Creator-ready looks"],
    faqs: sharedEnglishFaqs
  },
  "ai-blush-makeup": {
    slug: "ai-blush-makeup",
    title: "Blush Try-On",
    eyebrow: "Free blush filter",
    h1: "Try blush colors and learn where to apply blush",
    description: "Compare rose, peach, plum and sun-kissed blush on your photo. The preview follows your cheeks. See the placement guide for ways to change the shape by hand.",
    primaryCta: "Try blush colors",
    secondaryCta: "See blush placement",
    seoTitle: "Blush Placement Guide & Free Blush Try-On",
    seoDescription: "Learn where to apply blush for a lifted, rounded or soft flush. Try four blush colors on your own photo for free and adjust the intensity.",
    keywords: ["blush placement", "where to apply blush", "blush filter"],
    sections: ["Four cheek colors", "Adjustable intensity", "Photo and camera preview"],
    technique: {
      title: "Blush placement for three different effects",
      comparisons: [["rose", "Soft rose"], ["peach", "Peach"]],
      intro: "Find the top of your cheekbone with a fingertip. Rest your face, tap off excess powder and put the first dab where you want the strongest color. Blend out with what’s left on the brush.",
      tips: [
        ["Lift the outer cheek", "Start high on the cheekbone, roughly below the outer corner of the eye. Sweep toward the temple. If you have a round face and want more height, keep the most color on the outer half."],
        ["Round the apples", "Smile to find the fullest part of the cheek, then relax before applying. Tap a small circle of color there and diffuse its edges. Leave a little clear space beside the nose."],
        ["Add a soft horizontal flush", "For an oval or longer face, try a short horizontal stroke from the middle of the cheek toward the ear. Keep the brush level and soften the bottom edge with a clean sponge."]
      ]
    },
    faqs: [
      { question: "Can I move the blush on my photo?", answer: "No. The filter places color at fixed points on each cheek. You can change the shade and intensity. Try the placement techniques in a mirror." },
      { question: "How can I tell if I’ve applied too much blush?", answer: "Step back from the mirror and check in daylight. If a hard edge stands out, tap over it with the sponge you used for foundation. In the preview, toggle the effect off, then back on at half the strength." },
      { question: "Should I choose peach or pink blush?", answer: "Keep the slider at 35% and switch between Peach and Soft rose. Check each next to your usual lip color. Peach adds warmth, while Soft rose brings out pink tones." }
    ]
  },
  "ai-eyeshadow": {
    slug: "ai-eyeshadow",
    title: "AI Eyeshadow Try-On",
    eyebrow: "Live eyelid color preview",
    h1: "Try eyeshadow looks on your own eyes",
    description: "Compare taupe, rose shimmer, bronze, and smoky eyeshadow with face-locked eyelid placement and adjustable intensity.",
    primaryCta: "Try eyeshadow live",
    secondaryCta: "View pricing",
    seoTitle: "AI Eyeshadow Try-On | Preview Eye Shadow Online",
    seoDescription: "Preview eyeshadow online with AI face tracking. Try taupe, rose shimmer, bronze, and smoky eye looks on your photo or camera.",
    keywords: ["ai eyeshadow", "eyeshadow try on", "virtual eye shadow"],
    sections: ["Pick an eyeshadow finish", "Tune the intensity", "Add liner and mascara"],
    faqs: [
      { question: "Does the eyeshadow move with my face?", answer: "In camera mode the preview follows detected eye landmarks. Keep your face near the center and use even light for the cleanest edges." },
      { question: "Can I add eyeliner after eyeshadow?", answer: "Yes. Eyeshadow renders before eyeliner and mascara so the layers stay visually ordered." },
      ...sharedEnglishFaqs
    ]
  },
  "ai-eyeliner": {
    slug: "ai-eyeliner",
    title: "Virtual Eyeliner Try-On",
    eyebrow: "Free eyeliner filter",
    h1: "Try eyeliner styles on your own eyes",
    description: "Compare a soft brown line with a dark wing on a photo or live camera. Adjust the intensity, then use the eye shape guide to plan where to draw the tip.",
    primaryCta: "Try eyeliner",
    secondaryCta: "Find a starting shape",
    seoTitle: "Eyeliner Styles by Eye Shape | Free Eyeliner Filter",
    seoDescription: "Try eyeliner styles on your photo for free. Compare soft brown and winged liner, with tips for hooded, almond, round and downturned eyes.",
    keywords: ["eyeliner styles", "eyeliner for hooded eyes", "eyeliner filter"],
    sections: ["Four eyeliner presets", "Adjustable intensity", "Photo and camera preview"],
    technique: {
      title: "How to draw eyeliner for your eye shape",
      comparisons: [["soft", "Soft brown"], ["winged", "Winged"]],
      intro: "Look straight into a mirror with your brows relaxed. Mark the end of the wing first. Blink, then check that the dot is still visible before you connect it to the lashes.",
      tips: [
        ["Hooded eyes", "Keep the line thin over the pupil so it leaves some lid visible. With your eye open, draw from the dot back to the upper lash line. Look down to fill any small gap where the fold crosses the wing."],
        ["Downturned eyes", "For a lifted tip, start the wing a few lashes before the outer corner curves down. Connect it to the dot in one short stroke. Leave the last few lashes bare and check the angle from the front."],
        ["Round eyes", "To elongate the eye, start near the middle of the upper lashes and extend almost horizontally. For a rounder effect, stop at the corner and keep the most depth above the pupil."],
        ["Almond eyes", "Follow the upper lash line from the center out. Continue the angle of the lower lashes for a short wing, then soften the join with a small angled brush."]
      ]
    },
    faqs: [
      { question: "Which eyeliner styles can I preview?", answer: "Classic, Puppy and Soft brown mainly change the shade along your upper lashes. Winged adds a short extension. Use the slider to compare line weight." },
      { question: "How do I get natural eyeliner?", answer: "Try Soft brown at 30% and switch to Classic at the same strength. When applying by hand, press small dots between the outer lashes and blend the gaps." },
      { question: "Does the filter identify my eye shape?", answer: "No. The preview follows landmarks around your eyes. Choose a technique yourself and check the final line in a mirror with your eyes open." }
    ]
  },
  "ai-mascara": {
    slug: "ai-mascara",
    title: "Virtual Mascara Try-On",
    eyebrow: "Free eyelash filter",
    h1: "Try brown vs black mascara on your photo",
    description: "Switch between brown and black with the same lash setting. Check how much contrast you like in daylight, then adjust the intensity on your photo or live camera.",
    primaryCta: "Compare mascara",
    secondaryCta: "How to choose",
    seoTitle: "Brown vs Black Mascara | Free Virtual Try-On",
    seoDescription: "Compare brown vs black mascara on your own lashes with a free eyelash filter. Hold the strength steady, switch shades and see which fits your eye makeup.",
    keywords: ["brown vs black mascara", "eyelash filter", "mascara try on"],
    sections: ["Brown and black shade comparison", "Adjustable lash intensity", "Photo and camera preview"],
    technique: {
      title: "When to wear brown or black mascara",
      comparisons: [["brown", "Natural · Brown"], ["black", "Natural · Black"]],
      intro: "Use the same front-facing photo for both shades. Start with Natural at 50%, turn off eyeliner and change only the color. Look at the whole face before zooming in on your eyes.",
      tips: [
        ["Brown for a softer edge", "If the lash line is the first thing you notice in a bare-faced photo, try brown. It leaves a gentler outline beside peach blush or a light wash of taupe shadow."],
        ["Black for definition", "If your lashes disappear next to a dark wing or bronze shadow, switch to black. Look at the outer lashes first. Reduce the strength if they blend into the liner."],
        ["Check the pairing", "Turn your usual eyeliner back on, then compare again. If both shades look alike against dark lashes, try one light coat on just the upper lashes in daylight before buying a tube."]
      ]
    },
    faqs: [
      { question: "Does brown mascara work on dark lashes?", answer: "The change may be subtle. Look at the tips against your eyelid in daylight. A brown formula can soften the edge without visibly changing the roots." },
      { question: "Does the eyelash filter simulate lash extensions?", answer: "No. It draws tapered strokes along the upper lashes to preview contrast. It can’t predict the curl, separation or wear of a particular mascara or set of extensions." },
      { question: "How do I apply mascara without clumping?", answer: "Remove excess from the tip of the wand. Start at the roots, wiggle slightly and sweep through the ends once. Comb through with a clean spoolie while the coat is still wet." }
    ]
  },
  "ai-eyebrow": {
    slug: "ai-eyebrow",
    title: "AI Eyebrow Try-On",
    eyebrow: "Live brow shape preview",
    h1: "Try eyebrow shapes on your face",
    description: "Compare soft, straight, arched, and feathered brows while preserving your facial proportions and the rest of your makeup.",
    primaryCta: "Try brows live",
    secondaryCta: "View pricing",
    seoTitle: "AI Eyebrow Try-On | Preview Brow Shapes Online",
    seoDescription: "Try eyebrow shapes online on your own face. Preview soft, straight, arched, and feathered brow effects with adjustable strength.",
    keywords: ["ai eyebrow try on", "virtual eyebrows", "eyebrow shape filter"],
    sections: ["Compare brow directions", "Tune color strength", "Check facial balance"],
    faqs: [
      { question: "Will the tool remove my natural brows?", answer: "No. The Beta overlays color and definition on the detected brow area so your natural structure remains visible." },
      { question: "Can it tell me my ideal brow shape?", answer: "Use the four previews to compare balance, but treat them as inspiration rather than professional brow-mapping advice." },
      ...sharedEnglishFaqs
    ]
  },
  "ai-contour-makeup": {
    slug: "ai-contour-makeup",
    title: "AI Contour Try-On",
    eyebrow: "Live face sculpt preview",
    h1: "Preview contour strength before applying it",
    description: "Compare natural, soft sculpt, defined, and editorial contour placements with a live, adjustable face preview.",
    primaryCta: "Try contour live",
    secondaryCta: "View pricing",
    seoTitle: "AI Contour Try-On | Preview Face Contour Online",
    seoDescription: "Try face contour online with live landmark tracking. Compare natural, soft sculpt, defined, and editorial contour intensity.",
    keywords: ["ai contour try on", "virtual contour makeup", "contour filter"],
    sections: ["Choose sculpt strength", "Check both cheeks", "Add blush and highlight"],
    faqs: [
      { question: "Does contour change my face shape?", answer: "It previews shadow placement while preserving your identity and face outline. It does not reshape facial geometry." },
      { question: "Can contour and highlight be combined?", answer: "Yes. Contour renders below blush and highlight so you can build a balanced layered result." },
      ...sharedEnglishFaqs
    ]
  },
  "ai-highlighter-makeup": {
    slug: "ai-highlighter-makeup",
    title: "AI Highlighter Try-On",
    eyebrow: "Live glow placement",
    h1: "Try highlighter finishes online",
    description: "Preview subtle, champagne, dewy, and glass-skin highlight along the cheekbones and center of the face.",
    primaryCta: "Try highlight live",
    secondaryCta: "View pricing",
    seoTitle: "AI Highlighter Try-On | Preview Face Glow Online",
    seoDescription: "Try makeup highlighter online with a live face preview. Compare subtle, champagne, dewy, and glass-skin glow effects.",
    keywords: ["ai highlighter try on", "makeup highlight filter", "face glow preview"],
    sections: ["Choose a glow finish", "Control reflection strength", "Balance blush and contour"],
    faqs: [
      { question: "Where does the highlighter preview appear?", answer: "The Beta follows the center of the face and upper cheek areas detected from a clear front-facing image." },
      { question: "Will the result match a specific highlighter product?", answer: "No. The preview compares finish direction and intensity; it is not calibrated to a physical product formula." },
      ...sharedEnglishFaqs
    ]
  },
  "ai-bridal-makeup": {
    slug: "ai-bridal-makeup",
    title: "AI Bridal Makeup",
    eyebrow: "Wedding-ready previews",
    h1: "Preview bridal makeup before the trial",
    description:
      "Explore soft glam, classic, romantic, and editorial bridal makeup looks before your appointment.",
    primaryCta: "Try bridal makeup",
    secondaryCta: "Save ideas",
    seoTitle: "AI Bridal Makeup | Preview Wedding Makeup Looks",
    seoDescription:
      "Preview bridal makeup looks online with AI, including soft glam, romantic, classic, and editorial wedding styles.",
    keywords: ["ai bridal makeup", "wedding makeup ai", "bridal makeup try on"],
    sections: ["Wedding presets", "Shareable references", "Consultation prep"],
    faqs: sharedEnglishFaqs
  },
  pricing: {
    slug: "pricing",
    title: "Pricing",
    eyebrow: "Simple pay-as-you-go credits",
    h1: "Three free looks, then $8 for 100",
    description:
      "Local live preview is free. Sign in to use the 3 credits granted to new accounts; one $8 pack adds 100 generation credits.",
    primaryCta: "Start free",
    secondaryCta: "See plans",
    seoTitle: "AI Makeup Pricing | $8 for 100 HD Generations",
    seoDescription:
      "Start with three free AI makeup results, then buy 100 HD generations for $8 with secure Creem checkout.",
    keywords: ["ai makeup pricing", "ai makeup credits", "virtual makeup price"],
    sections: ["Three free results", "One-time credit pack", "No subscription"],
    faqs: sharedEnglishFaqs
  }
};

const chinesePages: Record<LandingSlug, LandingPage> = {
  home: {
    ...englishPages.home,
    title: "FrameKoi",
    eyebrow: "面向创作者与美妆用户的 AI 工具",
    h1: "先在线试妆，再决定真实妆容",
    description: "免费预览本地实时妆效，登录后生成妆容，并比较不同场景的通用风格参考。",
    primaryCta: "免费试妆",
    secondaryCta: "查看价格",
    seoTitle: "FrameKoi | 虚拟试妆与 AI 美妆顾问",
    seoDescription: "免费使用本地实时预览，登录后用账户额度生成妆容，并查看通用风格参考。",
    keywords: ["AI 妆容", "虚拟试妆", "AI 美妆工具"],
    sections: ["AI 妆容生成器", "虚拟试妆工作台", "通用风格参考"],
    faqs: sharedChineseFaqs
  },
  "ai-makeup": {
    ...englishPages["ai-makeup"],
    title: "AI 妆容生成器",
    eyebrow: "本地预览免费 · 登录后生成",
    h1: "AI 妆容生成器",
    description: "上传自拍并选择风格，登录后使用账户额度生成，查看前后对比与通用风格参考。",
    primaryCta: "上传自拍",
    secondaryCta: "查看风格",
    seoTitle: "AI 妆容生成器 | 在线虚拟试妆工具",
    seoDescription: "使用 AI 妆容生成器在线试妆，支持自然妆、甜美妆、婚礼妆、Douyin 妆、韩系妆等风格。",
    keywords: ["AI 妆容生成器", "AI 试妆", "虚拟试妆", "什么妆容适合我 AI"],
    sections: ["上传并生成", "前后对比预览", "通用风格参考"],
    faqs: [
      {
        question: "什么是 AI 妆容生成器？",
        answer: "它是一种在线工具，可以把不同妆容风格应用到自拍上，让你在真实上妆前先预览效果。"
      },
      ...sharedChineseFaqs
    ]
  },
  "ai-makeup/generator": {
    ...englishPages["ai-makeup/generator"],
    title: "AI 妆容生成器",
    eyebrow: "完整妆容生成",
    h1: "用一张自拍生成完整妆容",
    description: "生成自然妆、软糯欧美妆、婚礼妆、创作者妆容，并支持强度调节和结果下载。",
    primaryCta: "生成妆容",
    secondaryCta: "比较套餐",
    seoTitle: "AI 妆容生成器 | 在线生成完整妆容",
    seoDescription: "用自拍在线生成完整 AI 妆容，支持风格强度、前后对比和高清下载。",
    keywords: ["AI 妆容生成器", "AI 美妆生成", "完整妆容 AI"],
    sections: ["风格预设", "强度控制", "高清下载"],
    faqs: sharedChineseFaqs
  },
  "ai-makeup/filter": {
    ...englishPages["ai-makeup/filter"],
    title: "AI 妆容滤镜",
    eyebrow: "快速美妆滤镜",
    h1: "几秒钟应用 AI 妆容滤镜",
    description: "适合快速预览、社交头像、内容创作和轻量图片编辑。",
    primaryCta: "试用滤镜",
    secondaryCta: "打开工作台",
    seoTitle: "AI 妆容滤镜 | 在线美妆滤镜工具",
    seoDescription: "在线应用 AI 妆容滤镜，快速生成美妆预览、社交图片和前后对比效果。",
    keywords: ["AI 妆容滤镜", "美妆滤镜", "AI 美颜滤镜"],
    sections: ["快速滤镜", "适合社交分享", "一键变体"],
    faqs: sharedChineseFaqs
  },
  "virtual-makeup-try-on": {
    ...englishPages["virtual-makeup-try-on"],
    title: "虚拟试妆",
    eyebrow: "口红、粉底、眼妆、腮红",
    h1: "在浏览器里试妆",
    description: "选一张自己的照片，或打开摄像头，就能免费试口红、腮红、眼妆等妆效，不用登录。",
    primaryCta: "开始试妆",
    secondaryCta: "探索部位",
    seoTitle: "在线虚拟试妆｜用照片或摄像头免费预览",
    seoDescription: "用自己的照片或摄像头在线试口红、腮红、粉底和眼妆。妆效在浏览器内实时预览，免费，不用登录。",
    keywords: ["虚拟试妆", "在线试妆"],
    sections: ["照片和摄像头预览", "九种可调的局部妆效", "不用登录即可本地预览"],
    faqs: [
      { question: "不用注册也能试妆吗？", answer: "可以。选择一张清晰的正脸照，或允许使用摄像头，就能免费预览。每种妆效可以换颜色、调深浅。" },
      { question: "照片会离开我的设备吗？", answer: "本地实时预览不会上传照片或摄像头画面。高清生成开放时，如果你主动选择生成，需先登录并同意上传原图（或摄像头原始画面）和本地渲染的预览图。" },
      { question: "可以同时试几种妆效吗？", answer: "可以。打开要试的部位，分别调整颜色和强度。可以先开一种，看清变化之后再叠加。" }
    ]
  },
  "what-makeup-suits-my-face-ai": {
    ...englishPages["what-makeup-suits-my-face-ai"],
    title: "什么妆容适合我 AI",
    eyebrow: "通用风格参考",
    h1: "用 AI 找到适合你的妆容",
    description: "比较不同场景的通用风格参考；这些说明并非根据照片识别脸型、肤色的个性化分析。",
    primaryCta: "查看风格参考",
    secondaryCta: "查看示例",
    seoTitle: "什么妆容适合我 AI | 通用风格参考",
    seoDescription: "查看妆容示例与通用风格说明；当前不提供基于照片的脸型或肤色分析。",
    keywords: ["什么妆容适合我 AI", "AI 妆容顾问", "脸型妆容分析"],
    sections: ["通用风格说明", "场景推荐", "五官重点"],
    faqs: sharedChineseFaqs
  },
  "ai-foundation-makeup": {
    ...englishPages["ai-foundation-makeup"],
    title: "AI 粉底妆容",
    eyebrow: "底妆效果预览",
    h1: "用自己的照片比较四种粉底妆效",
    description: "用同一张照片试试自然、水光、缎光和柔雾四种预设。预览只叠加颜色，不模拟真实质地，也不匹配产品色号。",
    primaryCta: "试粉底妆",
    secondaryCta: "打开完整试妆台",
    seoTitle: "AI 粉底试妆｜在线比较四种妆效",
    seoDescription: "用自己的照片在线比较自然、水光、缎光和柔雾四种粉底叠色。浏览器内免费预览，不模拟产品质地，不匹配粉底色号。",
    keywords: ["粉底试妆", "底妆妆效预览"],
    sections: ["四种粉底妆效预设", "可调妆效强度", "照片和摄像头预览"],
    faqs: [
      { question: "怎么比较四种底妆预设？", answer: "选一张光线均匀的正脸照，保持强度不变，依次切换四种预设。关掉粉底效果，还可以和原图对照。" },
      { question: "工具能帮我找粉底色号吗？", answer: "不能。预设只在照片上叠加颜色，不模拟实际产品的质地，不检测冷暖底色，不匹配产品色号，也不推荐品牌。" },
      { question: "比较底妆需要上传照片吗？", answer: "不需要。可以从设备上选择照片，也可以用摄像头；免费预览在浏览器内完成，不用注册。" }
    ]
  },
  "ai-lipstick-try-on": {
    ...englishPages["ai-lipstick-try-on"],
    title: "AI 口红试色",
    eyebrow: "口红色号预览",
    h1: "在线试不同口红色号",
    description: "在自拍上预览裸色、浆果色、正红、珊瑚、镜面和哑光口红效果。",
    primaryCta: "试口红",
    secondaryCta: "比较色号",
    seoTitle: "AI 口红试色 | 在线试口红色号",
    seoDescription: "用 AI 在线试口红色号，比较裸色、浆果色、红色、珊瑚色、镜面和哑光效果。",
    keywords: ["AI 口红试色", "口红试色", "虚拟口红"],
    sections: ["色号比较", "质地控制", "可下载预览"],
    faqs: sharedChineseFaqs
  },
  "ai-eye-makeup": {
    ...englishPages["ai-eye-makeup"],
    title: "AI 眼妆",
    eyebrow: "眼影、眼线、睫毛",
    h1: "用 AI 试不同眼妆风格",
    description: "生成柔和眼影、上扬眼线、烟熏妆、睫毛、眉毛和创意眼妆。",
    primaryCta: "试眼妆",
    secondaryCta: "查看妆容",
    seoTitle: "AI 眼妆 | 在线试眼影、眼线和睫毛",
    seoDescription: "用 AI 眼妆工具预览眼影、眼线、睫毛、眉毛、烟熏妆和创意眼妆。",
    keywords: ["AI 眼妆", "AI 眼影", "眼线试妆"],
    sections: ["眼妆预设", "五官重点", "创作者妆容"],
    faqs: sharedChineseFaqs
  },
  "ai-blush-makeup": {
    ...englishPages["ai-blush-makeup"],
    title: "在线试腮红",
    eyebrow: "免费腮红滤镜",
    h1: "试试腮红颜色，再选上妆位置",
    description: "用自己的照片比较柔玫瑰、蜜桃、梅子和日晒感。预览会跟随脸颊，想改变腮红的位置和形状，可以照着下面的画法上妆。",
    primaryCta: "在线试腮红",
    secondaryCta: "看腮红位置",
    seoTitle: "腮红打在哪里｜三种腮红画法和免费在线试色",
    seoDescription: "学习提拉、圆润和横向晕染三种腮红画法，了解圆脸和椭圆脸的落刷位置。用自己的照片免费比较四款腮红，调节浓淡。",
    keywords: ["腮红位置", "腮红怎么打", "在线试腮红"],
    sections: ["四款腮红颜色", "调节腮红强度", "照片和摄像头预览"],
    technique: {
      title: "三种效果，腮红分别打在哪里",
      comparisons: [["rose", "柔玫瑰"], ["peach", "蜜桃"]],
      intro: "用指尖找到颧骨最高处。放松表情，抖掉刷子上的余粉，把第一笔落在想要颜色最浓的位置，再用余粉晕开。",
      tips: [
        ["斜扫提拉", "从外眼角下方的颧骨高处向太阳穴轻扫。圆脸想增加纵向线条，可以把颜色最浓的部分留在脸颊外侧。"],
        ["点拍苹果肌", "微笑找到脸颊最饱满的地方，放松后再上色。小范围打圈，向外晕开边缘，鼻翼旁边留一点空白。"],
        ["横扫出自然红晕", "椭圆脸或偏长的脸型，可以从脸颊中部向耳朵方向平扫一小段。保持刷子水平，用干净的海绵拍淡下缘。"]
      ]
    },
    faqs: [
      { question: "可以移动照片上的腮红吗？", answer: "不可以。滤镜会在两侧脸颊的固定点位加色，可调颜色和强度。不同位置的画法可以对着镜子试。" },
      { question: "怎么判断腮红是不是太重？", answer: "离镜子远一点，在自然光下看。如果边界很明显，用上过粉底的海绵轻拍边缘。预览时可以先关掉腮红，再用一半的强度看效果。" },
      { question: "蜜桃和粉色怎么选？", answer: "把强度固定在 35%，来回切换蜜桃和柔玫瑰，搭配平时用的唇色看。蜜桃偏暖，柔玫瑰更显粉调。" }
    ]
  },
  "ai-eyeshadow": {
    ...englishPages["ai-eyeshadow"],
    title: "AI 眼影试妆",
    eyebrow: "实时眼皮色彩预览",
    h1: "在自己的眼睛上试不同眼影",
    description: "比较灰棕、玫瑰微闪、古铜和烟熏眼影，妆效跟随眼部关键点并可实时调节。",
    primaryCta: "实时试眼影",
    secondaryCta: "查看价格",
    seoTitle: "AI 眼影试妆 | 在线预览眼影效果",
    seoDescription: "通过照片或摄像头在线试眼影，比较灰棕、玫瑰微闪、古铜和烟熏眼妆。",
    keywords: ["AI 眼影", "眼影试妆", "虚拟眼影"],
    sections: ["选择眼影质感", "调节眼影强度", "叠加眼线与睫毛"],
    faqs: [
      { question: "摄像头模式下眼影会跟着移动吗？", answer: "会。预览跟随识别到的眼部关键点，请保持脸部居中和光线均匀。" },
      { question: "可以在眼影上继续加眼线吗？", answer: "可以。眼影会先渲染，眼线和睫毛位于上层。" },
      ...sharedChineseFaqs
    ]
  },
  "ai-eyeliner": {
    ...englishPages["ai-eyeliner"],
    title: "虚拟眼线试妆",
    eyebrow: "免费眼线滤镜",
    h1: "用自己的照片试不同眼线",
    description: "用照片或摄像头比较柔棕眼线和深色上扬眼线。调好浓淡，再按眼型找到适合自己的落笔位置。",
    primaryCta: "在线试眼线",
    secondaryCta: "按眼型看画法",
    seoTitle: "眼线怎么画｜按眼型选画法，免费在线试眼线",
    seoDescription: "用照片免费试柔棕和上扬眼线，比较线条粗细。了解眼皮遮挡、眼尾下垂、圆眼和杏眼的眼线起笔位置与收尾方向。",
    keywords: ["眼线画法", "眼线滤镜", "在线试眼线"],
    sections: ["四款眼线预设", "调节眼线强度", "照片和摄像头预览"],
    technique: {
      title: "不同眼型怎么画眼线",
      comparisons: [["soft", "柔棕"], ["winged", "上扬"]],
      intro: "放松眉毛，平视镜子，先点出眼线末端。眨一下眼睛，确认还能看到这个点，再把它和睫毛根部连起来。",
      tips: [
        ["眼皮容易盖住眼线", "瞳孔上方尽量画细，给眼皮留一点空间。睁眼从标记点往回连到上睫毛根部，再向下看，补齐褶皱处的小缺口。"],
        ["眼尾下垂", "想要提拉感，可以在眼尾开始向下弯之前就挑出短线，留出最后几根睫毛。平视检查两侧角度。"],
        ["圆眼", "想拉长眼形，从上睫毛中间开始，接近水平地向外延伸。想保留圆润感，就在眼尾收笔，把最深的颜色留在瞳孔上方。"],
        ["杏眼", "从眼中顺着上睫毛向外画，沿下睫毛末端的方向挑出短尾，再用小斜角刷晕开衔接处。"]
      ]
    },
    faqs: [
      { question: "能预览哪些眼线？", answer: "经典、下垂眼线和柔棕主要改变上睫毛附近的颜色，上扬款会在眼尾多延伸一小段。拖动滑块可以比较线条粗细。" },
      { question: "自然眼线怎么画？", answer: "先试 30% 强度的柔棕，再保持强度切到经典款。实际画时，沿外眼角附近的睫毛根部点上几个小点，轻轻晕开间隙。" },
      { question: "滤镜会自动判断眼型吗？", answer: "不会。预览会跟随眼部关键点。可以自己选择画法，再睁眼对着镜子检查画好的线条。" }
    ]
  },
  "ai-mascara": {
    ...englishPages["ai-mascara"],
    title: "虚拟睫毛膏试妆",
    eyebrow: "免费睫毛滤镜",
    h1: "棕色还是黑色睫毛膏，先上脸试试",
    description: "保持同一款预设和强度，切换棕色与黑色。用自然光下的照片或摄像头画面对比眼部轮廓，再调整喜欢的浓淡。",
    primaryCta: "比较棕黑睫毛",
    secondaryCta: "看选色方法",
    seoTitle: "棕色和黑色睫毛膏怎么选｜免费在线试色",
    seoDescription: "用免费睫毛滤镜在同一张照片上比较棕色和黑色睫毛膏，保持强度不变，观察两种颜色与眼线、眼影的搭配效果。",
    keywords: ["棕色和黑色睫毛膏", "睫毛滤镜", "在线试睫毛膏"],
    sections: ["棕色和黑色对比", "调节睫毛强度", "照片和摄像头预览"],
    technique: {
      title: "什么时候选棕色，什么时候选黑色",
      comparisons: [["brown", "自然 · 棕色"], ["black", "自然 · 黑色"]],
      intro: "用同一张正脸照，先选自然款，把强度调到 50%，关掉眼线，只切换颜色。先看全脸，再看眼部细节。",
      tips: [
        ["想让眼缘柔和，试棕色", "如果素颜照上最抢眼的是睫毛线，先试棕色。配蜜桃腮红或浅灰棕眼影时，眼缘的过渡会更轻柔。"],
        ["想突出眼睛，试黑色", "深色上扬眼线或古铜眼影容易盖住睫毛。切到黑色，先看外眼角，如果睫毛和眼线融成一片就调低强度。"],
        ["加回日常眼线再看", "打开平时用的眼线，再对比一次。自身睫毛很深时，两种颜色可能很接近。买之前可以只在上睫毛薄刷一层，在自然光下看。"]
      ]
    },
    faqs: [
      { question: "深色睫毛刷棕色会明显吗？", answer: "差别可能很小。可以在自然光下看睫毛末端与眼皮的交界处，棕色能让边缘更柔和，根部未必会明显变色。" },
      { question: "滤镜能模拟嫁接睫毛吗？", answer: "不能。滤镜沿上睫毛叠加逐渐变细的线条来比较深浅，无法预测具体产品的卷翘、分离度或持妆效果。" },
      { question: "怎么刷睫毛膏不结块？", answer: "先刮掉刷头尖端的余膏，从睫毛根部轻轻左右晃动，向末端顺刷一次。趁还没干，用干净的螺旋刷梳开。" }
    ]
  },
  "ai-eyebrow": {
    ...englishPages["ai-eyebrow"],
    title: "AI 眉形试妆",
    eyebrow: "实时眉形预览",
    h1: "在自己的脸上比较眉形",
    description: "比较柔雾眉、平直眉、挑眉和野生眉，同时保留自然眉毛结构。",
    primaryCta: "实时试眉形",
    secondaryCta: "查看价格",
    seoTitle: "AI 眉形试妆 | 在线预览不同眉形",
    seoDescription: "在自己的脸上在线比较柔雾眉、平直眉、挑眉和野生眉，并调节颜色强度。",
    keywords: ["AI 眉形试妆", "虚拟眉毛", "眉形滤镜"],
    sections: ["比较眉毛走向", "调节颜色强度", "检查五官平衡"],
    faqs: [
      { question: "工具会去掉我的自然眉毛吗？", answer: "不会。Beta 在检测到的眉毛区域叠加颜色和清晰度，自然眉毛仍会保留。" },
      { question: "它能告诉我最适合的眉形吗？", answer: "可以用四种预览比较平衡感，但不能替代专业眉形设计。" },
      ...sharedChineseFaqs
    ]
  },
  "ai-contour-makeup": {
    ...englishPages["ai-contour-makeup"],
    title: "AI 修容试妆",
    eyebrow: "实时面部立体感预览",
    h1: "上妆前先预览修容强度",
    description: "比较自然、柔和立体、清晰轮廓和杂志感修容，并实时调整深浅。",
    primaryCta: "实时试修容",
    secondaryCta: "查看价格",
    seoTitle: "AI 修容试妆 | 在线预览面部修容",
    seoDescription: "通过实时面部关键点在线试修容，比较自然、柔和、清晰和杂志感修容。",
    keywords: ["AI 修容试妆", "虚拟修容", "修容滤镜"],
    sections: ["选择立体强度", "检查两侧脸颊", "搭配腮红与高光"],
    faqs: [
      { question: "修容会改变我的脸型吗？", answer: "它只预览阴影位置，不会改变身份、脸部轮廓或几何结构。" },
      { question: "修容和高光可以组合吗？", answer: "可以。修容位于腮红和高光下层，便于建立更平衡的立体感。" },
      ...sharedChineseFaqs
    ]
  },
  "ai-highlighter-makeup": {
    ...englishPages["ai-highlighter-makeup"],
    title: "AI 高光试妆",
    eyebrow: "实时光泽位置预览",
    h1: "在线试不同高光质感",
    description: "在颧骨和面部中央预览自然、香槟、水光和玻璃肌高光。",
    primaryCta: "实时试高光",
    secondaryCta: "查看价格",
    seoTitle: "AI 高光试妆 | 在线预览面部光泽",
    seoDescription: "在线试高光妆效，比较自然、香槟、水光和玻璃肌光泽。",
    keywords: ["AI 高光试妆", "高光滤镜", "面部光泽预览"],
    sections: ["选择光泽质感", "控制反光强度", "平衡腮红与修容"],
    faqs: [
      { question: "高光会显示在哪里？", answer: "Beta 跟随清晰正脸图中的面部中央和上颧骨区域。" },
      { question: "效果会对应某款高光产品吗？", answer: "不会。它用于比较质感方向和强度，不对应具体实体产品配方。" },
      ...sharedChineseFaqs
    ]
  },
  "ai-bridal-makeup": {
    ...englishPages["ai-bridal-makeup"],
    title: "AI 新娘妆",
    eyebrow: "婚礼妆容预览",
    h1: "试妆前先预览新娘妆",
    description: "探索温柔、经典、浪漫和杂志感新娘妆，为真实试妆提前准备参考。",
    primaryCta: "试新娘妆",
    secondaryCta: "保存灵感",
    seoTitle: "AI 新娘妆 | 在线预览婚礼妆容",
    seoDescription: "用 AI 在线预览新娘妆，包括温柔、浪漫、经典和杂志感婚礼妆容。",
    keywords: ["AI 新娘妆", "婚礼妆容 AI", "新娘妆试妆"],
    sections: ["婚礼妆预设", "可分享参考", "试妆沟通准备"],
    faqs: sharedChineseFaqs
  },
  pricing: {
    ...englishPages.pricing,
    title: "价格",
    eyebrow: "简单按次付费",
    h1: "先送 3 次，再以 $8 购买 100 次",
    description: "本地实时预览免费；登录后可用新账户赠送的 3 个额度生成，用完后可一次性购买 100 次，无订阅。",
    primaryCta: "免费开始",
    secondaryCta: "查看套餐",
    seoTitle: "AI 妆容价格 | $8 购买 100 次高清生成",
    seoDescription: "注册获得 3 次免费 AI 妆容结果，之后可通过 Creem 以 $8 一次性购买 100 次。",
    keywords: ["AI 妆容价格", "AI 试妆 credits", "虚拟试妆价格"],
    sections: ["3 次免费结果", "一次性额度包", "无订阅"],
    faqs: sharedChineseFaqs
  }
};

const pagesByLocale: Record<Locale, Record<LandingSlug, LandingPage>> = {
  en: englishPages,
  "zh-CN": chinesePages
};

export function getLandingPage(slug: LandingSlug, locale: Locale): LandingPage {
  return pagesByLocale[locale][slug] ?? pagesByLocale.en[slug];
}

export function slugFromPath(path: string): LandingSlug | null {
  const normalized = path.replace(/^\/|\/$/g, "") || "home";
  return landingSlugs.includes(normalized as LandingSlug) ? (normalized as LandingSlug) : null;
}

const styleIds = [
  "natural",
  "soft-glam",
  "clean-girl",
  "date-night",
  "wedding",
  "gothic",
  "y2k",
  "k-beauty",
  "douyin",
  "latina",
  "editorial",
  "cosplay"
] as const;

const styleCopy: Record<Locale, Record<(typeof styleIds)[number], Omit<MakeupStyle, "id">>> = {
  en: {
    natural: { name: "Natural", description: "Soft skin, balanced lips, and barely-there definition.", mood: "Everyday" },
    "soft-glam": { name: "Soft Glam", description: "Diffused eyes, lifted lashes, and polished complexion.", mood: "Polished" },
    "clean-girl": { name: "Clean Girl", description: "Glowy base, brushed brows, and fresh lip tint.", mood: "Fresh" },
    "date-night": { name: "Date Night", description: "Warm eyes, satin skin, and a confident lip.", mood: "Romantic" },
    wedding: { name: "Wedding", description: "Camera-ready radiance with timeless definition.", mood: "Elegant" },
    gothic: { name: "Gothic", description: "Deep lips, sculpted eyes, and dramatic contrast.", mood: "Dramatic" },
    y2k: { name: "Y2K", description: "Gloss, shimmer, and playful nostalgic color.", mood: "Playful" },
    "k-beauty": { name: "K-Beauty", description: "Dewy skin, soft gradients, and youthful color.", mood: "Dewy" },
    douyin: { name: "Douyin", description: "Sparkle eyes, lifted blush, and defined lips.", mood: "Viral" },
    latina: { name: "Latina", description: "Sculpted base, defined liner, and glossy lips.", mood: "Bold" },
    editorial: { name: "Editorial", description: "Statement color and high-fashion face framing.", mood: "Creative" },
    cosplay: { name: "Cosplay", description: "Character-driven color, contour, and eye emphasis.", mood: "Expressive" }
  },
  "zh-CN": {
    natural: { name: "自然妆", description: "柔和底妆、自然唇色和轻量轮廓。", mood: "日常" },
    "soft-glam": { name: "Soft Glam", description: "晕染眼妆、卷翘睫毛和精致底妆。", mood: "精致" },
    "clean-girl": { name: "Clean Girl", description: "水光底妆、野生眉和清透唇色。", mood: "清爽" },
    "date-night": { name: "约会妆", description: "暖调眼妆、缎光底妆和有存在感的唇色。", mood: "浪漫" },
    wedding: { name: "婚礼妆", description: "适合镜头的光泽感和经典五官修饰。", mood: "优雅" },
    gothic: { name: "哥特妆", description: "深色唇妆、立体眼妆和强对比轮廓。", mood: "戏剧" },
    y2k: { name: "Y2K", description: "高光、亮片和复古玩味色彩。", mood: "玩味" },
    "k-beauty": { name: "韩系妆", description: "水润肌肤、柔和渐层和减龄色彩。", mood: "水润" },
    douyin: { name: "Douyin 妆", description: "亮片眼妆、上提腮红和精致唇形。", mood: "热门" },
    latina: { name: "Latina 妆", description: "立体底妆、清晰眼线和玻璃唇。", mood: "大胆" },
    editorial: { name: "杂志妆", description: "高时装感色彩和强视觉五官框架。", mood: "创意" },
    cosplay: { name: "Cosplay 妆", description: "角色化色彩、修容和眼妆重点。", mood: "表现力" }
  }
};

export function getStyleLibrary(locale: Locale): MakeupStyle[] {
  return styleIds.map((id) => ({
    id,
    ...styleCopy[locale][id]
  }));
}

export const featureParts = [
  "lipstick",
  "foundation",
  "blush",
  "eyeshadow",
  "eyeliner",
  "mascara",
  "brows",
  "contour",
  "highlight"
] as const;

export const pricingPlans = [
  {
    id: "free",
    monthly: "$0",
    credits: "3 signup credits (once)",
    highlight: false
  },
  {
    id: "credits_100",
    monthly: "$8 once",
    credits: "100 credits",
    highlight: true
  }
] as const;

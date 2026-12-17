import type { NextConfig } from "next";

// 原生子进程按部署模块位置加载sharp；仅追踪相关路由所需的包和平台二进制。
const mediaSharpFiles = [
  "node_modules/sharp/dist/**/*.cjs",
  "node_modules/sharp/package.json",
  "node_modules/@img/sharp-*/**/*",
  "node_modules/@img/colour/**/*",
  "node_modules/detect-libc/**/*",
  "node_modules/sharp/node_modules/semver/**/*"
];

// 能力、报价、结账和后台执行都校验同一份 Linux x64 视频解码器。
const mediaVideoFiles = ["vendor/ffmpeg/linux-x64/*", "vendor/ffmpeg/COPYING.LGPLv2.1"];
const mediaWorkerFiles = [...mediaSharpFiles, ...mediaVideoFiles];

const nextConfig: NextConfig = {
  typedRoutes: false,
  outputFileTracingIncludes: {
    "/api/media/**": mediaWorkerFiles,
    "/api/billing/checkout": mediaVideoFiles,
    "/api/billing/status": mediaVideoFiles,
    "/pricing": mediaVideoFiles,
    "/zh-CN/pricing": mediaVideoFiles,
    "/api/inngest": mediaWorkerFiles,
    "/api/internal/media/step": mediaWorkerFiles,
    "/api/creations": mediaSharpFiles,
    "/api/creations/**": mediaSharpFiles
  },
  async rewrites() {
    return [{ source: "/zh/ai-makeup", destination: "/zh-CN/ai-makeup" }];
  },
  async redirects() {
    return [
      { source: "/ai-makeup/generator", destination: "/ai-makeup", permanent: true },
      { source: "/ai-makeup/filter", destination: "/virtual-makeup-try-on", permanent: true },
      { source: "/zh-CN/ai-makeup/generator", destination: "/zh-CN/ai-makeup", permanent: true },
      { source: "/zh-CN/ai-makeup/filter", destination: "/zh-CN/virtual-makeup-try-on", permanent: true }
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" }
        ]
      }
    ];
  }
};

export default nextConfig;

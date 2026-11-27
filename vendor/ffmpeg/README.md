# FFmpeg 8.1.3 静态制品

仓库内的 Linux x64 `ffmpeg` 与 `ffprobe` 由 FFmpeg 8.1.3 官方源码构建，采用 LGPL 2.1 或更高版本。许可文本见 [COPYING.LGPLv2.1](COPYING.LGPLv2.1)。对应源码可从 [FFmpeg 官方发行站](https://ffmpeg.org/releases/ffmpeg-8.1.3.tar.xz) 获取，源码包 SHA-256 为 `7138d28c96d9d3e3af4ee3d8cad72741f8ffb40da90c1112235dea3ecd3178a3`。

| 二进制 | SHA-256 |
| --- | --- |
| `linux-x64/ffmpeg` | `c7838696956a06b80a1baccb8208fe4e752fa8efa4d1bebc732e4e187552e1b2` |
| `linux-x64/ffprobe` | `c2939b2d95ecbf2260e7105cdfe67156aa6afd53083a2e7605c640a7c1ab6f93` |

构建使用 GCC 12 和 Debian Bookworm。解压已核对的源码包后执行以下命令。

```sh
./configure --disable-everything --disable-autodetect --disable-x86asm \
  --disable-network --disable-doc --disable-debug --disable-shared --enable-static \
  --pkg-config-flags=--static --extra-ldflags=-static --enable-ffmpeg --enable-ffprobe \
  --enable-protocol=pipe --enable-demuxer=mov --enable-decoder=h264,aac,mjpeg \
  --enable-encoder=rawvideo,pcm_s16le --enable-muxer=framecrc,pcm_s16le \
  --enable-parser=h264,aac,mjpeg --enable-filter=scale,format,aresample
make -j 6 ffmpeg ffprobe
strip ffmpeg ffprobe
```

两个媒体执行路由随函数打包这两个文件。Vercel 运行配置使用 `/var/task/vendor/ffmpeg/linux-x64/ffmpeg` 和 `/var/task/vendor/ffmpeg/linux-x64/ffprobe`，由已有解码器校验哈希。配置未启用时不执行二进制。

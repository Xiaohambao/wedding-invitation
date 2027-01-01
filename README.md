# 周晨涛 & 杜镓妍 · 婚礼请柬

一份为手机观看而设计的单页婚礼请柬（H5）。整体以「暮色鎏金 × 电影感」为主：深墨绿、暖象牙、香槟金与火漆红，搭配 5 张婚纱照和丰富的动态效果。

- **页面尺寸**：以 480px 手机画幅为基准。手机上全屏铺满；电脑/平板上自动居中显示为手机画幅，两侧是柔化的照片背景。
- **新郎**：周晨涛　**新娘**：杜镓妍
- **婚期**：2027 年 2 月 21 日（星期日）
- **时间**：17:58（下午 5 点 58 分）；16:58 恭候入席
- **地点**：南海樽鲜（温州商会大厦店）· 平湖市当湖街道胜利路温州商会大厦 C 幢 4 楼铂金厅
- **导航**：页面内「高德地图导航」按钮直接打开高德地图路线规划（当前定位 → 宴会地点）
- **背景音乐**：*Golden Light* — FreeVibeVault（CC BY 4.0；60.6 秒 AAC/M4A 无缝循环，线上优先走 CDN，另有 MP3 兼容回退）
- **宾客回执**：填写宾客姓名与出席人数后，通过 sendm8 邮件通知发送到新人邮箱；宾客无需注册或登录

![手机版首屏预览](preview.jpg)

## 线上地址

- **请柬页面（分享用）**：<https://xiaohambao.github.io/wedding-invitation/>
- **GitHub 仓库**：<https://github.com/Xiaohambao/wedding-invitation>
- 页面由 GitHub Pages 从 `master` 分支根目录自动构建；旧版请柬已保留在 `backup/old-invitation-2026-12-20` 分支。
- 如果此前分享过旧版 `/longpage/` 链接，该地址现在会自动跳转到新版首页。
- 页面、照片和字体由 GitHub Pages 自托管；背景音乐线上优先通过 jsDelivr 的 Gcore 节点加载，并保留仓库内本地音频作兜底（详见下方“动效与音乐”）。GitHub Pages 在中国大陆访问可能很慢；如果整页都打开不稳定，应把整站迁移到国内静态托管/CDN（通常需要已备案域名）。

---

## 打开方式

- 直接双击 `index.html` 即可打开；
- 或在本目录启动本地服务器：

```bash
python3 -m http.server 8080
# 浏览器打开 http://127.0.0.1:8080
```

推荐在手机宽度下查看，或者在手机浏览器、微信内置浏览器中打开。

## 个性化修改

打开 `assets/js/app.js`，编辑最上方的 `CONFIG`：

```js
const CONFIG = {
  groom: '周晨涛',
  bride: '杜镓妍',
  dateISO: '2027-02-21T17:58:00+08:00',   // 婚礼开始时间（带时区）
  timeZone: 'Asia/Shanghai',
  venue: '南海樽鲜（温州商会大厦店）',
  venueShort: '平湖 · 南海樽鲜',
  venueAddress: '平湖市当湖街道胜利路温州商会大厦C幢',
  venueHall: '4楼铂金厅',
  addressCopy: '平湖市南海樽鲜（温州商会大厦店），平湖市当湖街道胜利路温州商会大厦C幢4楼铂金厅',
  amapUrl: 'https://uri.amap.com/navigation?to=121.0225738,30.6778696,...',
  rsvpEndpoint: 'https://sendm8.com/f/你的回执邮箱',   // 宾客回执发送到 sendm8，再邮件通知
  cdnAudioBase: 'https://gcore.jsdelivr.net/gh/Xiaohambao/wedding-invitation@<提交SHA>/assets/audio/'
};
```

修改后刷新页面即可：

- 页面中的日期、星期、中文日期、大号 `02.21`、倒计时、日历文件都会自动同步；
- 倒计时结束后会显示「良辰已至 · 期待与你相见」；
- 「恭候入席」时间自动设为典礼前 1 小时（当前 16:58）；
- 所有姓名、地点、落款、页脚会自动更新；
- 页面地址由 `venueAddress` 与 `venueHall` 拼接显示，`addressCopy` 是「复制地址」写入的内容，修改地址时请同步这三项；保存到日历的地点会自动包含完整地址。
- 高德地图链接集中在 `CONFIG.amapUrl`，页面上的两个导航入口会自动同步；
- 回执通知邮箱同时写在 `CONFIG.rsvpEndpoint` 与 `index.html` 中 `#rsvpForm` 的 `action` 属性里；更换邮箱或表单端点时请同步修改两处；
- 线上背景音乐地址在 `CONFIG.cdnAudioBase` 中，使用固定到某次提交的 jsDelivr Gcore 地址（当前为 `a1b6dc41267ddf53b2f20babf620a071395247ee`）。替换音频后要提交并更新该提交号；如果 CDN 不可用，会按 M4A → MP3 自动回退到仓库内文件。`localhost`、`127.0.0.1` 和直接双击 `index.html` 预览时不请求 CDN，只使用本地音频；
- 如果改动后的姓名或地址包含字体子集中没有的生僻字，浏览器会自动回退到系统宋体；可重新生成 `assets/fonts/noto-serif-sc-subset.woff2` 以保持字形统一；
- 分享封面 `assets/og-cover.jpg` 内也写入了当前婚期与姓名，正式使用前若信息有变，请同步替换该图片。

### 高德地图地址

导航链接使用的坐标：`121.0225738,30.6778696`（GCJ-02 / 高德坐标），目的地名称：`平湖市南海樽鲜(温州商会大厦店)`。

> 校准说明：此前使用的公开工商信息坐标属于百度坐标（BD-09），若直接当作高德 GCJ-02 坐标使用，会在平湖本地产生约 700 米的落点偏移。现已换算为正确的高德坐标，并与温州商会大厦 C 幢的地址信息交叉核对。

- 直接导航：`https://uri.amap.com/navigation?to=121.0225738,30.6778696,<URL编码后的店名>&mode=car&policy=1&src=wedding-invitation&coordinate=gaode&callnative=1`
- 移动端未填写起点时，高德默认以「我的位置」为起点；
- 在手机上点击会唤起高德地图 App（未安装时打开高德网页版）；页面同时提供「复制地址」按钮，方便粘贴到地图或聊天里。
- 若高德地图的落点与宴会厅入口有偏差，可在高德内搜索店名，或把 `CONFIG.amapUrl` 中的坐标替换为实际入口坐标。

## 页面结构（手机单栏）

1. **首屏**：`2V5A3619.jpg`（最前）、标题逐字浮现、照片缓慢推进、鼠标/手指视差。页面打开后直接进入首屏，没有信封开场动画。
2. **01 序章**：写给宾客的信，婚戒 SVG 描线、落款与火漆印。
3. **02 故事**：`2V5A3889.jpg` 拱形肖像。
4. **03 婚期**：大数字日期、倒计时、邀请函、高德导航、复制地址、保存到日历、婚礼地点。
5. **04 光影**：`2V5A3606.jpg` 与 `7.22_0004.jpg`，点击打开灯箱；旋转徽章与引言。
6. **05 宾客回执**：宾客填写姓名与出席人数（1–30 位，含本人），提交后新郎新娘会收到邮件通知；可修改后重新提交。
7. **06 尾声**：`2V5A3761 精修.jpg`（最后），`收下这份喜悦` 花瓣爆发与 `分享请柬`。
8. **页脚**：姓名、日期、音乐署名与回到顶部。

## 动效与音乐

- 已移除开头的火漆信封与打开动画：页面加载后直接显示首屏，原有首屏入场动效照常播放。
- 背景音乐 *Golden Light* 使用 60.6 秒无缝循环剪辑版：从原曲 0:51.618–1:52.222 截取，末尾 3.7 秒与原曲循环起点前的预卷做等功率交叉淡化，避免截断和循环接缝。线上优先从 jsDelivr Gcore 节点加载 AAC-LC 128 kbps M4A；不支持 AAC、CDN 不可用或加载失败时自动回退，顺序为 CDN M4A → 本地 M4A → CDN MP3 → 本地 MP3。浏览器允许时打开页面即自动淡入；若被自动播放策略拦截，右上角按钮会变成“点我播放”，访客第一次点击、触摸、滚轮或按键时开启；在微信内置浏览器中还会通过 `WeixinJSBridge` 自动重试。右上角按钮可随时开关，并显示“加载中…”“点我播放”或“重试音乐”状态。
- Canvas 实时花瓣与金粉、首屏慢推镜、文字逐字出现、滚动渐显、图片裁切揭示、照片内部视差、3D 倾斜、金色跑马灯。
- 照片灯箱（左右方向键、`Esc`）、旋转徽章、按钮流光、收下喜悦的花瓣爆发。
- 支持 `prefers-reduced-motion`（关闭动效但保留内容）以及无 JavaScript 的静态请柬回退。

## 背景音乐授权

**Music: “Golden Light” by FreeVibeVault via FreeVibeVault**

Licensed under Creative Commons Attribution 4.0 International (CC BY 4.0)

<https://creativecommons.org/licenses/by/4.0/>

- 曲目页：<https://freevibevault.com/track/ko9k6vvfizz87x60fzef3vcf>
- 许可说明：<https://freevibevault.com/license>
- 本项目使用从原曲截取并转码的 60.604 秒循环版：`assets/audio/golden-light-loop.m4a`（AAC-LC 128 kbps，44.1 kHz 立体声 M4A，约 0.94 MiB）以及同源的 `assets/audio/golden-light-loop.mp3`（128 kbps MP3 兼容回退）；剪辑方法、源文件校验值与编码参数详见 `assets/audio/CREDITS.txt`
- 曲目页指定署名为“Music by FreeVibeVault via FreeVibeVault”；MP3 内嵌的 contributing artist 标签为 `karma_mobi`，页脚按曲目页的官方署名展示
- 许可要求署名，页脚已保留音乐署名与许可链接；如果不想展示署名，请更换为无需署名的音乐并删除页脚署名。

## 照片顺序

| 顺序 | 文件 | 页面位置 |
| --- | --- | --- |
| 1（最前） | `assets/photos/2V5A3619.jpg` | 首屏主视觉 |
| 2 | `assets/photos/2V5A3889.jpg` | 「暮色四合」故事段拱形肖像（同时作为电脑端两侧柔化背景） |
| 3 | `assets/photos/2V5A3606.jpg` | 「光影之间」第一张，可点击看大图 |
| 4 | `assets/photos/7.22_0004.jpg` | 「光影之间」第二张，可点击看大图 |
| 5（最后） | `assets/photos/2V5A3761 精修.jpg` | 尾声全幅照片，之后只接页脚 |

## 文件结构

```text
wedding-invitation/
├── index.html                      页面本体
├── README.md
├── preview.jpg                     手机版首屏预览图
├── longpage/index.html             旧版 /longpage/ 链接跳转到新版首页
└── assets/
    ├── favicon.svg
    ├── og-cover.jpg                分享封面
    ├── css/
    │   ├── style.css               基础样式、动效与原有响应式
    │   └── h5.css                  480px 手机画幅 H5 布局层
    ├── js/
    │   └── app.js                  配置 + 全部交互与动效
    ├── audio/
    │   ├── golden-light-loop.m4a   背景音乐（60.6 秒无缝循环，AAC/M4A，线上首选）
    │   ├── golden-light-loop.mp3   同源循环版 MP3 兼容回退
    │   └── CREDITS.txt             音乐来源与编辑说明
    ├── photos/                     5 张照片
    └── fonts/
        ├── noto.css
        ├── noto-serif-sc-subset.woff2
        ├── latin/                  Cormorant Garamond、Pinyon Script
        └── licenses/               字体 OFL 授权文本
```

## 说明

- 无第三方 JS 依赖；字体、图片与两套音频都在仓库内，离线预览可直接使用本地文件。线上背景音乐优先经 jsDelivr Gcore CDN 加载，失败时回退到 GitHub Pages 上的本地文件；宾客回执需要联网提交到 sendm8。若音频 CDN 在目标地区仍不稳定，可把两套音频同步放到国内对象存储/CDN，并把 `CONFIG.cdnAudioBase` 改为该地址（文件名保持不变）。
- 本页没有自建后端。宾客回执通过第三方静态表单服务 [sendm8](https://sendm8.com/) 发送邮件到新人邮箱，姓名与人数只用于统计席位；提交前请确认宾客知晓这一点。更换邮箱或服务时，同时修改 `index.html` 的 `#rsvpForm[action]` 与 `assets/js/app.js` 的 `CONFIG.rsvpEndpoint`。
- sendm8 的无账号端点需要收件人确认一次；本项目当前的邮箱已完成确认，回执会直接投递。若以后更换邮箱或端点，请查收 sendm8 发来的“Confirm form submissions”邮件（也检查垃圾邮件），点击确认后才会开始投递；确认前提交的回执会被暂存，确认后补发。也可以在 <https://sendm8.com/app> 用同一邮箱登录，管理垃圾回执、导出 CSV，或接入更多通知渠道。
- `收下这份喜悦` 是花瓣与祝语反馈；`保存婚期至日历` 会真实下载 `.ics` 文件（含前一天提醒）；`分享请柬` 使用系统分享或复制链接；`高德地图导航` 打开高德地图路线规划。
- 正式部署到公网时，建议把 `index.html` 中的 `og:image` 改为 `assets/og-cover.jpg` 的完整 HTTPS 地址，以便微信/社交平台正确抓取分享封面。
- 字体来源为 Google Fonts / Fontsource 的 SIL Open Font License 版本，授权文本见 `assets/fonts/licenses/`。

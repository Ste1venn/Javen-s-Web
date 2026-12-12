# MEMORY

## GOAL
把个人网站从「6 张等权案例卡片 + 时间断裂」改成一条可转述的管线主线，补齐日期、证据、联系路径与可引用性，并让构建自带校验；不改技术栈、不改任何现有 URL、不编造数字与个人信息。

## TRIED
- 基线：main 01f35b5，`npm ci && npm run build` 通过；全仓只有 4 次提交（2026-12-12 同日）。
- 并行 scout 三路盘点（内容/构建/视觉）后定案，再全量重构。
- 封面：先写脚本批量生成 6 张机制线条图（黑白灰 SVG），再逐张核对与正文一致。
- knot：cwebp 降质 + 880w 小图（140KB）作 srcset 小档，1480w 桌面档保留。

## KNOWN
- 内容四分工不变：`content/about.md`、`cases/`、`works/`、`notes/`；Pages CMS（.pages.yml）与 GitHub 网页编辑仍是更新入口，新增字段必须同步两处。
- 管线顺序：报名表→渠道看板(01)→身份合并(02)→初筛评测(03)→去重寻访(04)→预约同步(05)→官网检索(06)。编号 = 管线阶段，不是时间排名；月份只填正文能证的（01 九月起、02 十一月、03 十二月），其余留空由日期兜底。
- 三条笔记阅读路径由原 topic 收敛：数据与增长→数据与口径；AI 与产品、协作与决策→AI 与协作；学习与表达→写与学。slug/URL 不变，只改 topic 文本与首页推荐方式。
- Demo 收敛为真交互白名单 `counts/orders/threshold/capacity`（改一个量、看到结果）；其余 4 个按钮切文案 demo 已从 frontmatter 删除，页面保留机制图与正文静态阅读。
- 日期回填方法：逐文件执行 `git log --follow --diff-filter=A --pretty=format:%ad --date=short -- <file>` 取首次出现日。本仓 4 次提交全在同日，故全部回填 2026-12-12 —— 这是入库日不是写作日，详情页只显示日期，不断言写作时间；后续新文在 CMS 选日期即可。
- 签名元素 = 管线编号与细线母题；两个亮点已落地：(a) 首页管线线随滚动生长（`assets/pipeline.js`，reduced-motion 时静态完整）(b) 每案例页机制总图（flow figure 紧跟导语，正文前）。
- 联系方式：about.md 可选 `contact` 字段；缺失时只显示 GitHub（含页脚）。不编造邮箱/电话。
- 归档页不再把 27 篇正文塞进 data-text；改为 `dist/notes/search-index.json` 首次输入时按需 fetch，无脚本时全列表可读。
- 校验在 workflow 构建前执行 `node validate.js`：必填、slug 跨集合唯一、demo 白名单、cover 存在、本地链接不断、date 格式。MEMORY.md 不进 dist（只在仓库根目录）。

## NEXT
- 业主决定：`contact` 填什么（邮箱或链接）；各篇 date 是否按真实写作日回填（现为入库日 2026-12-12）；`discovery/visits/search` 三案例的月份是否补填。
- 业主在 Pages CMS 里确认新字段（date 日期选择器、stage、coverAlt、evidence、contact）表单可用。
- PR 合并后下一次推送验证 Pages 部署；search-index.json 与 sitemap lastmod 随构建更新。

## 第 2 轮（2026-12-12，分支 round2-master-polish，基于 main@4767961）

### TRIED
- 通读全部正文（about+cases+works+notes 共 38 篇）与 build/validate/CSS/JS，逐页核对 dist 的 description/og/JSON-LD/sitemap；半角标点夹中文、全角标点逐项扫描无命中，数字账（matched 28/12/12/48、source-mix 辛普森三段、review-queue 60/126 分钟、StatPick 36×3=108 与 30+25+25+20=100）逐条复算一致。
- 浏览器在 1440/390/380 三档逐页截图（首页/归档/案例/长笔记），`scrollWidth == clientWidth` 全过；380px 页眉页脚实测无溢出。关 JS：WebKit harness 无脚本拦截 API，改以静态产物核验——归档 27 条条目、案例正文与机制图均在静态 HTML 中，搜索框/筛选器以 hidden 呈现、demo 为空 div，脚本仅做增强。
- 图片：statpick.webp 1584w/265KB → 1280w/131KB、website.webp 1920w/91KB → 1280w/34KB（cwebp q82，后者暗部占比 4.1% vs 原图 4.3%，无损内容）；dist 1.4MB → 1.2MB。knot.webp 保留原图（srcset 已让多数访客取 880w 小档，再压会伤细线）。
- 新校验做负测试：related 指向不存在、2026-02-30 不存在日期、stage 错字、coverAlt 无 cover 四种坏数据均被拒并报字段名。

### KNOWN
- 文案与实现脱节已修正：personal-website 的「学习与表达」旧路径名、「第一段出现在首页」（实为摘要推荐位）、「打开归档即下载全部正文、索引拆分待以后做」（已实现延迟加载）三处与代码矛盾的描述；ibeauty summary「下载之后还能接着改」与正文「结构待验证」矛盾，改为待验证口径；discovery「六个人/四个」原无前提，现补「十人命中、六人返回」与机制图数字对齐；after-the-click「当面试一次」、four-months「三次改动」、about intro「AI 评测」同类小错一并修。
- outcome（页首）与 evidence（页尾）的重复表述已去重（metrics/identity/discovery/visits/search），evidence 只留过程事实与下一步，不再复读交付句。
- 案例机制图 figcaption 与 img alt 逐字相同（读屏重复）已删 figcaption，只留 alt；og:image 指向 SVG 在多数分享渠道不渲染，SVG 封面回退 knot.webp，webp 封面保持案例图。
- 首页管线列表右列语义定为「工作月份」：discovery/visits/search 无 month 时留空，不再用入库日 2026-12-12 冒充月份（日期仍在下方卡片与详情页）。
- works 四件补 coverAlt（按图实看图填：StatPick 黑封面波纹、reader 代码符号卡、iBeauty 文档样张、本站首页浏览器界面），build/validate/CMS 同步：有 cover 必填 coverAlt、无 cover 不留。
- validate.js 扩面：works summary 必填（与 README「每篇文章都有 summary」对齐）、date 真实日历校验、stage 六阶段白名单、month/order 类型、cover 的 /uploads/ 前缀、link 的 http(s) 前缀、related 与 about.journal 指向存在、文件名 slug 格式；.pages.yml 同步 works summary 必填、coverAlt 与 cover 成对（required:false + 校验兜底）、notes 表单 topic 提前到 category 之前；`npm run preview` 自带校验。
- CSS 去重与死代码：.meta/.question/.prose blockquote/.prose h2 的重复定义合并（对比度终值 #595959/#767676 保留）、删 .choices 按钮样式（demo 已全改滑杆/勾选）、.search-example、.study .detail、#notes .row:first-child、页尾冗余两行；button:focus-visible 补齐（原仅 a）、搜索框 placeholder 定色 #595959、.cover span #bbb→#767676、prefers-reduced-motion 补 translate 清零与 hover transform 禁用（箭头方向的 rotate transform 不动）。
- demos 文案与图对齐：counts 补「10 份合并重复后剩 8 人」（机制图同数）、threshold 标签「高于此档」改为「从第几档起」（与 output 一致）；三张 SVG 的 #777 小字（4.48:1）加深为 #595959。
- 三条阅读路径首页推荐核对：数据与口径领读 source-mix、AI 与协作领读 review-queue、写与学领读 spoken-outline，各路最强一篇成立，未改 order。

### 仍存疑（未改，原因写死）
- 首页管线仍只有「编号+阶段名+月份」，每阶段一句话由下方卡片 summary 承担；没有给管线单加描述句，因为无现成字段（要同步 frontmatter+CMS+六篇新文案）且与卡片区重复。four-months 手记卡位于管线与卡片之间同理保留：它讲贯穿四个月的同一虚构申请人，与分阶段卡片角度不同，不是复读。
- 案例页机制总图与正文讲同一机制：图是索引、正文是展开，重复在体例内可接受；本轮只删了图注与 alt 的逐字重复，未删图或文。
- 案例社交卡 og:image 用通用 knot 而非逐案图：零生产依赖下 CI 没有 SVG→PNG 光栅器，SVG og 图在多数渠道不渲染，这是机制限制不是偏好。
- knot.webp 1480w/376KB 仍是最大单文件：主要由 og:image 与大屏 Retina 的 1480w 档消费，多数访客走 880w srcset；重压细线有损，保真优先。
- CSS 未压缩（约 21KB）：零依赖构建无压缩管线，手写维护期接受；无脚本时 demo 仍是空位（正文与机制图可读），这是刻意的降级而非缺失。

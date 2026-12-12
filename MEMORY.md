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

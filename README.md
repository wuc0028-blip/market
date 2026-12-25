# 乐享购物 · LEXI MARKET

面向生活方式电商的响应式购物作品集。使用 Vue 3、TypeScript、Vite 和 Node.js 构建，覆盖发现商品到订单完成的演示流程。

## 本地运行

使用 Node.js 22.18+ 或 24.12+。

```bash
npm ci
npm run dev
```

打开终端显示的地址。开发服务同时提供本地订单接口。

```bash
npm test
npm run typecheck
npm run build
npm run preview
```

预览构建时若需使用本地订单接口，先以 `VITE_LOCAL_API=true npm run build` 构建，再运行 `npm run preview`。默认静态构建使用浏览器本地数据。

## 开场动效

首次进入首页时播放约两秒的品牌开场。购物袋标志逐笔绘制，光轨穿过画面，双侧面板展开后露出商城。支持点击跳过或按 Escape，页脚可重播。每个浏览器标签页默认只播放一次，系统开启减少动态效果时自动跳过。深链接直接进入对应页面。

动效使用 Vue、SVG 和 CSS，不依赖视频或额外动画库。

## 购物体验

首页采用画册式场景轮播，提供居家、桌面和咖啡三个篇章。支持自动播放、暂停、键盘切换、触屏滑动和分类入口。鼠标悬停、键盘聚焦、页面隐藏或轮播离开视口时暂停播放，减少动态效果偏好下关闭自动播放。

导航和轮播视觉参考 [Aesop 官网](https://www.aesop.com/)，场景文案和版式为本项目设计。轮播配图来自 Unsplash 的[居家场景](https://images.unsplash.com/photo-1600210492486-724fe5c67fb0)、[灯光场景](https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85)与[咖啡场景](https://images.unsplash.com/photo-1495474472287-4d71bcdd2085)。

商品目录包含 25 件演示商品，覆盖数码影音、居家生活、穿搭运动和咖啡日用。新增商品支持搜索、收藏、对比、购物车和订单流程。

- 全幅产品主视觉、三期精选轮播、触屏滑动、生活场景入口和分类筛选。
- 毛玻璃固定导航、展开式搜索与实时建议，支持 Ctrl / ⌘ K。
- 独立商品展示页提供图片缩放、页内导航、滚动定位和评价筛选。
- 滚动渐显与轻微主视觉视差支持系统减少动态效果偏好。
- 搜索、价格与评分排序、分页加载、商品对比、收藏和最近浏览。
- 商品详情支持数量选择、示例评价筛选和个人评价展示。
- 购物车支持单选、全选、数量调整和按选中商品结算。
- 会员中心支持个人资料、订单概览、地址管理和默认地址。
- 结算包含地址确认、模拟支付、支付结果和订单详情。
- 订单支持状态筛选、取消、模拟发货、确认收货、评价和再次购买。
- 灵感助手支持自然语言品类与预算匹配，也可手动调整条件。当前采用本地规则，未调用大模型。
- 六篇生活选购指南覆盖桌面布置、咖啡、阅读、通勤、周末出行和送礼。指南支持分类浏览、页内跳转与按需勾选搭配商品。
- 场景搭配展示组合理由和实时合计，可将选中的商品一起加入购物车。
- 发现推荐依据本机浏览与收藏记录生成，支持品类、预算筛选和清除浏览记录。
- 商品对比支持最多三件商品，展示价格、适用人群、参考规格和购买前注意事项。
- 商品详情补充使用建议、参考规格和常见问题。用户提问仅保存在本机。
- 搜索支持商品和选购指南，商品列表支持价格范围筛选。
- 支持移动端布局、键盘操作、弹层焦点管理和减少动态效果偏好。

## 数据与实现

- `src/Storefront.vue` 负责首页、购物车与灵感助手。
- `src/ProductExperience.vue` 负责商品展示与页内导航。
- `src/shoppingContent.ts` 保存原创指南、商品建议和演示规格。
- `src/additionalEditorial.ts` 保存扩展商品的选购建议、规格和问答。
- `src/GuideExperience.vue`、`src/GuideShelf.vue` 提供指南阅读与首页入口。
- `src/SceneShowcase.vue`、`src/SceneBundle.vue` 提供场景搭配和组合购买交互。
- `src/DiscoveryShelf.vue`、`src/CompareExperience.vue` 提供本地推荐与商品对比。
- `src/content-experience.css` 定义指南、搭配和对比页面的响应式样式。
- `src/storefront-theme.css` 定义产品展示、导航和响应式视觉样式。
- `src/MemberWorkspace.vue` 负责会员、地址、结算、支付和订单页面。
- `src/commerce.ts` 定义订单状态、地址和支付方式等类型。
- `server/catalog.json` 是前后端共用的商品数据。
- `server/orders.mjs` 提供订单创建与状态更新接口，订单记录保存在 `server/.data/orders.json`。
- 个人资料、地址、购物车和订单展示记录保存在当前浏览器的 localStorage。地址不会发送到订单接口。
- `tests/orders.test.mjs` 使用独立临时目录验证订单金额、状态变更和持久化。

本项目为作品集演示。支付不会扣款，发货为模拟操作，商品评分与初始评价为示例。未接入真实账户、支付网关或物流服务。建议使用虚构地址体验流程。

指南中的选购建议为本项目原创。商品规格和问答为演示内容，不能作为真实商品参数依据。个性化推荐使用本地规则，不向外部服务发送浏览记录。

原小兔鲜接口和页面保留在 `src/apis` 与 `src/views`，新版使用独立的数据和页面实现。

## 发布

仓库包含 GitHub Pages 工作流。将代码推送到 GitHub 的 main 分支，在仓库 Settings → Pages 中选择 GitHub Actions，随后在 Actions 查看部署结果。

GitHub Pages 仅托管静态页面，订单流程使用浏览器本地存储。需要验证 Node 订单接口时使用本地开发服务或启用接口的预览服务。

## 设计参考与图片

产品展示与导航参考 [Apple 官网](https://www.apple.com/) 和 [AirPods Pro 产品页](https://www.apple.com/airpods-pro/)。

商品评价与评分筛选参考 [Amazon Buy with Prime 的评价展示说明](https://buywithprime.amazon.com/knowledge-center/reviews-from-amazon)。界面与文案为本项目设计。

场景选购参考 [IKEA 的空间灵感内容](https://www.ikea.com/gb/en/rooms/living-room/how-to/very-small-living-room-ideas-to-maximise-your-space-pub655da950/)，收藏整理参考 [Etsy 的收藏使用说明](https://help.etsy.com/hc/en-in/articles/115015439627-How-to-Keep-Track-of-Items-and-Shops-You-Love?segment=shopping)。指南配图来自 [Unsplash](https://unsplash.com/)，已保存在 `public/images/guide-*.jpg`。

商品图片来自 Unsplash，已下载至 `public/images`，运行时无需外部图片服务。商品名称与价格为演示数据。

- [耳机](https://images.unsplash.com/photo-1505740420928-5e560c06d30e)
- [腕表](https://images.unsplash.com/photo-1523275335684-37898b6baf30)
- [台灯](https://images.unsplash.com/photo-1507473885765-e6ed057f782c)
- [运动鞋](https://images.unsplash.com/photo-1542291026-7eec264c27ff)
- [咖啡](https://images.unsplash.com/photo-1495474472287-4d71bcdd2085)
- [无线耳机](https://images.unsplash.com/photo-1546435770-a3e426bf472b)
- [键盘](https://images.unsplash.com/photo-1587829741301-dc798b83add3)
- [相机](https://images.unsplash.com/photo-1516035069371-29a1b244cc32)
- [绿植](https://images.unsplash.com/photo-1501004318641-b39e6451bec6)
- [阅读灯](https://images.unsplash.com/photo-1540932239986-30128078f3c5)
- [单肩包](https://images.unsplash.com/photo-1548036328-c9fa89d128fa)
- [太阳镜](https://images.unsplash.com/photo-1473496169904-658ba7c44d8a)
- [咖啡杯](https://images.unsplash.com/photo-1514228742587-6b1558fcca3d)
- [音箱](https://images.unsplash.com/photo-1545127398-14699f92334b)

扩展商品配图同样来自 Unsplash

- [一体机](https://images.unsplash.com/photo-1527443224154-c4a3942d3acf) · [鼠标](https://images.unsplash.com/photo-1527814050087-3793815479db) · [平板](https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0)
- [高脚凳](https://images.unsplash.com/photo-1503602642458-232111445657) · [沙发](https://images.unsplash.com/photo-1555041469-a586c61ea9bc) · [书桌](https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd)
- [双肩包](https://images.unsplash.com/photo-1553062407-98eeb64c6a62) · [休闲鞋](https://images.unsplash.com/photo-1608231387042-66d1773070a5)
- [拿铁](https://images.unsplash.com/photo-1541167760496-1628856ab772) · [咖啡豆](https://images.unsplash.com/photo-1447933601403-0c6688de566e) · [咖啡曲奇](https://images.unsplash.com/photo-1544787219-7f47ccb76574)

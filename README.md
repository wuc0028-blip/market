# 乐享购物 · LEXI MARKET

面向生活方式电商的响应式购物体验。以 Vue 3、TypeScript 和 Vite 构建，提供商品发现、分类筛选、搜索、详情、心愿清单、购物车和演示订单。

## 本地运行

使用 Node.js 22.18+ 或 24.12+。

```bash
npm ci
npm run dev
```

打开终端显示的本地地址。生产构建与预览

```bash
npm run build
npm run preview
```

## 设计与交互

- 温暖中性色、深绿色和统一的圆角层级，突出商品照片与阅读顺序。
- 支持桌面和移动端布局、键盘焦点、减少动态效果偏好。
- 灵感助手根据用户主动选择的分类和预算实时筛选商品，采用可解释的规则推荐，未接入大模型。
- 搜索与分类即时反馈，购物车支持数量调整，收藏与订单跨刷新保留。
- 商品模型与分类使用 TypeScript 类型，交互由 Vue 响应式状态驱动。

## 数据说明

当前为作品集演示版本。商品来自 server/catalog.json。开发与预览服务提供本地订单接口，订单写入 server/.data/orders.json。收藏、购物车和订单展示记录保存在当前浏览器的 localStorage。订单不会发货或扣款，也不涉及真实账户。原有接口与页面保留在 src/apis 和 src/views，当前首页使用独立的 Storefront 实现。

## 发布

仓库包含 GitHub Pages 工作流。将代码推送到 GitHub 的 main 分支，在仓库 Settings → Pages 中选择 GitHub Actions。随后在 Actions 查看部署结果。静态发布版本使用浏览器本地数据。若部署支持 Node 接口的服务，可在构建时设置 VITE_LOCAL_API=true；Vite 预览服务可用于本地验证接口。

## 图片

商品展示图片来自 Unsplash，下载后随项目保存，运行时无需外部图片服务。图片仅用于示例，商品名称与价格为演示数据。

- [耳机](https://images.unsplash.com/photo-1505740420928-5e560c06d30e)
- [腕表](https://images.unsplash.com/photo-1523275335684-37898b6baf30)
- [台灯](https://images.unsplash.com/photo-1507473885765-e6ed057f782c)
- [运动鞋](https://images.unsplash.com/photo-1542291026-7eec264c27ff)
- [咖啡](https://images.unsplash.com/photo-1495474472287-4d71bcdd2085)
- [无线耳机](https://images.unsplash.com/photo-1546435770-a3e426bf472b)

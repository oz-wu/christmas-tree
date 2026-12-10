# 🎄 梦幻 3D 粒子流光圣诞树（朋友圈全员互通祝福页）

一个专为**圣诞节发朋友圈**打造的动态 3D 粒子流光圣诞树网页：
- **深蓝极光开场粒子大戏**：固定镜头开场，银白六角星在底部悬浮呼吸后起飞螺旋盘旋，粒子逐层聚拢长成锥形圣诞树，白色霓虹灯带缠绕树身，树顶六角星点亮，金色铃铛、红绿金立体圆球与雪花挂饰依次闪烁，湖面环形光纹扩散，底部浮现花体字 `"Merry Christmas"`，支持右上角一键重播。
- **五大 GitHub 爆款触控互动**：
  - **合拢成树 ⇄ 漫天银河星云**：点击右侧「星云」按钮或双击圣诞树，粒子与挂饰丝滑炸裂成旋转星云，再点一次精准聚拢回树。
  - **枝头 3D 拍立得祝福挂牌**：朋友发的祝福自动挂上树梢发光挂牌，点击任意挂牌弹出金边拍立得祝福卡片并支持前后翻阅。
  - **三套氛围主题一键换肤**：极光蓝银 / 香槟奢金 / 粉金梦境，夜空、极光、霓虹与花体字同步换肤。
  - **夜空流光烟花 + 圣诞倒计时**：左上角实时倒计时，右侧一键燃放多层粒子烟花（发祝福时也会自动绽放）。
  - **1080×1920 朋友圈纪念海报**：一键合成高清竖屏纪念海报，微信手机端长按即可保存发朋友圈。
- **全员实时祝福滚动**：朋友们打开链接即可写下自己的圣诞祝福，发送瞬间绽放「许愿流星」飞向树顶，祝福胶囊自动防重叠飘过夜空，并实时同步给所有打开页面的朋友。
- **内置圣诞水晶八音盒**：纯 Web Audio API 合成《We Wish You a Merry Christmas》《Silent Night》《Jingle Bells》三首经典旋律，零外链依赖永不失效，星光随音符轻微呼吸。

---

## 1. 本地预览与手机同 Wi-Fi 实测

本项目**零第三方依赖**，无需 `npm install`，直接运行：

```bash
node server.js
```

启动后终端会打印两个地址：
- **电脑预览**：`http://localhost:3000`
- **手机实测**：用手机连接同一个 Wi-Fi，在浏览器或微信里打开终端输出的局域网地址（例如 `http://10.x.x.x:3000`）即可真实感受手机竖屏效果。

本地运行时，所有祝福都会持久化保存在 `data/wishes.json` 中（刷新或重启不丢失）。

---

## 2. 个性化定制（发朋友圈前必看）

打开 `public/index.html`，找到顶部的 `window.TREE_CONFIG` 配置块，可以 10 秒定制标题和你的专属落款：

```js
window.TREE_CONFIG = {
  title: 'Merry Christmas',
  subtitle: '2026 · 星光圣诞许愿树',
  // 填写你的专属署名，例如 '来自 小明 的圣诞祝福'；留空则不显示
  hostSignature: '',
  // 增量拉取新祝福的间隔（毫秒）
  pollIntervalMs: 7000
};
```

如果想修改页面初始自带的几条暖心祝福：
- 本地运行修改 `data/seed-wishes.json`（删除旧的 `data/wishes.json` 后重启即重新载入）。
- 云端部署可同步修改 `functions/api/wishes.js` 或 `api/wishes.js` 顶部的 `SEED_WISHES`。

---

## 3. 免费上线发朋友圈（全员互通祝福）

要让朋友圈里的所有朋友都能打开链接并**互相看到彼此发的祝福**，推荐以下两种**完全免费、自带 HTTPS** 的一键部署方案：

### 方案 A：Cloudflare Pages + KV（最推荐，全球免费稳定）

项目已内置 `functions/api/wishes.js` 和 `functions/api/health.js`，直接支持 Cloudflare Pages：

1. 将本项目文件夹推送到你的 GitHub 仓库（或在 Cloudflare Pages 选择 **Direct Upload（直接上传）** 也可）。
2. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)：
   - 先进入 **Storage & Databases → KV**，创建一个新的 KV 命名空间，例如命名为 `christmas-wishes`。
   - 进入 **Workers & Pages → Create → Pages → Connect to Git**，选择你的仓库：
     - **Build command（构建命令）**：留空
     - **Build output directory（输出目录）**：填写 `public`
   - 部署完成后，进入该项目的 **Settings → Functions → KV namespace bindings**，添加绑定：
     - **Variable name（变量名）**：`WISHES_KV`（必须完全一致）
     - **KV namespace**：选择刚才创建的 `christmas-wishes`
   - 触发一次重新部署（Retry deployment），所有朋友发出的祝福就会永久保存在 Cloudflare KV 中并实时全员共享！

> **微信分享小贴士**：Cloudflare 默认域名（`*.pages.dev`）在国内部分地区微信中偶尔可能较慢，如果你有自己的域名，在 Cloudflare Pages 的 **Custom domains（自定义域名）** 中绑定一个子域名（如 `xmas.yourdomain.com`），微信里打开会极速秒开。

---

### 方案 B：Vercel + Upstash Redis（同样免费）

项目已内置 `vercel.json` 和 `api/wishes.js`：

1. 将本项目推送到 GitHub，在 [Vercel](https://vercel.com/) 导入该项目直接点击 **Deploy** 即可访问。
2. 为了让祝福在 Serverless 重启后依然持久保存：
   - 在 Vercel 项目页面的 **Storage** 标签中点击 **Create Database**，创建一个免费的 **Upstash Redis** 数据库并连接到当前项目（会自动注入 `KV_REST_API_URL` / `KV_REST_API_TOKEN` 或 `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` 环境变量）。
   - 重新部署一次即自动启用全员持久化存储。

---

### 方案 C：自有云服务器（阿里云 / 腾讯云等）

直接上传整个目录到服务器，使用 `node server.js`（或配合 `pm2 start server.js --name xmas-tree`）后台常驻，并用 Nginx 反代至 80/443 端口绑定 HTTPS 域名即可。祝福数据会自动保存在 `data/wishes.json`。

---

## 目录结构

```text
├── public/                 # 前端页面（纯原生零依赖）
│   ├── index.html          # 主页面与微信分享 meta、个性化配置
│   ├── style.css           # 暗夜流光玻璃态样式与移动端安全区适配
│   ├── tree.js             # 3D 粒子流光圣诞树与飘雪流星引擎
│   ├── music.js            # Web Audio API 圣诞水晶八音盒引擎
│   ├── app.js              # 防重叠弹幕调度器、实时同步与交互逻辑
│   ├── favicon.svg         # 页面图标
│   └── share-cover.svg     # 社交分享封面图
├── server.js               # 本地预览 / 自有服务器零依赖后端
├── functions/api/          # Cloudflare Pages Functions 全员互通接口
├── api/                    # Vercel Serverless 全员互通接口
├── vercel.json             # Vercel 路由与静态目录配置
├── data/seed-wishes.json   # 初始暖心祝福种子数据
└── README.md               # 使用与部署指南
```

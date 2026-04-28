# 灵魂漫游：愚人之旅 —— Web 完整部署版 V3

这是一个**可直接部署的静态网页版**，不需要 React 构建、不需要安装 Node、不需要后端。手机和电脑会自动适配。

## 1. 文件结构

```text
soul_journey_web_v3/
├── index.html          # 网页入口
├── styles.css          # 响应式样式，手机/电脑自适配
├── data.js             # 剧情、大牌、洞察、十层场景数据
├── app.js              # 游戏逻辑：双轨旅程、计分、觉醒、对比页
├── bgm-ambient.mp3     # 背景音乐
└── cards/              # 22张塔罗牌图 + 牌背
```

## 2. 本地预览

### 方式 A：直接打开

双击 `index.html` 即可打开。若浏览器限制本地音频播放，用方式 B。

### 方式 B：启动一个本地网页服务，推荐

在这个文件夹里打开终端：

```bash
python -m http.server 5173
```

然后浏览器打开：

```text
http://localhost:5173
```

## 3. 部署到 Netlify，最简单

1. 打开 Netlify。
2. 选择 `Add new site` / `Deploy manually`。
3. 把整个 `soul_journey_web_v3` 文件夹拖进去。
4. 等待部署完成，会得到一个公开网址。

这个版本是纯静态网站，不需要设置 build command，也不需要设置 publish directory。如果 Netlify 要求填写，publish directory 就填根目录 `/`。

## 4. 部署到 GitHub Pages

1. 新建一个 GitHub 仓库，例如 `soul-journey`。
2. 把 `soul_journey_web_v3` 文件夹里的所有文件上传到仓库根目录。
3. 进入仓库 `Settings` → `Pages`。
4. Source 选择 `Deploy from a branch`。
5. Branch 选择 `main`，目录选择 `/root`。
6. 保存后等待 1-3 分钟。
7. 打开 GitHub Pages 给出的链接。

本项目使用相对路径，如 `cards/fool.jpg`，所以放在 GitHub Pages 子路径下也能正常加载。

## 5. 部署到 Vercel

1. 新建项目并导入仓库。
2. Framework Preset 选择 `Other`。
3. Build Command 留空。
4. Output Directory 留空或填 `.`。
5. 点击 Deploy。

## 6. 手机/电脑自适配说明

已做以下适配：

- 桌面端：剧情区 + 侧边牌面/元素条双栏布局。
- 平板端：自动收窄卡片间距。
- 手机端：单栏布局、按钮全宽、选项卡纵向排列。
- 使用 `100svh` 避免手机浏览器地址栏导致高度错乱。
- 图片使用自适应宽度，塔罗牌保持 2:3 比例。

## 7. 修改内容的位置

### 修改剧情

编辑 `data.js` 里的：

```js
window.SCENES = [...]
```

每一层都有：

- `title`：标题
- `lessonTheme`：课题
- `narrativeText`：剧情段落
- `choices`：三个选项
- `elementDelta`：元素加分
- `wisdomText`：选择后的金句

### 修改大牌结果文案

编辑 `data.js` 里的：

```js
window.MAJOR_ARCANA = [...]
window.ARCANA_INSIGHTS = {...}
```

### 修改判定算法

编辑 `app.js` 里的：

```js
const PROFILES = {...}
function determineArcana(...)
```

### 修改视觉风格

编辑 `styles.css` 顶部变量：

```css
:root {
  --bg: #050505;
  --gold: #c8a866;
  --text: #f0f0f0;
}
```

## 8. 当前版本已实现

- 10层互动叙事
- 9次三选一
- 第10层灵魂觉醒
- 四元素计分：火、水、风、土
- 行为模式：直面、观望、回避
- 第一轮真实自我
- 第二轮理想自我
- 真实 vs 理想对比页
- 命运重遇机制
- 22张大牌结果池：含教皇 V、审判 XX
- 背景音乐开关
- 星光粒子背景
- 手机/电脑响应式布局

## 9. 测试清单

部署前至少走三遍：

1. 一直选 A：检查是否能完整走到真实结果和第二轮。
2. 一直选 C：检查回避和命运重遇是否出现，不应卡死。
3. 混合选择：检查真实/理想结果对比页是否正常。

如果图片不显示，检查 `cards/` 文件夹是否和 `index.html` 在同一级目录。
如果音乐不播放，先点击页面里的“开启音乐”，这是浏览器的自动播放限制。

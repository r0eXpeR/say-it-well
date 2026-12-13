<div align="center">

<img src="public/mark.svg" width="88" alt="好好说话标志">

# 好好说话

**读懂网络热梗，和孩子一起练习更具体、更有温度的表达。**

[在线访问](https://r0exper.github.io/say-it-well/) · [提交新热梗](https://github.com/r0eXpeR/say-it-well/issues/new?template=new-meme.yml) · [纠正词条](https://github.com/r0eXpeR/say-it-well/issues/new?template=fix-entry.yml) · [贡献指南](CONTRIBUTING.md)

[![部署](https://github.com/r0eXpeR/say-it-well/actions/workflows/deploy.yml/badge.svg)](https://github.com/r0eXpeR/say-it-well/actions/workflows/deploy.yml)
[![代码许可](https://img.shields.io/badge/代码-MIT-227452)](LICENSE)
[![内容许可](https://img.shields.io/badge/内容-CC_BY_4.0-227452)](LICENSE-CONTENT.md)

</div>

[![好好说话首页](docs/desktop.png)](https://r0exper.github.io/say-it-well/)

## 这个项目做什么

孩子回了一句「那咋了」，大人听着刺耳，孩子可能只是想接同学的梗。「好好说话」解释这些热梗的意思，也给出两句能直接用的话：**换个说法**，以及**听到这句可以怎样接**。

项目缘起于抖音 @导演王木林 的短片《当孩子满口网络热梗，是否需要及时制止？》，适合家长、老师，也适合想把话说清楚的任何人。

我们不主张禁止热梗。朋友间都觉得有趣的梗能让人更亲近，用来嘲笑、敷衍或伤人时，才值得换一句。

## 可以怎么用

- **查热梗**：收录 78 条，支持按梗名、别名和意思搜索，也能按来源和用法筛选。
- **回看短片**：19 条来自短片，点开就能跳到对应片段。
- **练对话**：场景指南按步骤拆解课堂、餐桌和同学之间的难题。
- **分享词条**：每条热梗都有独立链接，例如 [YYDS](https://r0exper.github.io/say-it-well/#meme/yyds)。

<p align="center"><img src="docs/mobile.png" width="640" alt="手机上的首页和词条详情"></p>

## 参与共建

不会写代码也能参与，有 GitHub 账号就行：

| 想做的事 | 入口 |
| --- | --- |
| 提交一个还没收录的梗 | [提交新热梗](https://github.com/r0eXpeR/say-it-well/issues/new?template=new-meme.yml) |
| 释义、例句或来源有误 | [纠正词条](https://github.com/r0eXpeR/say-it-well/issues/new?template=fix-entry.yml) |
| 分享一段说僵了的对话 | [分享对话案例](https://github.com/r0eXpeR/say-it-well/issues/new?template=dialogue.yml) |
| 网站出错或有改进想法 | [反馈问题](https://github.com/r0eXpeR/say-it-well/issues/new?template=bug.yml) |

想直接改词条或代码，请看[贡献指南](CONTRIBUTING.md)。参与讨论前请读一下[行为准则](CODE_OF_CONDUCT.md)。

## 本地运行

需要 Node.js 20.19+ 或 22.12+。

```bash
git clone https://github.com/r0eXpeR/say-it-well.git
cd say-it-well
npm install
npm run dev
```

打开终端里显示的地址即可，默认是 `http://localhost:5173/say-it-well/`。

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 启动开发服务 |
| `npm run validate` | 检查词条和场景的格式 |
| `npm run build` | 校验数据并构建到 `dist/` |
| `npm run preview` | 预览构建结果 |

## 目录

```text
data/memes.json      热梗词条
data/lessons.json    场景指南
src/                 页面脚本与样式
public/              短片、插画、字体等静态资源
scripts/validate.mjs 数据校验
.github/             Issue 表单与自动部署
```

## 部署

推送到 `main` 后，GitHub Actions 会校验数据、构建并发布到 GitHub Pages。

Fork 后想部署自己的版本：

1. 在仓库 **Settings → Pages** 里，把 Source 设为 **GitHub Actions**。
2. 仓库改了名，就把 `vite.config.js` 里的 `/say-it-well/` 换成新仓库名。部署到域名根目录时，用 `BASE_PATH=/ npm run build`。
3. 把 `index.html` 和 `src/main.js` 里的网站与仓库地址换成自己的。
4. 短片的授权只针对本项目，请先从你的版本里移除 `public/story.mp4`。

## 许可与致谢

- 代码采用 [MIT](LICENSE)。
- 词条、场景等原创文字采用 [CC BY 4.0](LICENSE-CONTENT.md)。
- 短片由抖音 **@导演王木林** 创作，经授权在本项目中使用，**不在上述许可范围内**，转载或另作他用请联系作者。
- 字体 [Ma Shan Zheng](https://github.com/googlefonts/mashanzheng) 采用 OFL 1.1，图标来自 [Phosphor Icons](https://phosphoricons.com/)（MIT）。

词条所附报道用于核对用例，不代表梗的最早出处。

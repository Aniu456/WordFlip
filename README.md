# WordFlip

使用 Vue 3、Pinia、Vue Router 和 Vite 开发的英语、日语单词翻牌配对游戏。

[在线体验](https://aniu456.github.io/WordFlip/) · [语音试听与来源](https://aniu456.github.io/WordFlip/audio/credits.html)

## 运行

```sh
pnpm install
pnpm dev
```

打开终端显示的本地地址即可开始游戏。

## 构建与预览

```sh
pnpm build
pnpm preview
```

## GitHub Pages

推送到 `main` 后，GitHub Actions 会运行测试、构建并发布 `dist/`。也可在 [Pages 工作流](https://github.com/Aniu456/WordFlip/actions/workflows/pages.yml) 手动发布。线上使用 `#/` 路由，支持直接打开和刷新[会话链接](https://aniu456.github.io/WordFlip/#/phrases/ja/restaurant)。

## 数据

- `public/data/wordbooks.json`：来自 [ECDICT](https://github.com/skywind3000/ECDICT) 的四级、六级和托福英语词库，许可证见同目录下的 `ECDICT-LICENSE.txt`（MIT）。
- `public/data/japanese.json`：400 个日常日语单词及短语，分为 10 个分类，包含假名读音、罗马音和中文释义。

两种词库均在运行时通过 `fetch` 加载。最佳成绩和选择的模式保存在浏览器的 `localStorage` 中；步数越少成绩越好，步数相同时比较用时。

## 场景会话

`public/data/phrases-ja.json` 和 `public/data/phrases-en.json` 各有 6 个场景，每个场景有 10 句按对话顺序排列的常用语。导航栏的「点读卡片」可切换常速和慢速。首页选择「场景会话」即可玩句子与中文意思的配对游戏。单个场景的挑战模式使用全部 10 句，「全部场景」可挑战 12 对。

## 发音与谐音

翻牌、点读和复习共用「中文谐音」开关。单词谐音依据英语音标或日语假名生成，会话使用词库自带的谐音。日语单词中的「—」表示延长一拍，「·」表示停顿一拍。谐音仅供记忆，重音、音长和近似音请以实际听到的发音为准。

| 内容 | 真人录音 | 预生成神经语音 |
| --- | ---: | ---: |
| 英语单词 | 4,567 | 4,836 |
| 日语单词 | 375 | 25 |
| 英日会话 | 0 | 120 |

真人录音来自 Shtooka / SWAC、Kanji alive 和 Lingua Libre。合成语音由 Kokoro-82M 预先生成，会话根据角色区分音色。见[语音来源和许可](public/audio/credits.html)及[逐条录音索引](public/audio/recordings.json)。若分发构建产物，请保留来源说明和索引。

`pnpm dev` 和 `pnpm build` 会将 `audio/` 下的 ZIP 自动展开到 `public/audio/clips/`。每条 MP3 以应用内的词条 ID 命名（英语单词加 `en-` 前缀）。网页按需播放单条音频，不需要语音服务密钥；加载失败或超时后尝试设备的英语或日语语音。点读和复习可选择常速或 0.65 倍速。

运行 `node --test` 检查谐音、语音包覆盖、录音来源和播放回退行为。

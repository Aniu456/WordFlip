# WordFlip · 英语与日语翻牌游戏

**[开始翻牌](https://wordflip.benny.ltd/)** · [英语点读](https://wordflip.benny.ltd/phrases/en/restaurant) · [日语点读](https://wordflip.benny.ltd/phrases/ja/restaurant) · [TED 主题练习](https://wordflip.benny.ltd/phrases/en/ted-focus) · [语音试听](https://wordflip.benny.ltd/audio/credits.html)

翻开卡片，把英语或日语和中文释义配成一对。也可以先听餐厅、问路、购物等场景对话，再用同一组句子玩翻牌。手机和电脑都能直接打开，无需注册。

- **单词**：9,403 个英语词，覆盖四级、六级和托福；400 个日语词，分为 10 个日常分类。
- **点读**：英日共 12 个场景、120 句对话，另有 6 个演讲主题和 24 句原创英语例句。支持同色对照、语法讲解、常速、慢速和中文谐音。
- **发音**：4,942 条真人录音，其余词条和会话使用预生成语音。详见[语音来源和许可](https://wordflip.benny.ltd/audio/credits.html)。

**GitHub Pages 备用入口：** [翻牌游戏](https://aniu456.github.io/WordFlip/) · [英语点读](https://aniu456.github.io/WordFlip/#/phrases/en/restaurant) · [日语点读](https://aniu456.github.io/WordFlip/#/phrases/ja/restaurant) · [TED 主题练习](https://aniu456.github.io/WordFlip/#/phrases/en/ted-focus) · [语音试听](https://aniu456.github.io/WordFlip/audio/credits.html)

两个站点分别保存本机的练习偏好和最佳成绩。

## 玩法

- **经典翻牌**：记住牌的位置，找出外语和中文释义。**明牌模式**：所有牌正面朝上，点外语牌听发音，再选中文。同类牌可以换选，点选中的牌可取消。
- **不认识**：选一张牌后点「不认识」，听发音、看中文，按提示找出另一张牌。求助过的单词和明牌配错的单词，会在本局配对结束后再考一次。
- **听音拼句**：场景会话配对后，看中文、听常速或慢速语音，按录音顺序选出片段。两段的句子会多给一个干扰项，单段问候语改选中文。卡住时可看分段讲解，收起讲解后重新作答。
- 两种模式分别记录最佳配对成绩。使用配对提示的对局不刷新纪录。复习不计时，单独统计首次答对的题数。

## 本地运行

使用 Vue 3、Pinia、Vue Router 和 Vite 开发。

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

点开当前主题可搜索、筛选或切换场景。点读按每页 10 句显示。开启「同色对照」后，点原文或中文片段可联动高亮、听整句并展开语法。金色虚线表示中文里没有独立对应的词。`src/data/sceneNotes.js` 按意群标注翻译，允许译文调整语序或拆成多段。

## TED 主题练习

「TED 演讲」入口链接到 [TED 官网](https://www.ted.com/talks) 的完整演讲。演讲版权归 TED 所有，使用须遵守 [TED 使用条款](https://www.ted.com/about/our-organization/our-policies-terms/ted-talks-usage-policy)。本站不托管演讲视频、音轨或字幕。`src/data/talks.js` 中的学习例句为 WordFlip 独立编写，使用合成语音。每个主题有 4 句，支持 2、3、4 对练习。

## 发音与谐音

翻牌、点读和复习共用「中文谐音」开关。单词谐音依据英语音标或日语假名生成，会话使用词库自带的谐音。日语单词中的「—」表示延长一拍，「·」表示停顿一拍。谐音仅供记忆，重音、音长和近似音请以实际听到的发音为准。

| 内容 | 真人录音 | 预生成神经语音 |
| --- | ---: | ---: |
| 英语单词 | 4,567 | 4,836 |
| 日语单词 | 375 | 25 |
| 英日会话 | 0 | 120 |
| 演讲主题原创例句 | 0 | 24 |

真人录音来自 Shtooka / SWAC、Kanji alive 和 Lingua Libre。合成语音由 Kokoro-82M 预先生成，会话根据角色区分音色。见[语音来源和许可](public/audio/credits.html)及[逐条录音索引](public/audio/recordings.json)。若分发构建产物，请保留来源说明和索引。

`pnpm dev` 和 `pnpm build` 会将 `audio/` 下的 ZIP 自动展开到 `public/audio/clips/`。每条 MP3 以应用内的词条 ID 命名（英语单词加 `en-` 前缀）。网页按需播放单条音频，不需要语音服务密钥；加载失败或超时后尝试设备的英语或日语语音。点读和复习可选择常速或 0.65 倍速。

运行 `node --test` 检查配对、复习、会话分段、谐音、语音包覆盖、录音来源和播放回退行为。

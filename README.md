# WordFlip · 英语与日语翻牌游戏

**[开始翻牌](https://wordflip.benny.ltd/)** · [听音拼句](https://wordflip.benny.ltd/sentences/en/restaurant) · [英语点读](https://wordflip.benny.ltd/phrases/en/restaurant) · [日语点读](https://wordflip.benny.ltd/phrases/ja/restaurant) · [TED 主题练习](https://wordflip.benny.ltd/phrases/en/ted-focus) · [语音试听](https://wordflip.benny.ltd/audio/credits.html)

翻开卡片，把英语或日语和中文释义配成一对。也可以先听餐厅、问路、购物等场景对话，再用同一组句子玩翻牌。手机和电脑都能直接打开，无需注册。

- **单词**：9,403 个英语词，覆盖四级、六级和托福；400 个日语词，分为 10 个日常分类。
- **点读**：英语、日语各有 18 个场景、240 句会话，另有 6 个演讲主题和 120 句原创英语例句。共 600 句，支持同色对照、语法讲解、常速、慢速和中文谐音。
- **发音**：4,942 条真人录音，其余词条和会话使用预生成语音。详见[语音来源和许可](https://wordflip.benny.ltd/audio/credits.html)。

**GitHub Pages 备用入口：** [翻牌游戏](https://aniu456.github.io/WordFlip/) · [英语点读](https://aniu456.github.io/WordFlip/#/phrases/en/restaurant) · [日语点读](https://aniu456.github.io/WordFlip/#/phrases/ja/restaurant) · [TED 主题练习](https://aniu456.github.io/WordFlip/#/phrases/en/ted-focus) · [语音试听](https://aniu456.github.io/WordFlip/audio/credits.html)

两个站点分别保存本机的练习偏好和最佳成绩。

## 玩法

- **经典翻牌**：记住牌的位置，找出外语和中文释义。**明牌模式**：所有牌正面朝上，点外语牌听发音，再选中文。同类牌可以换选，点选中的牌可取消。
- **不认识**：选一张牌后点「不认识」，听发音、看中文，按提示找出另一张牌。求助过的单词和明牌配错的单词，会在本局配对结束后再考一次。
- **听音拼句**：从顶部「听音拼句」或主题旁的「直接拼句」开始，听录音按顺序选片段。两段的句子会多给一个干扰项。卡住时可看分段讲解，收起讲解后重新作答。配对后的复习也有拼句，单段问候语在复习中改选中文。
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

`public/data/phrases-ja.json` 和 `public/data/phrases-en.json` 各有 18 个场景，原有 6 个场景各 20 句，新增 12 个场景各 10 句。「全部场景」混合练习当前语言的日常对话。简单、普通、挑战分别练习 6、8、12 对，单个主题不足 12 句时使用全部句子。

「场景会话」和「TED 演讲」分别搜索、记住上次的选择。点读每页 10 句，可跳页。开启「同色对照」后，点原文或中文片段可联动高亮、听整句并展开语法。金色虚线表示中文里没有独立对应的词。原有会话的标注在 `src/data/sceneNotes.js`，新增会话的 `note` 与原文保存在一起，译文可调整语序或拆成多段。

## TED 主题练习

「TED 演讲」入口链接到 [TED 官网](https://www.ted.com/talks) 的完整演讲，使用须遵守 [TED 使用条款](https://www.ted.com/about/our-organization/our-policies-terms/ted-talks-usage-policy)。本站不托管演讲视频、音轨或字幕。`src/data/talks.js` 和 `src/data/talkExamples.json` 中的例句由 WordFlip 独立编写，每个主题 20 句，统一使用 Kokoro 的 `af_heart` 音色。

## 发音与谐音

翻牌、点读和复习共用「中文谐音」开关。单词谐音依据英语音标或日语假名生成，会话使用词库自带的谐音。日语单词中的「—」表示延长一拍，「·」表示停顿一拍。谐音仅供记忆，重音、音长和近似音请以实际听到的发音为准。

| 内容 | 真人录音 | 预生成神经语音 |
| --- | ---: | ---: |
| 英语单词 | 4,567 | 4,836 |
| 日语单词 | 375 | 25 |
| 英日会话 | 0 | 480 |
| 演讲主题原创例句 | 0 | 120 |

真人录音来自 Shtooka / SWAC、Kanji alive 和 Lingua Libre。合成语音由 Kokoro-82M 预先生成，会话根据角色区分音色。见[语音来源和许可](public/audio/credits.html)及[逐条录音索引](public/audio/recordings.json)。若分发构建产物，请保留来源说明和索引。

`pnpm dev` 和 `pnpm build` 会将 `audio/` 下的 ZIP 自动展开到 `public/audio/clips/`。每条 MP3 以应用内的词条 ID 命名（英语单词加 `en-` 前缀）。点读、拼句和答题反馈共用同一条句子音频，支持常速和 0.65 倍速。句子播放失败时提示重试；单词播放失败时可回退到设备朗读。

运行 `node --test` 检查配对、复习、会话分段、谐音、语音包覆盖、录音来源和播放回退行为。

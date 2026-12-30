# WordFlip

使用 Vue 3、Pinia、Vue Router 和 Vite 开发的英语、日语单词翻牌配对游戏。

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

## 数据

- `public/data/wordbooks.json`：来自 [ECDICT](https://github.com/skywind3000/ECDICT) 的四级、六级和托福英语词库，许可证见同目录下的 `ECDICT-LICENSE.txt`（MIT）。
- `public/data/japanese.json`：400 个日常日语单词及短语，分为 9 个分类，包含假名读音、罗马音和中文释义。

两种词库均在运行时通过 `fetch` 加载。最佳成绩和选择的模式保存在浏览器的 `localStorage` 中；步数越少成绩越好，步数相同时比较用时。

## 场景会话

public/data/phrases-ja.json 和 public/data/phrases-en.json 分别包含日语和英语各 6 个场景，每个场景有 10 句按对话顺序排列的常用语。导航栏的「场景会话」打开点读卡片，可收听发音并显示或隐藏谐音和罗马音。首页切换到「场景会话」即可玩句子与中文意思的配对游戏。单个场景的挑战模式使用全部 10 句，「全部场景」可挑战 12 对。

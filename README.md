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

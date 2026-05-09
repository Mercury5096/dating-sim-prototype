# HANDOFF.md

## 專案定位

本專案是前端視覺小說 / 戀愛互動小遊戲原型，遊戲名稱為《雨停之前》。目前聚焦單一攻略角色「寧錚」，玩家可選男主「陳杰」或女主「呂薇」進入不同路線。

遊戲目標是做成可重複遊玩的短篇三幕制互動戀愛劇情：第一幕「初遇」、第二幕「再次相遇」、第三幕「選擇靠近」。

## 技術限制

- 只使用 HTML、CSS、vanilla JavaScript。
- 不使用 npm。
- 不使用 API。
- 不使用資料庫。
- 不使用外部框架或外部套件。
- 不使用登入、付費服務或雲端服務。
- 直接開啟 `index.html` 即可執行。
- 修改時保持 beginner-friendly，避免大規模重寫。

## 檔案結構

```text
index.html
style.css
script.js
gameData.js
AGENTS.md
GAME_SPEC.md
README.md
HANDOFF.md
第一幕之一.docx
第二幕.docx
assets/
  characters/
    jie_Concern.png
    jie_normal.png
    jie_shy.png
    jie_smile.png
    ning_angry.png
    ning_normal.png
    ning_sad.png
    ning_shy.png
    ning_shy01.png
    ning_smile.png
    ning_smile01.png
    ning_surprise.png
    wei_normal.png
    wei_shy.png
    wei_smile.png
  backgrounds/
    acts1_BG.jpg
    acts1_jie.jpg
    acts1_wei.jpg
    acts2A_BG.jpg
    acts2_BG.jpg
    acts2_jie.jpg
    acts2_wei.jpg
    acts3_wei.jpg
    ning_difficulty.jpg
  sound/
    BG_music.mp3
    rain-sound.mp3
```

## 已完成功能

- 開始畫面。
- 玩家性別選擇。
- 性別選擇畫面顯示男主 / 女主普通立繪。
- 男主 / 女主不同路線。
- 三幕制流程。
- 每幕 10 回合，每回合 2 個選項。
- 每個選項會影響本幕關係進展。
- 第一幕、第二幕達標後進入下一幕。
- 第一幕、第二幕未達標會進入該幕失敗結束。
- 第三幕結束後進入正式三結局。
- localStorage 存檔與繼續遊戲。
- 清除進度。
- 打字機文字效果。
- 點擊文字框時，若文字仍在打字中，第一次點擊會立即顯示全文，第二次才繼續。
- 「點擊以繼續」提示。
- 開場 / 章節前導跳過按鈕。
- BGM 與雨聲。
- 靜音 / 取消靜音按鈕，同時控制 BGM 與雨聲。
- 開場 CG 淡入。
- 角色立繪顯示與表情切換。
- 玩家主角立繪與姓名顯示。
- 選項回應時顯示玩家立繪與玩家表情。
- 一般劇情段落預設顯示寧錚，玩家回應時才切到玩家立繪。
- 章節第一回合會跳過玩家回應立繪，避免從 CG 或章節切換時閃現。
- 章節通過 CG 顯示。
- 結局 CG 顯示，目前女主第三幕結局 CG 已接入。
- 每回合可指定背景圖。
- 同一回合支援多段 `paragraphs`，玩家可逐段點擊閱讀，避免長文超出畫面。
- 通過 / 失敗文案可依男女主分流。
- 響應式基本支援。

## 劇情與角色設定

遊戲標題：《雨停之前》

攻略角色：寧錚

寧錚設定：

- 35 歲。
- 受傷退役的前空軍上尉。
- 使用輪椅。
- 性格冷靜沉默。
- 外貌俊逸鋒利，黑短髮、黑眼睛、高挺鼻樑。
- 穿簡約深色西裝。
- 整體氛圍成熟神秘。

玩家角色：

- 男主：陳杰。
- 女主：呂薇。

目前男主第一幕、第二幕已有正式劇情。男主第三幕仍待使用者提供正式內容。女主線目前維持既定 placeholder 風格文本，不打算大改劇情，只做背景、CG、立繪節奏與文案清理。

## 資料結構重點

主要資料位於 `gameData.js`。

### 角色表情

寧錚表情目前接入：

```js
normal
smile
shy
sad
angry
surprise
```

男主陳杰表情目前接入：

```js
normal
smile
shy
concern
```

女主呂薇表情目前接入：

```js
normal
smile
shy
```

### 回合資料

舊格式仍可用：

```js
{
  expression: "normal",
  text: "單段劇情文字",
  options: [
    { text: "選項 A", affection: 2 },
    { text: "選項 B", affection: 0 }
  ]
}
```

新格式支援多段文字、背景、玩家表情：

```js
{
  expression: "sad",
  background: "assets/backgrounds/acts2_BG.jpg",
  paragraphs: [
    "劇情段落一",
    "劇情段落二"
  ],
  options: [
    { text: "選項 A", affection: 2, playerExpression: "smile" },
    { text: "選項 B", affection: 0, playerExpression: "normal" }
  ]
}
```

可選欄位：

- `skipPrologue: true`：第一回合不接上該幕 `prologue`。
- `background`：該回合專用背景圖。
- `paragraphs`：多段劇情，會逐段點擊繼續。
- `playerExpression`：玩家選項回應時顯示的主角表情。
- `skipPlayerResponse: true`：該選項選完後不顯示玩家回應立繪，直接進下一回合。

注意：目前程式也會自動讓每一幕第一回合選項跳過玩家回應立繪，避免章節開頭切背景時主角立繪閃現。

## 三幕流程

目前資料結構位於 `gameData.js` 的 `gameData.acts`。

### 第一幕：初遇

- `id: "act1"`
- `title: "第一幕：初遇"`
- `passScore: 16`
- 背景圖：`assets/backgrounds/acts1_BG.jpg`
- 男主劇情：已依 `第一幕之一.docx` 替換為正式劇情。
- 女主劇情：維持既定劇情，不打算修改。
- 通過 CG：
  - 男主：`assets/backgrounds/acts1_jie.jpg`
  - 女主：`assets/backgrounds/acts1_wei.jpg`
- 未通過結束：`雨夜止步`

### 第二幕：再次相遇

- `id: "act2"`
- `title: "第二幕：再次相遇"`
- `passScore: 16`
- 男主劇情：已依 `第二幕.docx` 替換為正式劇情。
- 女主劇情：保留既定 10 回合文本，已清除 `placeholder 1-10` 類開發標記。
- 預設背景圖：`assets/backgrounds/acts1_BG.jpg`
- 男主工地段背景：`assets/backgrounds/acts2A_BG.jpg`
- 男主公寓段背景：`assets/backgrounds/acts2_BG.jpg`
- 通過 CG：
  - 男主：`assets/backgrounds/acts2_jie.jpg`
  - 女主：`assets/backgrounds/acts2_wei.jpg`
- 未通過結束：`再次錯身`
- 通過 / 失敗文案已支援男女主分流。

### 第三幕：選擇靠近

- `id: "act3"`
- `title: "第三幕：選擇靠近"`
- 男主劇情：目前仍待使用者提供正式內容。
- 女主劇情：保留既定 10 回合文本，已清除 `placeholder 1-10` 類開發標記。
- 背景圖：`assets/backgrounds/acts1_BG.jpg`
- 第三幕不使用章節通過判定。
- 第三幕結束後進入正式三結局。

正式三結局：

- Good：`雨停之後`，16-20 分。
- Normal：`雨夜過客`，10-15 分。
- Bad：`未曾靠近`，0-9 分。

目前女主第三幕三個結局都會顯示 `assets/backgrounds/acts3_wei.jpg`。男主第三幕結局 CG 尚待補。

## 計分邏輯

目前 `affection` 是每一幕獨立計算，不是三幕累積。

- 每幕 10 回合。
- 每回合最高 2 分。
- 每幕最高 20 分。
- 畫面文案顯示為「本幕關係進展」。
- 第一幕與第二幕達到 `passScore: 16` 才能進入下一幕。
- 進入下一幕時，`affection` 會歸零。
- 第三幕結束後，使用第三幕本幕分數判斷 Good / Normal / Bad Ending。
- 若選項分數為負分，程式會把 `affection` 最低限制在 0，避免進度條和存檔出問題。

## localStorage 欄位

存檔 key：

```js
datingSimPrototypeSave
```

目前存檔欄位：

```js
{
  playerGender,
  currentAct,
  currentRound,
  affection,
  choiceHistory,
  currentScreen
}
```

欄位說明：

- `playerGender`：`"male"` 或 `"female"`。
- `currentAct`：目前第幾幕，0-based index。
- `currentRound`：目前幕內第幾回合，0-based index。
- `affection`：本幕關係進展分數，0-20。
- `choiceHistory`：已選過的選項紀錄，目前紀錄 act、round、optionIndex、optionText、optionScore。
- `currentScreen`：目前畫面狀態，例如 `start`、`gender`、`dialogue`、`ending`。

注意：專案已有存檔防呆，會檢查性別、幕數、回合數、分數範圍與 choiceHistory 是否合理。

## 已接入素材路徑

角色立繪：

- 寧錚 normal：`assets/characters/ning_normal.png`
- 寧錚 smile：`assets/characters/ning_smile.png`
- 寧錚 shy：`assets/characters/ning_shy.png`
- 寧錚 sad：`assets/characters/ning_sad.png`
- 寧錚 angry：`assets/characters/ning_angry.png`
- 寧錚 surprise：`assets/characters/ning_surprise.png`
- 男主陳杰 normal：`assets/characters/jie_normal.png`
- 男主陳杰 smile：`assets/characters/jie_smile.png`
- 男主陳杰 shy：`assets/characters/jie_shy.png`
- 男主陳杰 concern：`assets/characters/jie_Concern.png`
- 女主呂薇 normal：`assets/characters/wei_normal.png`
- 女主呂薇 smile：`assets/characters/wei_smile.png`
- 女主呂薇 shy：`assets/characters/wei_shy.png`

背景與 CG：

- 開場 CG：`assets/backgrounds/ning_difficulty.jpg`
- 第一幕普通背景：`assets/backgrounds/acts1_BG.jpg`
- 第一幕男主通過 CG：`assets/backgrounds/acts1_jie.jpg`
- 第一幕女主通過 CG：`assets/backgrounds/acts1_wei.jpg`
- 第二幕男主工地背景：`assets/backgrounds/acts2A_BG.jpg`
- 第二幕男主公寓背景：`assets/backgrounds/acts2_BG.jpg`
- 第二幕男主通過 CG：`assets/backgrounds/acts2_jie.jpg`
- 第二幕女主通過 CG：`assets/backgrounds/acts2_wei.jpg`
- 第三幕女主結局 CG：`assets/backgrounds/acts3_wei.jpg`

音效：

- BGM：`assets/sound/BG_music.mp3`
- 雨聲：`assets/sound/rain-sound.mp3`

## 今日重要修改紀錄

- 依 `第一幕之一.docx` 替換第一幕男主正式劇情。
- 依 `第二幕.docx` 替換第二幕男主正式劇情。
- 新增 `paragraphs` 多段文字支援。
- 新增點擊打字文字立即顯示全文功能。
- 新增靜音 / 取消靜音按鈕。
- 新增性別選擇畫面的男女主立繪卡片。
- 新增玩家選項回應時的主角立繪與表情切換。
- 調整劇情顯示節奏：一般段落顯示寧錚，選項回應才顯示玩家。
- 修正第一幕、第二幕、第三幕章節開頭玩家立繪閃現問題。
- 新增每回合背景切換支援。
- 新增通過 / 失敗文案依男女主分流支援。
- 新增女主第二幕通過 CG、女主第三幕結局 CG。
- 新增男主第二幕背景與通過 CG。
- 清除女主第二幕、第三幕可見文本裡的 `placeholder 1-10` 開發標記。
- 第二幕男主最後可有負分選項；程式已限制 `affection` 不低於 0。

## 目前待辦事項

- 替換男主第三幕正式劇情。
- 補男主第三幕結局 CG。
- 視需求補男主第三幕普通背景或中途 CG。
- 視需求補更多寧錚表情或玩家角色表情。
- 測試男主三幕完整流程與所有結局。
- 測試女主三幕完整流程與所有結局。
- 可考慮增加章節標題轉場。
- 可考慮增加回想 / 選項紀錄列表。
- 可考慮調整第一幕背景透明度，目前一般背景為 50%。

## 下一步建議

下一步建議先補 `gameData.js` 中男主第三幕正式劇情。若新劇情仍是每幕 10 回合、每回合 2 選項，通常只需要改 `gameData.js`。

如果男主第三幕需要更多 CG 段落，建議再評估是否把資料結構擴充為節點式劇情，例如：

```js
{ type: "cg", image: "...", text: "...", skippable: true }
{ type: "dialogue", speaker: "寧錚", expression: "smile", text: "..." }
{ type: "choice", options: [...] }
```

目前流程還是以「10 回合選項」為核心，建議不要在第三幕正式文本確定前大改整體架構。

## 給下一個 Codex 對話的開場提示

可以直接貼以下內容給新的 Codex 對話：

```text
請先閱讀 AGENTS.md、GAME_SPEC.md、HANDOFF.md，並遵守專案限制。
這是一個 HTML/CSS/vanilla JS 視覺小說戀愛互動遊戲《雨停之前》。
目前已完成三幕制流程、localStorage 存檔、打字效果、點擊立即顯示全文、BGM/雨聲與靜音、開場 CG、章節通過 CG、結局 CG 顯示、立繪顯示與表情切換、第一幕男主正式劇情、第二幕男主正式劇情。
女主劇情目前維持既定版本，不打算大改；女主第二幕與第三幕已清除 placeholder 編號，並已接入第二幕通過 CG 與第三幕結局 CG。
男主第三幕仍待替換正式文本與 CG。
請不要使用 npm、API、資料庫或外部套件。
除非必要，不要重寫整個專案。
```

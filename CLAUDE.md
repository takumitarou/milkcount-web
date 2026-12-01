# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 概要

「ミルクカウント（Web）」— ハウス（H1〜H9 など）ごとに哺乳量のボトル本数（2ℓ / 1.5ℓ / 1ℓ）と「デ」「初」「E」「2回目」の回数を数え、総乳量と調乳量（粉・添加剤）を計算するスマホ向け PWA。UI・コメントはすべて日本語。

ビルドツール・パッケージマネージャ・テスト・リンタは存在しない。素の HTML / CSS / JavaScript（`index.html`, `styles.css`, `app.js`）のみで構成される。

## 動作確認

Service Worker を使うため `file://` ではなくローカル HTTP サーバーで開く（例）:

```
python -m http.server 8000
```

→ `http://localhost:8000/` を開く。データはすべて `localStorage` に保存されるため、初期状態から確認したい場合はブラウザの DevTools で `mc_*` キーを削除する。

## アーキテクチャ上の要点

- **単一ページ・単一スクリプト**: `app.js` がトップレベルで DOM を取得し、`showView(name)` で `home` / `count` / `wb`（書き写し）/ `settings` の各 `<section>` を `.hidden` クラスで切り替える。`count` ビューはタブを持たず、ホームのハウス行クリックで遷移する。
- **描画モデル**: 状態変更後は必ず `saveHouses()` → `renderAll()` を呼ぶ。`renderAll()` は毎回 `localStorage` から `houses` を読み直し、全ビューの render 関数を呼ぶ（各 render 関数は自分のビューが非表示なら即 return）。
- **永続化キー**（`app.js` 冒頭）: `mc_houses_v1`, `mc_nextid_v1`, `mc_calc_v1`, `mc_wb_order_v1`（書き写し画面専用の並び順）, `mc_btnset_v1`（ボタン表示ON/OFF）。ハウスにフィールドを追加する場合は `newHouseObj()` と `loadHouses()` の欠損補完の両方を更新する。リセット処理（`h.l2=0; ...`）が3箇所（個別リセット・カウント画面・全リセット）に重複しているので、フィールド追加時はすべて直す。
- **ボタン → カウントの変換**: ハウスが保持するのは `l2` / `l15` / `l1` の本数のみ。2.5ℓ〜8ℓ のボタンは `applyButton()` 内で 2ℓ・1.5ℓ・1ℓ ボトルの組み合わせに分解して加算する。乳量は `milkLiters()`（`l2*2 + l15*1.5 + l1`）で算出。減算モードでは同じ分解を負方向に適用し、0 未満にはならない。
- **ボタン追加時の対応箇所**: `BUTTONS`（key/label/mandatory）、`applyButton()` の switch、`SOUND_MAP`（label をキーに `sounds/*.mp3` を引く。無ければ Web Speech API の TTS にフォールバック）。`mandatory: true` のボタンは常に ON で設定画面に表示されない。
- **ダイアログ**: `window.confirm()` / `prompt()` は使わない（Claude のプレビュー等では表示されず即キャンセル扱いになる）。代わりにページ内ダイアログの `await appConfirm(msg)`（true/false）と `await appPrompt(msg, 初期値)`（文字列/null）を使う。呼び出し側のハンドラは `async` にする。
- **調乳計算**: `calcRows()` が総乳量を最大 270ℓ ごとに分割し、移行乳は1回目にのみ充当。粉・添加剤は「ミルク量 × g/ℓ」を四捨五入。
- **書き写し画面**: 2ℓ〜2回目の行は `WB_ROWS` で定義され、並び順は `mc_wb_row_order_v1` に保存される（見出しも `renderWBRowLabels()` で動的描画）。H名・総本数・乳量の見出しは `index.html` に静的に書かれており、`renderWhiteboard()` の `addCell()` の順と一致させる必要がある。並び替え・リセットボタンは「並び替えモード」チェック時のみ表示（`#viewWhiteboard.sortMode` クラスで CSS 制御、状態は保存しない）。

## Service Worker のキャッシュ

`sw.js` はキャッシュ優先（cache-first）。`index.html` / `styles.css` / `app.js` / `manifest.webmanifest` を変更したら、**`sw.js` の `CACHE` 名（例: `milkcount-cache-v3`）のバージョンを上げる**こと。上げないとインストール済み端末に更新が反映されない。`sounds/` は事前キャッシュ対象外。

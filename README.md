![Yukari Data Tools](Developer/Images/yukari-data-tools-banner.png)

*Banner artwork · Copyright (c) 2026 Tohru Murakami · [MIT License](LICENSE)*

# Yukari Data Tools

日本語 · [English](Manuals/README_EN.md) · [Bahasa Indonesia](Manuals/README_ID.md)

Yukari Data Toolsは、学生の班分けに使うアンケートの準備と、回答データの変換を支援するブラウザアプリです。名簿から学生コードを割り付け、回答を[Yukari 3](https://github.com/tohru-murakami/Yukari_Code_3)で読み込める形式に変換します。班の組み合わせはYukari 3で計算し、その結果をこのアプリで学籍番号・氏名付きの班名簿に戻せます。

## 使い方

`Yukari_Data_Tools.html` をブラウザで開きます。インストールは不要です。

1. **学生名簿** — 元名簿CSVから学生コード付きの確定名簿を作ります。
2. **フォーム準備** — 確定名簿を使ってアンケートをプレビューし、手作業用の原稿またはGoogleフォーム用のApps Scriptを書き出します。
3. **回答の変換** — 回答CSVを確定名簿と照合し、Yukari 3用CSVを保存します。クラス全体での班分けと、既存グループ内でのチーム編成に対応します。
4. **結果の復元** — Yukari 3の結果CSVを確定名簿と照合し、班名簿をプレビューして保存します。

名簿の読み込み、回答の変換、結果の復元はブラウザ内で行います。アンケートの作成・配布・回答収集にGoogleフォームを使う場合は、学内アカウントなどのアクセス設定をGoogleフォーム側で行います。

## マニュアルとサンプル

- [操作ガイド](Manuals/Quick_Start_JA.md) — 架空の元名簿から始めて、途中のファイルを保存しながら操作します。
- [Googleフォーム作成ガイド](Manuals/Google_Forms_Guide_JA.md) — Apps Scriptと手作業の両方の手順を説明します。
- [サンプルデータ](Sample%20Data/) — 単一クラスとグループ別の例を収録しています。
- [開発・ビルド手順](Developer/README.md)

## ライセンス

Yukari Data Toolsは [MIT License](LICENSE) で配布します。

Copyright (c) 2026 Tohru Murakami

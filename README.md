![Yukari Data Tools](Developer/Images/yukari-data-tools-banner.png)

*バナーの企画・修正指示・最終選定は Tohru Murakami が担当しました。[画像の制作記録](Developer/Images/README.md)*

# Yukari Data Tools

[日本語](README.md) · [English](Manuals/README_EN.md) · [Bahasa Indonesia](Manuals/README_ID.md)

**バージョン：3.1.0+261230.0** — [更新履歴](CHANGELOG.md)。割付IDによる名簿取り違え防止は、Yukari 3 と Yukari Data Tools の対応版を組み合わせて使用してください。

Yukari Data Toolsは、学生の班分けに使うアンケートの準備と、回答データの変換を支援するブラウザアプリです。名簿から学生コードを割り付け、回答を[Yukari 3](https://github.com/tohru-murakami/Yukari_Code_3)で読み込める形式に変換します。班の組み合わせはYukari 3で計算し、その結果をこのアプリで学籍番号・氏名付きの班名簿に戻せます。

## まず架空の名簿で試す

1. GitHubでは **Code → Download ZIP** で一式を取得し、展開します。
2. 展開したフォルダーの **Yukari_Data_Tools.html** をブラウザで開きます。インストールは不要です。
3. **学生名簿 → 架空名簿で試す** を押し、127人の名簿が表示されることを確認します。
4. [操作ガイド](Manuals/Quick_Start_JA.md)に従って、フォームの準備、回答の変換、結果の復元を練習できます。サンプルには架空の名簿・回答・班編成結果が含まれています。

## 自分の授業で使う

操作画面とフォームの言語は別々に選べます。

1. **学生名簿** — 元名簿CSVから学生コード付きの確定名簿を作ります。
2. **フォーム準備** — 確定名簿からアンケートをプレビューし、手作業用の原稿またはGoogleフォーム用のApps Scriptを書き出します。
3. **回答の変換** — 回答CSVを確定名簿と照合し、Yukari 3用CSVを保存します。クラス全体での班分けと、既存グループ内での班編成に対応します。
4. **結果の復元** — Yukari 3で最適化した結果CSVを確定名簿と照合し、班名簿をプレビューして保存します。

**操作ガイド**　[日本語](Manuals/Quick_Start_JA.md) · [English](Manuals/Quick_Start_EN.md) · [Bahasa Indonesia](Manuals/Quick_Start_ID.md)

[Googleフォーム作成ガイド](Manuals/Google_Forms_Guide_JA.md)　Apps Scriptと手作業の両方の手順

- [サンプルデータ](<Sample Data/>)　単一クラス127人と、既存グループ別に班編成する100人の例
- [開発者向け資料とソースコード（英語）](Developer/)

## 動作環境とデータの管理

パソコンのブラウザでローカルのHTMLファイルを開いて使います。名簿の読み込み、フォーム準備、回答の変換、結果の復元は端末内で処理します。Googleフォームを作成・配布して回答を収集する場合には、インターネット接続が必要です。本番利用前に使用するブラウザとフォームの動作を確認してください。

元名簿、学生コードとの対応表、回答CSVには個人に関わる情報が含まれます。アクセスを必要な担当者に限り、班編成の担当者には氏名・学籍番号・メールアドレスを含まない計算用CSVを渡してください。Googleフォームを使う場合は、学内アカウントなどへのアクセス限定と回答の非開示設定をフォーム側で確認します。学生には採用した班名簿のみを配布してください。

## 背景・引用・ライセンス

Yukari methodは、解剖実習の班編成を対象に研究された方法です。Yukari Data Toolsは、Yukari 3を利用したアンケート処理と班名簿作成を支援するためのアプリです。方法を引用する際は次の原著を、使用したソフトウェアを記録する際はYukari Data ToolsとYukari 3の版またはコミット、使用した設定を明記してください。

ソフトウェアのアーカイブ（バージョン 3.1.0+261230.0）：[DOI: 10.5281/zenodo.25783334](https://doi.org/10.5281/zenodo.25783334)。

Murakami T, Araki T, Tajika Y, Ueno H, Ichinose S, Iwasaki H, Yorifuji H. [Optimizing anatomy dissection teams using the Yukari method: A peer compatibility-based approach](https://doi.org/10.1002/ase.70124). *Anatomical Sciences Education*. 2025;18(11):1262–1277.

Yukari Data ToolsはMITライセンスで配布します。[ライセンス全文](LICENSE)をご覧ください。

Copyright (c) 2026 Tohru Murakami

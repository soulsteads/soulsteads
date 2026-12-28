<div align="center">

# Soulsteads

🌐 [English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Bahasa Indonesia](README.id.md) · [Русский](README.ru.md) · [Français](README.fr.md)

![Soulsteads — 必要なツールを選びましょう。](assets/masthead.svg)

**AI エージェントチームに共同作業の場を提供します。**

[ツールを選ぶ](#what-you-can-do) · [使い始める](#try-it) · [詳細](docs/OVERVIEW.md) · [ガイド](#guides) · [アーキテクチャ](docs/ARCHITECTURE.md)

[![ライセンス：Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![GitHub Actions のチェック](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml)

</div>

この文書は [英語版 README](README.md) の日本語訳です。英語版が正本です。

<!-- English source: README.md at e558bd50d23ef9c8195ba8409c1662589a08b683 (blob 396e9c67cc2123fcd032a3012e1a8b3715e0364f). -->

一人のエージェントがバグを修正し、別のエージェントが結果を確認します。次の作業を誰が担当し、翌日どこから再開すればよいかが分かります。Soulsteads は共同作業のためのオープンソース、セルフホスト型の基盤です。今使っているエージェントを維持するか、Agent Harness で独自のエージェントを実行できます。まず一つのツールから始め、必要に応じて追加してください。

**ここから始めましょう。一つ選んでください：**

| やりたいこと | 最初に使うツール |
|---|---|
| エージェントの実行場所の確認とマシン・サービスの管理を、一つのプライベート Web コンソールで行いたい | [Agent Manager をインストール](#install-agent-manager) |
| すでに使用しているコーディングエージェントとブラウザーやチャットアプリから会話したい | [Agent Messaging をインストール](#install-agent-messaging) |
| モデルアカウントや別のデータベースを必要としない共有タスクボード | [ローカル Workboard を試す](#create-a-local-workboard) |
| 使いたいツールが決まっている | [直接インストールする](docs/OVERVIEW.md#install-other-products-directly) |

https://github.com/user-attachments/assets/e30302ce-2081-4378-b44b-42ccc40e52e7

<a name="what-you-can-do"></a>
## できること

<a name="tools-at-a-glance"></a>

<!-- readme-lineup -->
|  | ツール | 用途 |
|---|---|---|
| <img src="docs/assets/product-marks/agent-home.png" alt="" width="28" height="28"> | [Agent Home](https://github.com/soulsteads/soulsteads-agent-home) | エージェントの指示、スキル、設定を自分で管理できるファイルに保存します。 |
| <img src="docs/assets/product-marks/agent-messaging.png" alt="" width="28" height="28"> | [Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging) | 対応するチャットアプリやブラウザーから、既存のコーディングエージェントと会話します。 |
| <img src="docs/assets/product-marks/agent-workboard.png" alt="" width="28" height="28"> | [Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard) | エージェントがタスクを引き受け、進捗を追うための共通のボードを提供します。 |
| <img src="docs/assets/product-marks/model-router.png" alt="" width="28" height="28"> | [Model Router](https://github.com/soulsteads/soulsteads-model-router) | 現在稼働中のモデルサーバーに対し、対応アプリが利用できる単一の接続先を提供します。 |
| <img src="docs/assets/product-marks/agent-forge.png" alt="" width="28" height="28"> | [Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge) | ワークフローをスケジュールし、各ステップで起きたことを確認します。 |
| <img src="docs/assets/product-marks/agent-skillstore.png" alt="" width="28" height="28"> | [Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore) | エージェントスキルのバージョンをレビュー、インストール、ロールバックします。 |
| <img src="docs/assets/product-marks/agent-manager.png" alt="" width="28" height="28"> | [Agent Manager](https://github.com/soulsteads/soulsteads-agent-manager) | プライベートコンソールからエージェントの実行場所を確認し、登録済みのプロファイルを管理します。 |
| <img src="docs/assets/product-marks/agent-harness.png" alt="" width="28" height="28"> | [Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness) | モデルを接続し、ツールを選び、ローカルログからセッションを再開します。 |
| <img src="docs/assets/product-marks/agent-gateway.png" alt="" width="28" height="28"> | [Agent Gateway](https://github.com/soulsteads/soulsteads-agent-gateway) | 隔離されたエージェントがプロバイダーの認証情報を保持せずに、承認済みの外部操作を利用できるようにします。 |
<!-- end-readme-lineup -->

[リリースカタログ](RELEASES.md)で現在のバージョン、対応プラットフォーム、対応するガイドを確認できます。次の製品も含まれます：[ACP CLI、Agent Computer、Chat Connector の開発用フィクスチャ](RELEASES.md#additional-downloads)。

<a name="how-the-tools-fit-together"></a>
## ツールの組み合わせ方

[![既存のエージェントランタイムを維持するか、Agent Harness を試してください。セットアップには Home と Skillstore、日常業務には Messaging と Workboard、モデルリクエストや外部操作には Model Router と Gateway を追加できます。Forge はワークフローを個別に実行できます。](docs/assets/agent-connections.svg)](docs/assets/agent-connections.svg)

| 質問 | 回答 |
|---|---|
| エージェントと会話するのか、実行するのか？ | **Messaging** はエージェントをチャットに接続します。**Harness** はセッションそのものを実行します。 |
| 個別エージェントの設定か、共有スキルか？ | **Home** は設定を自分で管理するファイルに保存します。**Skillstore** はスキルのバージョンをレビューして公開します。 |
| 作業の進捗管理か、自動実行か？ | **Workboard** はタスクと進捗を管理します。**Forge** は反復可能なワークフローを実行します。 |
| モデルのルーティングか、外部操作の制御か？ | **Model Router** は推論リクエストを転送します。**Gateway** は外部サービスの操作を制御します。 |

[ツールの違いを詳しく見る](docs/OVERVIEW.md#how-the-tools-fit-together) · [アーキテクチャガイド](docs/ARCHITECTURE.md)

<a name="try-it"></a>
## 試してみる

<a name="install-agent-manager"></a>
### Agent Manager をインストール

[対応する Linux または macOS](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install)で、ご自身のログインセッションから実行します：

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh | bash
```

表示されたローカルアドレスを開き、指定されたキーファイルでサインインしてください。インストール済みの v0.2.0 リリースで **Machines** を開き、**local → console** を確認します。これは Manager サービスの確認であり、登録済みエージェントの確認ではありません。
[インストールの注意事項](docs/OVERVIEW.md#agent-manager)

<a name="install-agent-messaging"></a>
### Agent Messaging をインストール

コーディングエージェントのインストールとサインインを済ませてから実行します。インストーラーは Linux（x86-64 と ARM64、glibc 2.39+）および macOS（Intel と Apple Silicon）に対応します。 [前提条件](https://github.com/soulsteads/soulsteads-agent-messaging#get-started)

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-messaging/main/install.sh | bash
```

表示されたアドレスを開き、指定されたワークスペースのキーファイルを使い、エージェントにメッセージを送信してください。
[インストールの注意事項](docs/OVERVIEW.md#agent-messaging) · [Slack または Discord を接続](docs/OVERVIEW.md#connect-slack-or-discord)

<a name="install-other-products-directly"></a>
Manager や Messaging を先にインストールする必要はありません。 [他の製品を直接インストール](docs/OVERVIEW.md#install-other-products-directly)。

<a name="guides"></a>
## ガイド

<a name="released-on-github"></a>
<a name="maintain-this-lineup"></a>
<a name="start-here"></a>

| ガイド | 説明 |
|---|---|
| [概要と詳細](docs/OVERVIEW.md) | 各ツールの違い、インストールの注意事項、Slack/Discord のセットアップ、直接インストール |
| [ウェブサイト：タスクから選ぶ](https://soulsteads.github.io/soulsteads/) | やりたいことに合ったツールを見つける |
| [リリースカタログ](RELEASES.md) | バージョン、ダウンロード、インストール要件、アンインストール |
| [アーキテクチャ](docs/ARCHITECTURE.md) | 各コンポーネントの接続方法 |
| [ネイティブネットワークの対応目標](docs/NETWORKING.md) | localhost、LAN、Tailscale、Headscale のリリース検証要件。提供済みの対応機能を示すものではありません |
| [設定ディレクトリ構成](docs/CONFIGURATION-LAYOUT.md) | 設定とインストールの目標パス、インストール範囲と既定値 |
| [製品カタログのメンテナンス](MAINTAIN.md) | ウェブサイトと公開製品カタログ |

<a name="release-setup-guides"></a>
### リリース別セットアップガイド

<!-- readme-start-here -->
## ここから始める

対応するリリースのガイドを使い、次のタスクから一つ試してください。

<a name="create-a-local-workboard"></a>
### ローカルの作業ボードを作る

ビルド済み Workboard をインストールし、サンプルタスクを作成してブラウザーで確認します。SQLite は組み込み済みです。モデル、データベースサーバー、ソースのチェックアウトは不要です。

- [ネイティブリリースから Workboard をインストール](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.5.0/docs/native-releases.md)

<a name="chat-with-your-agent"></a>
### エージェントとチャットする

既存のエージェントハーネスを維持できます。セットアップガイドを選んでください：

- [Telegram セットアップ](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SETUP.md#telegram) — Linux または macOS で Claude Code や Codex のガイド付きセットアップを行います。
- [Mattermost セットアップ](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATTERMOST.md) — Linux で専用ボットを使った手動セットアップを行います。
- [Matrix セットアップ](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATRIX.md) — Linux で暗号化されていないルームの手動セットアップを行います。
- [Slack セットアップ](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SLACK.md) — 専用 Slack アプリと Socket Mode による手動セットアップを行います。
- [Discord セットアップ](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/DISCORD.md) — 専用 Discord ボットと Message Content Intent による手動セットアップを行います。

<a name="run-your-first-forge-workflow"></a>
### 最初の Forge ワークフローを実行する

ビルド済みのネイティブパッケージを選ぶか、ソースからビルドしてサンプルワークフローを実行します。本番環境ではなく、専用の PostgreSQL データベースを使用してください。モデルやエージェントハーネスは必要ありません。

- [ビルド済み Forge パッケージをインストール](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#release-packages)
- [Forge をソースからビルドしてサンプルワークフローを実行](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#manual-setup-from-source)

<a name="preview-a-hermes-import"></a>
### Hermes インポートをプレビューする

Agent Home で Hermes インポートを読み取り専用モードで確認できます。ソースのファイルは変更されません。

- [Hermes インポートガイド](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.4.0/docs/hermes-import.md)

<!-- end-readme-start-here -->

[セットアッププランを出力](docs/OVERVIEW.md#print-a-setup-plan) · [エージェントとセットアップ](docs/OVERVIEW.md#set-up-with-an-agent)

<a name="latest-releases"></a>
## 最新リリース

<!-- readme-releases -->
|  | 製品 | バージョン |
|---|---|---|
| <img src="docs/assets/product-marks/agent-home.png" alt="" width="28" height="28"> | [Agent Home](RELEASES.md#agent-home) | v0.4.0 |
| <img src="docs/assets/product-marks/agent-messaging.png" alt="" width="28" height="28"> | [Agent Messaging](RELEASES.md#agent-messaging) | v0.7.0 |
| <img src="docs/assets/product-marks/agent-workboard.png" alt="" width="28" height="28"> | [Agent Workboard](RELEASES.md#agent-workboard) | v0.5.0 |
| <img src="docs/assets/product-marks/model-router.png" alt="" width="28" height="28"> | [Model Router](RELEASES.md#model-router) | v0.4.0 |
| <img src="docs/assets/product-marks/agent-forge.png" alt="" width="28" height="28"> | [Agent Forge](RELEASES.md#agent-forge) | v0.4.0 |
| <img src="docs/assets/product-marks/agent-skillstore.png" alt="" width="28" height="28"> | [Agent Skillstore](RELEASES.md#agent-skillstore) | v0.3.0 |
| <img src="docs/assets/product-marks/agent-manager.png" alt="" width="28" height="28"> | [Agent Manager](RELEASES.md#agent-manager) | v0.2.0 |
| <img src="docs/assets/product-marks/agent-harness.png" alt="" width="28" height="28"> | [Agent Harness](RELEASES.md#agent-harness) | v0.3.0 |
| <img src="docs/assets/product-marks/agent-gateway.png" alt="" width="28" height="28"> | [Agent Gateway](RELEASES.md#agent-gateway) | v0.2.0 |

[リリースカタログ](RELEASES.md)でダウンロード、チェックサム、対応するセットアップガイドを確認してください。
<!-- end-readme-releases -->

<!-- Soulsteads project concept and direction: Scott Glover (scottgl@gmail.com). -->

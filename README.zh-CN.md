<div align="center">

# Soulsteads

🌐 [English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Bahasa Indonesia](README.id.md) · [Русский](README.ru.md) · [Français](README.fr.md)

![Soulsteads — 选择你需要的工具。](assets/masthead.svg)

**给你的 AI 智能体团队一个协作空间。**

[选择工具](#what-you-can-do) · [开始使用](#try-it) · [详细信息](docs/OVERVIEW.md) · [指南](#guides) · [架构](docs/ARCHITECTURE.md)

[![许可证：Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![GitHub Actions 检查](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml)

</div>

本文是 [英文 README](README.md) 的简体中文译本。以英文版本为准。

<!-- English source: README.md at e558bd50d23ef9c8195ba8409c1662589a08b683 (blob 396e9c67cc2123fcd032a3012e1a8b3715e0364f). -->

一个智能体修复缺陷，另一个检查结果。你可以看到谁负责下一步，以及明天应从哪里继续。Soulsteads 是用于协作的开源、自托管基础设施。继续使用现有智能体，或通过 Agent Harness 运行自己的智能体。从一个工具开始，按需添加其他工具。

**从这里开始，选择一项：**

| 如果你想…… | 从这里开始 |
|---|---|
| 通过一个私有 Web 控制台查看智能体在哪里运行，并管理机器和服务 | [安装 Agent Manager](#install-agent-manager) |
| 通过浏览器或聊天应用与已在使用的编程智能体交流 | [安装 Agent Messaging](#install-agent-messaging) |
| 一个无需模型账户或独立数据库的共享任务看板 | [试用本地 Workboard](#create-a-local-workboard) |
| 使用你已经选定的某个工具 | [直接安装](docs/OVERVIEW.md#install-other-products-directly) |

https://github.com/user-attachments/assets/e30302ce-2081-4378-b44b-42ccc40e52e7

<a name="what-you-can-do"></a>
## 你可以做什么

<a name="tools-at-a-glance"></a>

<!-- readme-lineup -->
|  | 工具 | 用途 |
|---|---|---|
| <img src="docs/assets/product-marks/agent-home.png" alt="" width="28" height="28"> | [Agent Home](https://github.com/soulsteads/soulsteads-agent-home) | 将智能体的指令、技能和设置保存在你自己控制的文件中。 |
| <img src="docs/assets/product-marks/agent-messaging.png" alt="" width="28" height="28"> | [Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging) | 通过支持的聊天应用或浏览器与现有的编程智能体交流。 |
| <img src="docs/assets/product-marks/agent-workboard.png" alt="" width="28" height="28"> | [Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard) | 为智能体提供统一的任务看板，让它们领取任务并跟踪进度。 |
| <img src="docs/assets/product-marks/model-router.png" alt="" width="28" height="28"> | [Model Router](https://github.com/soulsteads/soulsteads-model-router) | 为兼容应用提供统一地址，接入你已经在运行的模型服务器。 |
| <img src="docs/assets/product-marks/agent-forge.png" alt="" width="28" height="28"> | [Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge) | 定时执行工作流，并查看每一步发生了什么。 |
| <img src="docs/assets/product-marks/agent-skillstore.png" alt="" width="28" height="28"> | [Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore) | 审查、安装和回滚智能体技能版本。 |
| <img src="docs/assets/product-marks/agent-manager.png" alt="" width="28" height="28"> | [Agent Manager](https://github.com/soulsteads/soulsteads-agent-manager) | 通过私有控制台查看智能体的运行位置，并管理已注册的配置档案。 |
| <img src="docs/assets/product-marks/agent-harness.png" alt="" width="28" height="28"> | [Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness) | 连接模型、选择工具，并利用本地日志恢复会话。 |
| <img src="docs/assets/product-marks/agent-gateway.png" alt="" width="28" height="28"> | [Agent Gateway](https://github.com/soulsteads/soulsteads-agent-gateway) | 让隔离的智能体无需持有服务提供商凭据，即可使用经过批准的外部操作。 |
<!-- end-readme-lineup -->

请参阅[发布版本目录](RELEASES.md)，了解当前版本、平台和相应指南。其中还包括[ACP CLI、Agent Computer 以及 Chat Connector 的开发测试组件](RELEASES.md#additional-downloads)。

<a name="how-the-tools-fit-together"></a>
## 工具如何协同工作

[![继续使用现有的智能体运行时，或尝试 Agent Harness。使用 Home 和 Skillstore 管理设置，使用 Messaging 和 Workboard 开展日常工作，或使用 Model Router 和 Gateway 处理模型请求及外部操作。Forge 可以独立运行工作流。](docs/assets/agent-connections.svg)](docs/assets/agent-connections.svg)

| 问题 | 答案 |
|---|---|
| 与智能体交流，还是运行智能体？ | **Messaging** 让智能体进入聊天环境。**Harness** 自行运行会话。 |
| 配置单个智能体，还是共享技能？ | **Home** 把配置保存在你控制的文件中。**Skillstore** 审查并发布技能版本。 |
| 跟踪任务，还是自动执行任务？ | **Workboard** 保存任务及进度。**Forge** 执行可重复的工作流。 |
| 路由模型请求，还是控制外部操作？ | **Model Router** 转发推理请求。**Gateway** 控制外部服务操作。 |

[详细了解各工具的区别](docs/OVERVIEW.md#how-the-tools-fit-together) · [架构指南](docs/ARCHITECTURE.md)

<a name="try-it"></a>
## 试用

<a name="install-agent-manager"></a>
### 安装 Agent Manager

在[支持的 Linux 或 macOS](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install)上，从你自己的登录会话中执行：

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh | bash
```

打开命令输出的本地地址，使用其指定的密钥文件登录。在已安装的 v0.2.0 版本中打开 **Machines**，确认 **local → console**。这验证的是 Manager 服务，而不是已注册的智能体。
[安装说明](docs/OVERVIEW.md#agent-manager)

<a name="install-agent-messaging"></a>
### 安装 Agent Messaging

安装编程智能体并完成登录后执行。安装脚本支持 Linux（x86-64 和 ARM64，glibc 2.39+）以及 macOS（Intel 和 Apple Silicon）。 [前提条件](https://github.com/soulsteads/soulsteads-agent-messaging#get-started)

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-messaging/main/install.sh | bash
```

打开命令输出的地址，使用其指定的工作区密钥文件登录，再向智能体发送一条消息。
[安装说明](docs/OVERVIEW.md#agent-messaging) · [连接 Slack 或 Discord](docs/OVERVIEW.md#connect-slack-or-discord)

<a name="install-other-products-directly"></a>
不必先安装 Manager 或 Messaging：[直接安装任何其他产品](docs/OVERVIEW.md#install-other-products-directly)。

<a name="guides"></a>
## 指南

<a name="released-on-github"></a>
<a name="maintain-this-lineup"></a>
<a name="start-here"></a>

| 指南 | 涵盖内容 |
|---|---|
| [概述和详情](docs/OVERVIEW.md) | 工具区别、安装说明、Slack/Discord 配置和直接安装 |
| [网站：按任务选择工具](https://soulsteads.github.io/soulsteads/) | 寻找适合你要完成的任务的工具 |
| [发布版本目录](RELEASES.md) | 版本、下载、安装要求和卸载 |
| [架构](docs/ARCHITECTURE.md) | 各组件如何连接 |
| [原生网络支持目标](docs/NETWORKING.md) | localhost、LAN、Tailscale 和 Headscale 的发布验收要求，并非已发布支持的声明 |
| [配置目录布局](docs/CONFIGURATION-LAYOUT.md) | 目标配置与安装路径；安装范围和默认值 |
| [维护此产品目录](MAINTAIN.md) | 网站和公共产品目录 |

<a name="release-setup-guides"></a>
### 发布版本配置指南

<!-- readme-start-here -->
## 从这里开始

选择以下任一任务，并使用对应发布版本的指南。

<a name="create-a-local-workboard"></a>
### 创建本地工作看板

安装预构建的 Workboard，创建一个示例任务，并在浏览器中查看。内置 SQLite；不需要模型、数据库服务器或检出代码。

- [从原生发布版本安装 Workboard](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.5.0/docs/native-releases.md)

<a name="chat-with-your-agent"></a>
### 与智能体聊天

保留现有的智能体 harness。选择配置指南：

- [Telegram 配置](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SETUP.md#telegram) — 在 Linux 或 macOS 上为 Claude Code 或 Codex 进行引导式配置。
- [Mattermost 配置](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATTERMOST.md) — 在 Linux 上使用专用机器人手动配置。
- [Matrix 配置](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATRIX.md) — 在 Linux 上的未加密房间中手动配置。
- [Slack 配置](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SLACK.md) — 使用专用 Slack 应用及 Socket Mode 手动配置。
- [Discord 配置](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/DISCORD.md) — 使用专用 Discord 机器人及 Message Content Intent 手动配置。

<a name="run-your-first-forge-workflow"></a>
### 运行第一个 Forge 工作流

选择预构建的原生软件包，或从源代码构建以运行示例工作流。使用专用的 PostgreSQL 数据库，而非生产数据库。不需要模型或智能体 harness。

- [安装预构建的 Forge 软件包](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#release-packages)
- [从源代码构建 Forge 并运行示例工作流](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#manual-setup-from-source)

<a name="preview-a-hermes-import"></a>
### 预览 Hermes 导入

使用 Agent Home 以只读方式检查 Hermes 导入。源文件不会被更改。

- [Hermes 导入指南](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.4.0/docs/hermes-import.md)

<!-- end-readme-start-here -->

[打印配置计划](docs/OVERVIEW.md#print-a-setup-plan) · [与智能体一起完成设置](docs/OVERVIEW.md#set-up-with-an-agent)

<a name="latest-releases"></a>
## 最新发布版本

<!-- readme-releases -->
|  | 产品 | 版本 |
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

请参阅[发布版本目录](RELEASES.md)，获取下载、校验和及相应的配置指南。
<!-- end-readme-releases -->

<!-- Soulsteads project concept and direction: Scott Glover (scottgl@gmail.com). -->

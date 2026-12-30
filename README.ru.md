<div align="center">

# Soulsteads

🌐 [English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Bahasa Indonesia](README.id.md) · [Русский](README.ru.md) · [Français](README.fr.md)

![Soulsteads — выбирайте нужные инструменты.](assets/masthead.svg)

**Предоставьте команде ИИ-агентов рабочее пространство.**

[Выбрать инструмент](#what-you-can-do) · [Начать работу](#try-it) · [Подробности](docs/OVERVIEW.md) · [Руководства](#guides) · [Архитектура](docs/ARCHITECTURE.md)

[![Лицензия: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![Проверки GitHub Actions](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml)

</div>

Это русский перевод [английского README](README.md), который остаётся исходной версией.

<!-- English source: README.md at e558bd50d23e (blob 396e9c67cc21). -->

Один агент исправляет ошибку. Другой проверяет результат. Вы видите, кто отвечает за следующий шаг и с чего продолжить работу завтра. Soulsteads — инфраструктура с открытым исходным кодом для совместной работы на собственных серверах или компьютерах. Сохраните уже используемых агентов или запускайте своих с Agent Harness. Начните с одного инструмента и добавляйте другие по мере необходимости.

**Начните здесь. Выберите один вариант:**

| Если вам нужно… | Начните с |
|---|---|
| Единая приватная веб-консоль для просмотра мест запуска агентов и управления машинами и сервисами | [Установить Agent Manager](#install-agent-manager) |
| Общение с уже используемым агентом программирования через браузер или чат-приложение | [Установить Agent Messaging](#install-agent-messaging) |
| Общая доска задач без учётной записи модели или отдельной базы данных | [Попробовать локальный Workboard](#create-a-local-workboard) |
| Конкретный инструмент, который вы уже выбрали | [Установить его напрямую](docs/OVERVIEW.md#install-other-products-directly) |

https://github.com/user-attachments/assets/e30302ce-2081-4378-b44b-42ccc40e52e7

<a name="what-you-can-do"></a>
## Что можно сделать

<a name="tools-at-a-glance"></a>

<a name="latest-releases"></a>

<!-- readme-lineup -->
|  | Инструмент | Последний выпуск | Назначение |
|---|---|---|---|
| <img src="docs/assets/product-marks/agent-home.png" alt="" width="28" height="28"> | [Agent Home](https://github.com/soulsteads/soulsteads-agent-home) | [v0.4.2](https://github.com/soulsteads/soulsteads-agent-home/releases/tag/v0.4.2) | Храните инструкции, навыки и настройки агента в файлах, которые вы контролируете. |
| <img src="docs/assets/product-marks/agent-messaging.png" alt="" width="28" height="28"> | [Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging) | [v0.9.1](https://github.com/soulsteads/soulsteads-agent-messaging/releases/tag/v0.9.1) | Общайтесь с существующим агентом программирования через поддерживаемое чат-приложение или браузер. |
| <img src="docs/assets/product-marks/agent-workboard.png" alt="" width="28" height="28"> | [Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard) | [v0.5.0](https://github.com/soulsteads/soulsteads-agent-workboard/releases/tag/v0.5.0)<br>[v0.6.0](https://github.com/soulsteads/soulsteads-agent-workboard/releases/tag/v0.6.0) (предварительный выпуск) | Предоставьте агентам единую доску, на которой они смогут брать задачи и отслеживать прогресс. |
| <img src="docs/assets/product-marks/model-router.png" alt="" width="28" height="28"> | [Model Router](https://github.com/soulsteads/soulsteads-model-router) | [v0.4.0](https://github.com/soulsteads/soulsteads-model-router/releases/tag/v0.4.0)<br>[v0.5.0](https://github.com/soulsteads/soulsteads-model-router/releases/tag/v0.5.0) (предварительный выпуск) | Дайте совместимым приложениям единый адрес для уже запущенных серверов моделей. |
| <img src="docs/assets/product-marks/agent-forge.png" alt="" width="28" height="28"> | [Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge) | [v0.4.0](https://github.com/soulsteads/soulsteads-agent-forge/releases/tag/v0.4.0)<br>[v0.5.0](https://github.com/soulsteads/soulsteads-agent-forge/releases/tag/v0.5.0) (предварительный выпуск) | Планируйте рабочие процессы и просматривайте ход каждого шага. |
| <img src="docs/assets/product-marks/agent-skillstore.png" alt="" width="28" height="28"> | [Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore) | [v0.3.0](https://github.com/soulsteads/soulsteads-agent-skillstore/releases/tag/v0.3.0)<br>[v0.4.0](https://github.com/soulsteads/soulsteads-agent-skillstore/releases/tag/v0.4.0) (нативный предварительный выпуск) | Проверяйте, устанавливайте и откатывайте версии навыков агентов. |
| <img src="docs/assets/product-marks/agent-manager.png" alt="" width="28" height="28"> | [Agent Manager](https://github.com/soulsteads/soulsteads-agent-manager) | [v0.2.0](https://github.com/soulsteads/soulsteads-agent-manager/releases/tag/v0.2.0)<br>[v0.3.0](https://github.com/soulsteads/soulsteads-agent-manager/releases/tag/v0.3.0) (предварительный выпуск) | Просматривайте места запуска агентов и управляйте зарегистрированными профилями через приватную консоль. |
| <img src="docs/assets/product-marks/agent-harness.png" alt="" width="28" height="28"> | [Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness) | [v0.3.0](https://github.com/soulsteads/soulsteads-agent-harness/releases/tag/v0.3.0)<br>[v0.4.0](https://github.com/soulsteads/soulsteads-agent-harness/releases/tag/v0.4.0) (предварительный выпуск) | Подключайте модель, выбирайте её инструменты и возобновляйте сессии по локальному журналу. |
| <img src="docs/assets/product-marks/agent-gateway.png" alt="" width="28" height="28"> | [Agent Gateway](https://github.com/soulsteads/soulsteads-agent-gateway) | [v0.3.1](https://github.com/soulsteads/soulsteads-agent-gateway/releases/tag/v0.3.1) | Позвольте изолированным агентам использовать одобренные внешние операции без передачи им учётных данных провайдера. |
<!-- end-readme-lineup -->

В таблице указаны последние опубликованные релизы; предварительные выпуски отмечены. В [каталоге релизов](RELEASES.md) приведены проверенные руководства и загрузки фиксированных версий комплекта. В него также входят [ACP CLI, Agent Computer и тестовые компоненты Chat Connector для разработчиков](RELEASES.md#additional-downloads).

<a name="how-the-tools-fit-together"></a>
## Как инструменты работают вместе

[![Сохраните свою среду выполнения агентов или попробуйте Agent Harness. Добавьте Home и Skillstore для настройки, Messaging и Workboard для ежедневной работы или Model Router и Gateway для запросов к моделям и внешних действий. Forge может запускать рабочие процессы отдельно.](docs/assets/agent-connections.svg)](docs/assets/agent-connections.svg)

| Вопрос | Ответ |
|---|---|
| Общаться с агентом или запускать его? | **Messaging** подключает агента к чату. **Harness** самостоятельно выполняет сессии. |
| Настроить одного агента или использовать общие навыки? | **Home** хранит настройки в файлах, которые вы контролируете. **Skillstore** проверяет и публикует версии навыков. |
| Отслеживать работу или выполнять её автоматически? | **Workboard** хранит задачи и прогресс. **Forge** выполняет повторяемые рабочие процессы. |
| Маршрутизировать запросы к моделям или контролировать внешние действия? | **Model Router** пересылает запросы инференса. **Gateway** контролирует операции внешних сервисов. |

[Подробнее о различиях](docs/OVERVIEW.md#how-the-tools-fit-together) · [Руководство по архитектуре](docs/ARCHITECTURE.md)

<a name="try-it"></a>
## Попробуйте

<a name="install-agent-manager"></a>
### Установить Agent Manager

В [поддерживаемой среде Linux или macOS](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install), из собственной пользовательской сессии:

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh | bash
```

Откройте выведенный локальный адрес и войдите с помощью указанного файла ключа. В установленном релизе v0.2.0 откройте **Machines** и убедитесь, что отображается **local → console**. Это проверка службы Manager, а не зарегистрированного агента.
[Примечания по установке](docs/OVERVIEW.md#agent-manager)

<a name="install-agent-messaging"></a>
### Установить Agent Messaging

После установки агента программирования и входа в его систему: установщик поддерживает Linux (x86-64 и ARM64, glibc 2.39+) и macOS (Intel и Apple Silicon). [Требования](https://github.com/soulsteads/soulsteads-agent-messaging#get-started)

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-messaging/main/install.sh | bash
```

Откройте выведенный адрес, используйте указанный файл ключа рабочего пространства и отправьте сообщение своему агенту.
[Примечания по установке](docs/OVERVIEW.md#agent-messaging) · [Подключить Slack или Discord](docs/OVERVIEW.md#connect-slack-or-discord)

<a name="install-other-products-directly"></a>
Не обязательно сперва устанавливать Manager или Messaging — [установите любой другой продукт напрямую](docs/OVERVIEW.md#install-other-products-directly).

<a name="guides"></a>
## Руководства

<a name="released-on-github"></a>
<a name="maintain-this-lineup"></a>
<a name="start-here"></a>

| Руководство | Содержание |
|---|---|
| [Обзор и подробности](docs/OVERVIEW.md) | Различия инструментов, примечания по установке, настройка Slack/Discord, прямая установка |
| [Веб-сайт: выбор по задаче](https://soulsteads.github.io/soulsteads/) | Найдите инструмент, подходящий для вашей задачи |
| [Каталог релизов](RELEASES.md) | Версии, загрузки, требования к установке и удаление |
| [Архитектура](docs/ARCHITECTURE.md) | Как соединены компоненты |
| [Цель нативной сетевой поддержки](docs/NETWORKING.md) | Требования квалификации релизов для localhost, LAN, Tailscale и Headscale; не утверждение об уже выпущенной поддержке |
| [Структура конфигурации](docs/CONFIGURATION-LAYOUT.md) | Целевые пути конфигурации и установки; область установки и значения по умолчанию |
| [Поддержка каталога](MAINTAIN.md) | Веб-сайт и публичный каталог продуктов |

<a name="release-setup-guides"></a>
### Руководства по настройке релизов

<!-- readme-start-here -->
## Начните здесь

Попробуйте одну из этих задач с руководством для соответствующего релиза.

<a name="create-a-local-workboard"></a>
### Создать локальную рабочую доску

Установите готовый Workboard, создайте пример задачи и просмотрите её в браузере. SQLite встроен; модель, сервер базы данных или клонирование репозитория не нужны.

- [Установить Workboard из нативного релиза](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.5.0/docs/native-releases.md)

<a name="chat-with-your-agent"></a>
### Общаться со своим агентом

Сохраните существующую harness-среду агента. Выберите руководство по настройке:

- [Настройка Telegram](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SETUP.md#telegram) — Пошаговая настройка в Linux или macOS для Claude Code или Codex.
- [Настройка Mattermost](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATTERMOST.md) — Ручная настройка в Linux с выделенным ботом.
- [Настройка Matrix](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATRIX.md) — Ручная настройка в Linux в комнате без шифрования.
- [Настройка Slack](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SLACK.md) — Ручная настройка с выделенным приложением Slack в Socket Mode.
- [Настройка Discord](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/DISCORD.md) — Ручная настройка с выделенным ботом Discord и Message Content Intent.

<a name="run-your-first-forge-workflow"></a>
### Запустить первый рабочий процесс Forge

Выберите готовый нативный пакет или соберите проект из исходного кода, чтобы выполнить пример рабочего процесса. Используйте отдельную базу данных PostgreSQL, не рабочую производственную базу. Модель и harness агента не требуются.

- [Установить готовый пакет Forge](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#release-packages)
- [Собрать Forge из исходного кода и запустить пример рабочего процесса](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#manual-setup-from-source)

<a name="preview-a-hermes-import"></a>
### Предпросмотр импорта Hermes

Используйте Agent Home для проверки импорта Hermes в режиме только для чтения. Исходные файлы не изменяются.

- [Руководство по импорту Hermes](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.4.0/docs/hermes-import.md)

<!-- end-readme-start-here -->

[Вывести план настройки](docs/OVERVIEW.md#print-a-setup-plan) · [Настроить с помощью агента](docs/OVERVIEW.md#set-up-with-an-agent)

<!-- Soulsteads project concept and direction: Scott Glover (scottgl@gmail.com). -->

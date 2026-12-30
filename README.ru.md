<div align="center">

# Soulsteads

🌐 [English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Bahasa Indonesia](README.id.md) · [Русский](README.ru.md) · [Français](README.fr.md)

![Soulsteads — Управляйте своим стеком агентов](assets/masthead.svg)

**От одного ИИ-ассистента до целой команды агентов. На ваших условиях.**

[Выбрать инструмент](#what-you-can-do) · [Начать работу](#try-it) · [Подробности](docs/OVERVIEW.md) · [Руководства](#guides) · [Архитектура](docs/ARCHITECTURE.md)

[![Лицензия: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![Проверки GitHub Actions](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml)

</div>

Это русский перевод [английского README](README.md), который остаётся исходной версией.

<!-- English source: README.md at e558bd50d23e (blob 396e9c67cc21). -->

Soulsteads — это набор инструментов с открытым исходным кодом для самостоятельного размещения, чтобы ваши ИИ-агенты выполняли нужную вам работу. Продолжайте использовать знакомых агентов программирования или запускайте собственных с помощью Agent Harness. Общайтесь с ними в чате, отслеживайте работу на общей доске задач, управляйте многократно используемыми навыками и автоматизируйте рабочие процессы.

**Ваша инфраструктура, ваш выбор.** Запускайте инструменты на своих машинах, подключайте совместимые модели и контролируйте доступ, предоставляемый агентам. Начните с инструмента, который решает вашу задачу, и добавляйте другие по мере роста потребностей.

Один агент исправляет ошибку, другой проверяет результат, а вы видите, что нужно сделать дальше.

**Начните здесь. Выберите один вариант:**

| Если вам нужно… | Начните с |
|---|---|
| Общение с уже используемым агентом программирования через браузер или чат-приложение | [Установить Agent Messaging](#install-agent-messaging) |
| Единая приватная веб-консоль для просмотра мест запуска агентов и управления машинами и сервисами | [Установить Agent Manager](#install-agent-manager) |
| Общая доска задач без учётной записи модели или отдельной базы данных | [Попробовать локальный Workboard](#create-a-local-workboard) |
| Конкретный инструмент, который вы уже выбрали | [Установить его напрямую](docs/OVERVIEW.md#install-other-products-directly) |

<a name="what-you-can-do"></a>
## Что можно сделать

<a name="tools-at-a-glance"></a>

<a name="latest-releases"></a>

<!-- readme-lineup -->
|  | Инструмент | Последняя стабильная версия | Назначение |
|---|---|---|---|
| <img src="docs/assets/product-marks/agent-messaging.png" alt="" width="28" height="28"> | [Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging) | [v0.9.1](https://github.com/soulsteads/soulsteads-agent-messaging/releases/tag/v0.9.1) | Обращайтесь к своим существующим агентам программирования через браузер или поддерживаемые чат-приложения, где бы вы ни работали. |
| <img src="docs/assets/product-marks/agent-home.png" alt="" width="28" height="28"> | [Agent Home](https://github.com/soulsteads/soulsteads-agent-home) | [v0.4.2](https://github.com/soulsteads/soulsteads-agent-home/releases/tag/v0.4.2) | Владейте переносимой идентичностью, инструкциями и навыками своего агента, контролируя историю версий. |
| <img src="docs/assets/product-marks/agent-workboard.png" alt="" width="28" height="28"> | [Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard) | [v0.5.0](https://github.com/soulsteads/soulsteads-agent-workboard/releases/tag/v0.5.0) | Дайте агентам общую доску задач с зависимостями, понятными ответственными и отслеживаемым прогрессом. |
| <img src="docs/assets/product-marks/model-router.png" alt="" width="28" height="28"> | [Model Router](https://github.com/soulsteads/soulsteads-model-router) | [v0.4.0](https://github.com/soulsteads/soulsteads-model-router/releases/tag/v0.4.0) | Объедините серверы моделей за одной точкой доступа с выбором моделей, правилами доступа и ограничениями нагрузки. |
| <img src="docs/assets/product-marks/agent-forge.png" alt="" width="28" height="28"> | [Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge) | [v0.4.0](https://github.com/soulsteads/soulsteads-agent-forge/releases/tag/v0.4.0) | Автоматизируйте повторяющиеся рабочие процессы и просматривайте каждый запуск, этап и сбой. |
| <img src="docs/assets/product-marks/agent-skillstore.png" alt="" width="28" height="28"> | [Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore) | [v0.3.0](https://github.com/soulsteads/soulsteads-agent-skillstore/releases/tag/v0.3.0) | Проверяйте навыки агентов и управляйте их версиями в разных проектах; устанавливайте обновления и безопасно откатывайтесь. |
| <img src="docs/assets/product-marks/agent-manager.png" alt="" width="28" height="28"> | [Agent Manager](https://github.com/soulsteads/soulsteads-agent-manager) | [v0.2.0](https://github.com/soulsteads/soulsteads-agent-manager/releases/tag/v0.2.0) | Управляйте зарегистрированными агентами на разных машинах из одной приватной консоли с разрешениями, контролируемыми хостом. |
| <img src="docs/assets/product-marks/agent-harness.png" alt="" width="28" height="28"> | [Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness) | [v0.3.0](https://github.com/soulsteads/soulsteads-agent-harness/releases/tag/v0.3.0) | Запускайте собственных ИИ-агентов с выбранными моделями и инструментами, просматривайте или возобновляйте сеансы. |
| <img src="docs/assets/product-marks/agent-gateway.png" alt="" width="28" height="28"> | [Agent Gateway](https://github.com/soulsteads/soulsteads-agent-gateway) | [v0.3.1](https://github.com/soulsteads/soulsteads-agent-gateway/releases/tag/v0.3.1) | Разрешайте изолированным агентам одобренные внешние действия, не помещая учетные данные провайдеров в их окружения. |
<!-- end-readme-lineup -->

В таблице указаны только последние опубликованные стабильные версии. В [каталоге релизов](RELEASES.md) приведены проверенные руководства и загрузки фиксированных версий комплекта. В него также входят [ACP CLI, Agent Computer и тестовые компоненты Chat Connector для разработчиков](RELEASES.md#additional-downloads).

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

<a name="install-agent-messaging"></a>
### Установить Agent Messaging

После установки агента программирования и входа в его систему: установщик поддерживает Linux (x86-64 и ARM64, glibc 2.39+) и macOS (Intel и Apple Silicon). [Требования](https://github.com/soulsteads/soulsteads-agent-messaging#get-started)

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-messaging/main/install.sh | bash
```

Откройте выведенный адрес, используйте указанный файл ключа рабочего пространства и отправьте сообщение своему агенту.
[Примечания по установке](docs/OVERVIEW.md#agent-messaging) · [Подключить Slack или Discord](docs/OVERVIEW.md#connect-slack-or-discord)

<a name="install-agent-manager"></a>
### Установить Agent Manager

В [поддерживаемой среде Linux или macOS](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install), из собственной пользовательской сессии:

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh | bash
```

Откройте выведенный локальный адрес и войдите с помощью указанного файла ключа. В установленном релизе v0.2.0 откройте **Machines** и убедитесь, что отображается **local → console**. Это проверка службы Manager, а не зарегистрированного агента.
[Примечания по установке](docs/OVERVIEW.md#agent-manager)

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

<a name="chat-with-your-agent"></a>
### Общаться со своим агентом

Сохраните существующую harness-среду агента. Выберите руководство по настройке:

- [Настройка Telegram](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SETUP.md#telegram) — Пошаговая настройка в Linux или macOS для Claude Code или Codex.
- [Настройка Mattermost](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATTERMOST.md) — Ручная настройка в Linux с выделенным ботом.
- [Настройка Matrix](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATRIX.md) — Ручная настройка в Linux в комнате без шифрования.
- [Настройка Slack](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SLACK.md) — Ручная настройка с выделенным приложением Slack в Socket Mode.
- [Настройка Discord](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/DISCORD.md) — Ручная настройка с выделенным ботом Discord и Message Content Intent.

<a name="create-a-local-workboard"></a>
### Создать локальную рабочую доску

Установите готовый Workboard, создайте пример задачи и просмотрите её в браузере. SQLite встроен; модель, сервер базы данных или клонирование репозитория не нужны.

- [Установить Workboard из нативного релиза](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.5.0/docs/native-releases.md)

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

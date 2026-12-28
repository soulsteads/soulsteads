<div align="center">

# Soulsteads

🌐 [English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Bahasa Indonesia](README.id.md) · [Русский](README.ru.md) · [Français](README.fr.md)

![Soulsteads — Escolha as ferramentas de que precisa.](assets/masthead.svg)

**Dê à sua equipe de agentes de IA um lugar para trabalhar.**

[Escolher uma ferramenta](#what-you-can-do) · [Começar](#try-it) · [Detalhes](docs/OVERVIEW.md) · [Guias](#guides) · [Arquitetura](docs/ARCHITECTURE.md)

[![Licença: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![Verificações do GitHub Actions](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml)

</div>

Esta é a tradução em português (Brasil) do [README em inglês](README.md), que é a versão de referência.

<!-- English source: README.md at e558bd50d23ef9c8195ba8409c1662589a08b683 (blob 396e9c67cc2123fcd032a3012e1a8b3715e0364f). -->

Um agente corrige um bug. Outro verifica o resultado. Você vê quem é responsável pelo próximo passo e de onde retomar amanhã. Soulsteads é uma infraestrutura de código aberto e auto-hospedada para o trabalho compartilhado. Mantenha os agentes que já usa ou execute os seus próprios com Agent Harness. Comece com uma ferramenta e adicione outras quando precisar.

**Comece aqui. Escolha uma opção:**

| Se você quer… | Comece com |
|---|---|
| Um console web privado para ver onde seus agentes são executados e gerenciar máquinas e serviços | [Instalar Agent Manager](#install-agent-manager) |
| Conversar com um agente de programação que você já usa, pelo navegador ou aplicativo de chat | [Instalar Agent Messaging](#install-agent-messaging) |
| Um quadro de tarefas compartilhado sem conta de modelo ou banco de dados separado | [Experimentar um Workboard local](#create-a-local-workboard) |
| Uma ferramenta específica que você já escolheu | [Instalá-la diretamente](docs/OVERVIEW.md#install-other-products-directly) |

https://github.com/user-attachments/assets/e30302ce-2081-4378-b44b-42ccc40e52e7

<a name="what-you-can-do"></a>
## O que você pode fazer

<a name="tools-at-a-glance"></a>

<!-- readme-lineup -->
|  | Ferramenta | O que faz |
|---|---|---|
| <img src="docs/assets/product-marks/agent-home.png" alt="" width="28" height="28"> | [Agent Home](https://github.com/soulsteads/soulsteads-agent-home) | Mantenha as instruções, habilidades e configurações do seu agente em arquivos que você controla. |
| <img src="docs/assets/product-marks/agent-messaging.png" alt="" width="28" height="28"> | [Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging) | Converse com seu agente de programação existente a partir de um aplicativo de chat compatível ou do navegador. |
| <img src="docs/assets/product-marks/agent-workboard.png" alt="" width="28" height="28"> | [Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard) | Ofereça aos seus agentes um quadro comum para assumir tarefas e acompanhar o progresso. |
| <img src="docs/assets/product-marks/model-router.png" alt="" width="28" height="28"> | [Model Router](https://github.com/soulsteads/soulsteads-model-router) | Dê aos aplicativos compatíveis um único endereço para os servidores de modelos que você já executa. |
| <img src="docs/assets/product-marks/agent-forge.png" alt="" width="28" height="28"> | [Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge) | Agende fluxos de trabalho e veja o que aconteceu em cada etapa. |
| <img src="docs/assets/product-marks/agent-skillstore.png" alt="" width="28" height="28"> | [Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore) | Revise, instale e reverta versões das habilidades dos agentes. |
| <img src="docs/assets/product-marks/agent-manager.png" alt="" width="28" height="28"> | [Agent Manager](https://github.com/soulsteads/soulsteads-agent-manager) | Veja onde seus agentes são executados e gerencie os perfis cadastrados em um console privado. |
| <img src="docs/assets/product-marks/agent-harness.png" alt="" width="28" height="28"> | [Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness) | Conecte um modelo, escolha suas ferramentas e retome sessões a partir de um registro local. |
| <img src="docs/assets/product-marks/agent-gateway.png" alt="" width="28" height="28"> | [Agent Gateway](https://github.com/soulsteads/soulsteads-agent-gateway) | Permita que agentes isolados usem operações externas aprovadas sem possuir as credenciais do provedor. |
<!-- end-readme-lineup -->

Consulte o [catálogo de releases](RELEASES.md) para ver as versões atuais, plataformas e guias correspondentes. Ele inclui a [CLI do ACP, Agent Computer e os recursos de teste para desenvolvedores do Chat Connector](RELEASES.md#additional-downloads).

<a name="how-the-tools-fit-together"></a>
## Como as ferramentas trabalham juntas

[![Mantenha o runtime de agentes que você já usa ou experimente Agent Harness. Adicione Home e Skillstore para a configuração, Messaging e Workboard para o dia a dia, ou Model Router e Gateway para solicitações a modelos e ações externas. Forge pode executar fluxos de trabalho separadamente.](docs/assets/agent-connections.svg)](docs/assets/agent-connections.svg)

| Pergunta | Resposta |
|---|---|
| Conversar com um agente ou executá-lo? | **Messaging** leva seu agente para o chat. **Harness** executa as sessões diretamente. |
| Configuração de um agente ou habilidades compartilhadas? | **Home** mantém a configuração nos arquivos que você controla. **Skillstore** revisa e publica versões de habilidades. |
| Acompanhar o trabalho ou executá-lo automaticamente? | **Workboard** registra tarefas e progresso. **Forge** executa fluxos de trabalho reproduzíveis. |
| Encaminhar modelos ou controlar ações externas? | **Model Router** encaminha solicitações de inferência. **Gateway** controla operações em serviços externos. |

[Diferenças entre as ferramentas, em detalhes](docs/OVERVIEW.md#how-the-tools-fit-together) · [Guia de arquitetura](docs/ARCHITECTURE.md)

<a name="try-it"></a>
## Experimente

<a name="install-agent-manager"></a>
### Instalar Agent Manager

Em [Linux ou macOS compatíveis](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install), a partir da sua própria sessão de usuário:

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh | bash
```

Abra o endereço local exibido e entre usando o arquivo de chave indicado. Na versão v0.2.0 instalada, abra **Machines** e confirme **local → console**. Isso verifica o serviço Manager, não um agente cadastrado.
[Notas de instalação](docs/OVERVIEW.md#agent-manager)

<a name="install-agent-messaging"></a>
### Instalar Agent Messaging

Depois de instalar e autenticar seu agente de programação: o instalador é compatível com Linux (x86-64 e ARM64, glibc 2.39+) e macOS (Intel e Apple Silicon). [Pré-requisitos](https://github.com/soulsteads/soulsteads-agent-messaging#get-started)

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-messaging/main/install.sh | bash
```

Abra o endereço exibido, use o arquivo de chave do workspace indicado e envie uma mensagem ao seu agente.
[Notas de instalação](docs/OVERVIEW.md#agent-messaging) · [Conectar Slack ou Discord](docs/OVERVIEW.md#connect-slack-or-discord)

<a name="install-other-products-directly"></a>
Você não precisa instalar Manager ou Messaging primeiro — [instale qualquer outro produto diretamente](docs/OVERVIEW.md#install-other-products-directly).

<a name="guides"></a>
## Guias

<a name="released-on-github"></a>
<a name="maintain-this-lineup"></a>
<a name="start-here"></a>

| Guia | O que aborda |
|---|---|
| [Visão geral e detalhes](docs/OVERVIEW.md) | Diferenças entre ferramentas, notas de instalação, configuração de Slack/Discord e instalações diretas |
| [Site: escolher por tarefa](https://soulsteads.github.io/soulsteads/) | Encontre a ferramenta ideal para o que você quer fazer |
| [Catálogo de releases](RELEASES.md) | Versões, downloads, requisitos de instalação e remoção |
| [Arquitetura](docs/ARCHITECTURE.md) | Como as peças se conectam |
| [Meta de rede nativa](docs/NETWORKING.md) | Requisitos de qualificação de releases para localhost, LAN, Tailscale e Headscale; não é uma afirmação de suporte já publicado |
| [Estrutura de configuração](docs/CONFIGURATION-LAYOUT.md) | Caminhos de configuração e instalação pretendidos; escopo e padrões de instalação |
| [Manter este catálogo](MAINTAIN.md) | Site e catálogo público de produtos |

<a name="release-setup-guides"></a>
### Guias de configuração por versão

<!-- readme-start-here -->
## Comece aqui

Experimente uma destas tarefas com um guia da versão correspondente.

<a name="create-a-local-workboard"></a>
### Criar um quadro de trabalho local

Instale um Workboard pré-compilado, crie uma tarefa de exemplo e veja-a no navegador. O SQLite é integrado; não é necessário modelo, servidor de banco de dados ou checkout do repositório.

- [Instalar Workboard a partir de um release nativo](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.5.0/docs/native-releases.md)

<a name="chat-with-your-agent"></a>
### Converse com seu agente

Mantenha o harness do agente que você já usa. Escolha um guia de configuração:

- [Configuração do Telegram](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SETUP.md#telegram) — Configuração guiada no Linux ou macOS para Claude Code ou Codex.
- [Configuração do Mattermost](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATTERMOST.md) — Configuração manual no Linux com um bot dedicado.
- [Configuração do Matrix](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATRIX.md) — Configuração manual no Linux em uma sala sem criptografia.
- [Configuração do Slack](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SLACK.md) — Configuração manual com um aplicativo Slack dedicado usando Socket Mode.
- [Configuração do Discord](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/DISCORD.md) — Configuração manual com um bot Discord dedicado e Message Content Intent.

<a name="run-your-first-forge-workflow"></a>
### Executar seu primeiro fluxo de trabalho do Forge

Escolha um pacote nativo pré-compilado ou compile o código-fonte para seguir o fluxo de exemplo. Use um banco PostgreSQL dedicado, não o de produção. Não é necessário modelo nem harness de agente.

- [Instalar um pacote pré-compilado do Forge](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#release-packages)
- [Compilar Forge a partir do código-fonte e executar o fluxo de exemplo](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#manual-setup-from-source)

<a name="preview-a-hermes-import"></a>
### Pré-visualizar uma importação do Hermes

Use Agent Home para inspecionar uma importação do Hermes no modo somente leitura. Nenhum arquivo de origem é alterado.

- [Guia de importação do Hermes](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.4.0/docs/hermes-import.md)

<!-- end-readme-start-here -->

[Imprimir um plano de configuração](docs/OVERVIEW.md#print-a-setup-plan) · [Configurar com um agente](docs/OVERVIEW.md#set-up-with-an-agent)

<a name="latest-releases"></a>
## Últimos releases

<!-- readme-releases -->
|  | Produto | Versão |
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

Consulte o [catálogo de releases](RELEASES.md) para downloads, somas de verificação e guias de configuração correspondentes.
<!-- end-readme-releases -->

<!-- Soulsteads project concept and direction: Scott Glover (scottgl@gmail.com). -->

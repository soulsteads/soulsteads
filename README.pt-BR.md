<div align="center">

# Soulsteads

🌐 [English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Bahasa Indonesia](README.id.md) · [Русский](README.ru.md) · [Français](README.fr.md)

![Soulsteads — Controle sua stack de agentes](assets/masthead.svg)

**De um assistente de IA a uma equipe inteira de agentes. Do seu jeito.**

[Escolher uma ferramenta](#what-you-can-do) · [Começar](#try-it) · [Detalhes](docs/OVERVIEW.md) · [Guias](#guides) · [Arquitetura](docs/ARCHITECTURE.md)

[![Licença: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![Verificações do GitHub Actions](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml)

</div>

Esta é a tradução em português (Brasil) do [README em inglês](README.md), que é a versão de referência.

<!-- English source: README.md at e558bd50d23e (blob 396e9c67cc21). -->

Soulsteads é um conjunto de ferramentas de código aberto e auto-hospedado para o trabalho que você quer que seus agentes de IA façam. Continue usando os agentes de programação que já conhece ou execute os seus com o Agent Harness. Fale com eles pelo chat, acompanhe o trabalho em um quadro de tarefas compartilhado, gerencie habilidades reutilizáveis e automatize fluxos de trabalho.

**Sua infraestrutura, suas escolhas.** Execute as ferramentas nas suas máquinas, conecte modelos compatíveis e controle o acesso que concede aos agentes. Comece pela ferramenta que resolve seu problema e adicione outras conforme suas necessidades crescem.

Um agente corrige um bug, outro revisa o resultado, e você sabe o que precisa acontecer em seguida.

**Comece aqui. Escolha uma opção:**

| Se você quer… | Comece com |
|---|---|
| Conversar com um agente de programação que você já usa, pelo navegador ou aplicativo de chat | [Instalar Agent Messaging](#install-agent-messaging) |
| Um console web privado para ver onde seus agentes são executados e gerenciar máquinas e serviços | [Instalar Agent Manager](#install-agent-manager) |
| Um quadro de tarefas compartilhado sem conta de modelo ou banco de dados separado | [Experimentar um Workboard local](#create-a-local-workboard) |
| Uma ferramenta específica que você já escolheu | [Instalá-la diretamente](docs/OVERVIEW.md#install-other-products-directly) |

<a name="what-you-can-do"></a>
## O que você pode fazer

<a name="tools-at-a-glance"></a>

<a name="latest-releases"></a>

<!-- readme-lineup -->
|  | Ferramenta | Versão estável mais recente | O que faz |
|---|---|---|---|
| <img src="docs/assets/product-marks/agent-messaging.png" alt="" width="28" height="28"> | [Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging) | [v0.9.1](https://github.com/soulsteads/soulsteads-agent-messaging/releases/tag/v0.9.1) | Fale com seus agentes de programação pelo navegador ou por aplicativos de chat compatíveis, onde quer que você trabalhe. |
| <img src="docs/assets/product-marks/agent-home.png" alt="" width="28" height="28"> | [Agent Home](https://github.com/soulsteads/soulsteads-agent-home) | [v0.4.2](https://github.com/soulsteads/soulsteads-agent-home/releases/tag/v0.4.2) | Controle a identidade portátil, as instruções e as habilidades do seu agente, com um histórico de versões sob seu controle. |
| <img src="docs/assets/product-marks/agent-workboard.png" alt="" width="28" height="28"> | [Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard) | [v0.5.0](https://github.com/soulsteads/soulsteads-agent-workboard/releases/tag/v0.5.0) | Ofereça aos agentes um quadro de tarefas compartilhado com dependências, responsáveis claros e progresso fácil de acompanhar. |
| <img src="docs/assets/product-marks/model-router.png" alt="" width="28" height="28"> | [Model Router](https://github.com/soulsteads/soulsteads-model-router) | [v0.4.0](https://github.com/soulsteads/soulsteads-model-router/releases/tag/v0.4.0) | Reúna seus servidores de modelos em um único endpoint, com seleção de modelos, regras de acesso e limites de capacidade. |
| <img src="docs/assets/product-marks/agent-forge.png" alt="" width="28" height="28"> | [Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge) | [v0.4.0](https://github.com/soulsteads/soulsteads-agent-forge/releases/tag/v0.4.0) | Automatize fluxos de trabalho recorrentes e acompanhe cada execução, etapa e falha. |
| <img src="docs/assets/product-marks/agent-skillstore.png" alt="" width="28" height="28"> | [Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore) | [v0.3.0](https://github.com/soulsteads/soulsteads-agent-skillstore/releases/tag/v0.3.0) | Revise e gerencie as versões das habilidades de agentes entre projetos; instale atualizações e volte a versões anteriores com segurança. |
| <img src="docs/assets/product-marks/agent-manager.png" alt="" width="28" height="28"> | [Agent Manager](https://github.com/soulsteads/soulsteads-agent-manager) | [v0.2.0](https://github.com/soulsteads/soulsteads-agent-manager/releases/tag/v0.2.0) | Gerencie agentes registrados em diferentes máquinas em um console privado, com permissões controladas pelo host. |
| <img src="docs/assets/product-marks/agent-harness.png" alt="" width="28" height="28"> | [Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness) | [v0.3.0](https://github.com/soulsteads/soulsteads-agent-harness/releases/tag/v0.3.0) | Execute seus próprios agentes de IA com os modelos e ferramentas que escolher e inspecione ou retome sessões. |
| <img src="docs/assets/product-marks/agent-gateway.png" alt="" width="28" height="28"> | [Agent Gateway](https://github.com/soulsteads/soulsteads-agent-gateway) | [v0.3.1](https://github.com/soulsteads/soulsteads-agent-gateway/releases/tag/v0.3.1) | Permita que agentes isolados executem ações externas aprovadas sem colocar credenciais de provedores nos ambientes deles. |
<!-- end-readme-lineup -->

A tabela mostra apenas as últimas versões estáveis publicadas. Consulte o [catálogo de releases](RELEASES.md) para ver os guias verificados e as versões fixadas para download da suíte. Ele inclui a [CLI do ACP, Agent Computer e os recursos de teste para desenvolvedores do Chat Connector](RELEASES.md#additional-downloads).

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

<a name="install-agent-messaging"></a>
### Instalar Agent Messaging

Depois de instalar e autenticar seu agente de programação: o instalador é compatível com Linux (x86-64 e ARM64, glibc 2.39+) e macOS (Intel e Apple Silicon). [Pré-requisitos](https://github.com/soulsteads/soulsteads-agent-messaging#get-started)

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-messaging/main/install.sh | bash
```

Abra o endereço exibido, use o arquivo de chave do workspace indicado e envie uma mensagem ao seu agente.
[Notas de instalação](docs/OVERVIEW.md#agent-messaging) · [Conectar Slack ou Discord](docs/OVERVIEW.md#connect-slack-or-discord)

<a name="install-agent-manager"></a>
### Instalar Agent Manager

Em [Linux ou macOS compatíveis](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install), a partir da sua própria sessão de usuário:

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh | bash
```

Abra o endereço local exibido e entre usando o arquivo de chave indicado. Na versão v0.2.0 instalada, abra **Machines** e confirme **local → console**. Isso verifica o serviço Manager, não um agente cadastrado.
[Notas de instalação](docs/OVERVIEW.md#agent-manager)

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

<!-- Soulsteads project concept and direction: Scott Glover (scottgl@gmail.com). -->

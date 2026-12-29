<div align="center">

# Soulsteads

🌐 [English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Bahasa Indonesia](README.id.md) · [Русский](README.ru.md) · [Français](README.fr.md)

![Soulsteads — Choisissez les outils dont vous avez besoin.](assets/masthead.svg)

**Donnez à votre équipe d’agents IA un espace de travail.**

[Choisir un outil](#what-you-can-do) · [Premiers pas](#try-it) · [Détails](docs/OVERVIEW.md) · [Guides](#guides) · [Architecture](docs/ARCHITECTURE.md)

[![Licence : Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![Vérifications GitHub Actions](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml)

</div>

Ce document est la traduction française du [README anglais](README.md), qui fait référence.

<!-- English source: README.md at e558bd50d23ef9c8195ba8409c1662589a08b683 (blob 396e9c67cc2123fcd032a3012e1a8b3715e0364f). -->

Un agent corrige un bogue. Un autre vérifie le résultat. Vous voyez qui est responsable de la prochaine étape et où reprendre demain. Soulsteads est une infrastructure open source et autohébergée pour le travail partagé. Conservez les agents que vous utilisez déjà ou exécutez les vôtres avec Agent Harness. Commencez par un outil et ajoutez-en d’autres selon vos besoins.

**Commencez ici. Choisissez une option :**

| Si vous souhaitez… | Commencez par |
|---|---|
| Une console web privée unique pour voir où les agents s’exécutent et gérer les machines et les services | [Installer Agent Manager](#install-agent-manager) |
| Échanger avec un agent de programmation que vous utilisez déjà, depuis votre navigateur ou votre application de chat | [Installer Agent Messaging](#install-agent-messaging) |
| Un tableau de tâches partagé sans compte de modèle ni base de données séparée | [Essayer un Workboard local](#create-a-local-workboard) |
| Un outil précis que vous avez déjà choisi | [L’installer directement](docs/OVERVIEW.md#install-other-products-directly) |

https://github.com/user-attachments/assets/e30302ce-2081-4378-b44b-42ccc40e52e7

<a name="what-you-can-do"></a>
## Ce que vous pouvez faire

<a name="tools-at-a-glance"></a>

<!-- readme-lineup -->
|  | Outil | Fonction |
|---|---|---|
| <img src="docs/assets/product-marks/agent-home.png" alt="" width="28" height="28"> | [Agent Home](https://github.com/soulsteads/soulsteads-agent-home) | Conservez les instructions, compétences et réglages de votre agent dans des fichiers que vous contrôlez. |
| <img src="docs/assets/product-marks/agent-messaging.png" alt="" width="28" height="28"> | [Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging) | Communiquez avec votre agent de programmation existant depuis une application de chat compatible ou votre navigateur. |
| <img src="docs/assets/product-marks/agent-workboard.png" alt="" width="28" height="28"> | [Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard) | Donnez à vos agents un tableau commun pour prendre en charge des tâches et suivre leur avancement. |
| <img src="docs/assets/product-marks/model-router.png" alt="" width="28" height="28"> | [Model Router](https://github.com/soulsteads/soulsteads-model-router) | Fournissez aux applications compatibles une adresse unique pour les serveurs de modèles que vous utilisez déjà. |
| <img src="docs/assets/product-marks/agent-forge.png" alt="" width="28" height="28"> | [Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge) | Planifiez des workflows et observez ce qui s’est passé à chaque étape. |
| <img src="docs/assets/product-marks/agent-skillstore.png" alt="" width="28" height="28"> | [Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore) | Vérifiez, installez et restaurez des versions antérieures des compétences des agents. |
| <img src="docs/assets/product-marks/agent-manager.png" alt="" width="28" height="28"> | [Agent Manager](https://github.com/soulsteads/soulsteads-agent-manager) | Voyez où vos agents s’exécutent et gérez les profils enregistrés depuis une console privée. |
| <img src="docs/assets/product-marks/agent-harness.png" alt="" width="28" height="28"> | [Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness) | Connectez un modèle, choisissez ses outils et reprenez les sessions à partir d’un journal local. |
| <img src="docs/assets/product-marks/agent-gateway.png" alt="" width="28" height="28"> | [Agent Gateway](https://github.com/soulsteads/soulsteads-agent-gateway) | Permettez aux agents isolés d’effectuer des opérations externes approuvées sans détenir les identifiants du fournisseur. |
<!-- end-readme-lineup -->

Consultez le [catalogue des releases](RELEASES.md) pour connaître les versions actuelles, les plateformes et les guides correspondants. Il inclut également la [CLI ACP, Agent Computer et les composants de test pour développeurs de Chat Connector](RELEASES.md#additional-downloads).

<a name="how-the-tools-fit-together"></a>
## Comment les outils fonctionnent ensemble

[![Conservez votre environnement d’exécution d’agents ou essayez Agent Harness. Ajoutez Home et Skillstore pour la configuration, Messaging et Workboard pour le travail quotidien, ou Model Router et Gateway pour les requêtes aux modèles et les actions externes. Forge peut exécuter les workflows séparément.](docs/assets/agent-connections.svg)](docs/assets/agent-connections.svg)

| Question | Réponse |
|---|---|
| Échanger avec un agent ou l’exécuter ? | **Messaging** amène votre agent dans le chat. **Harness** exécute lui-même les sessions. |
| Configurer un seul agent ou partager des compétences ? | **Home** conserve la configuration dans des fichiers que vous contrôlez. **Skillstore** révise et publie les versions de compétences. |
| Suivre le travail ou l’exécuter automatiquement ? | **Workboard** conserve les tâches et leur progression. **Forge** exécute des workflows reproductibles. |
| Router les requêtes de modèles ou contrôler les actions externes ? | **Model Router** transmet les requêtes d’inférence. **Gateway** contrôle les opérations de services externes. |

[Leurs différences, en détail](docs/OVERVIEW.md#how-the-tools-fit-together) · [Guide d’architecture](docs/ARCHITECTURE.md)

<a name="try-it"></a>
## Essayez-le

<a name="install-agent-manager"></a>
### Installer Agent Manager

Sur [Linux ou macOS compatibles](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install), depuis votre propre session utilisateur :

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh | bash
```

Ouvrez l’adresse locale affichée et connectez-vous à l’aide du fichier de clé indiqué. Dans la version v0.2.0 installée, ouvrez **Machines** et confirmez **local → console**. Cette vérification concerne le service Manager, pas un agent inscrit.
[Notes d’installation](docs/OVERVIEW.md#agent-manager)

<a name="install-agent-messaging"></a>
### Installer Agent Messaging

Après avoir installé votre agent de programmation et vous être connecté : le programme d’installation prend en charge Linux (x86-64 et ARM64, glibc 2.39+) et macOS (Intel et Apple Silicon). [Prérequis](https://github.com/soulsteads/soulsteads-agent-messaging#get-started)

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-messaging/main/install.sh | bash
```

Ouvrez l’adresse affichée, utilisez le fichier de clé de l’espace de travail indiqué et envoyez un message à votre agent.
[Notes d’installation](docs/OVERVIEW.md#agent-messaging) · [Connecter Slack ou Discord](docs/OVERVIEW.md#connect-slack-or-discord)

<a name="install-other-products-directly"></a>
Vous n’avez pas besoin d’installer Manager ou Messaging au préalable — [installez directement n’importe quel autre produit](docs/OVERVIEW.md#install-other-products-directly).

## Guides

<a name="released-on-github"></a>
<a name="maintain-this-lineup"></a>
<a name="start-here"></a>

| Guide | Contenu |
|---|---|
| [Vue d’ensemble et détails](docs/OVERVIEW.md) | Différences entre outils, notes d’installation, configuration Slack/Discord, installations directes |
| [Site web : choisir selon la tâche](https://soulsteads.github.io/soulsteads/) | Trouvez l’outil adapté à ce que vous souhaitez faire |
| [Catalogue des releases](RELEASES.md) | Versions, téléchargements, prérequis d’installation et désinstallation |
| [Architecture](docs/ARCHITECTURE.md) | Comment les composants sont reliés |
| [Objectif de prise en charge réseau native](docs/NETWORKING.md) | Exigences de qualification des releases pour localhost, LAN, Tailscale et Headscale ; il ne s’agit pas d’une prise en charge déjà publiée |
| [Organisation de la configuration](docs/CONFIGURATION-LAYOUT.md) | Chemins de configuration et d’installation visés ; périmètre et valeurs par défaut |
| [Maintenir ce catalogue](MAINTAIN.md) | Site web et catalogue public de produits |

<a name="release-setup-guides"></a>
### Guides de configuration par release

<!-- readme-start-here -->
## Commencez ici

Essayez l’une de ces tâches avec un guide correspondant à la release.

<a name="create-a-local-workboard"></a>
### Créer un tableau de travail local

Installez un Workboard précompilé, créez une tâche d’exemple et affichez-la dans votre navigateur. SQLite est intégré ; pas besoin de modèle, de serveur de base de données ni de checkout du dépôt.

- [Installer Workboard depuis une release native](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.5.0/docs/native-releases.md)

<a name="chat-with-your-agent"></a>
### Échanger avec votre agent

Conservez le harness d’agent que vous utilisez déjà. Choisissez un guide de configuration :

- [Configuration de Telegram](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SETUP.md#telegram) — Configuration guidée sous Linux ou macOS pour Claude Code ou Codex.
- [Configuration de Mattermost](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATTERMOST.md) — Configuration manuelle sous Linux avec un bot dédié.
- [Configuration de Matrix](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATRIX.md) — Configuration manuelle sous Linux dans un salon non chiffré.
- [Configuration de Slack](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SLACK.md) — Configuration manuelle avec une application Slack dédiée utilisant Socket Mode.
- [Configuration de Discord](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/DISCORD.md) — Configuration manuelle avec un bot Discord dédié et Message Content Intent.

<a name="run-your-first-forge-workflow"></a>
### Exécuter votre premier workflow Forge

Choisissez un paquet natif précompilé ou compilez le code source pour suivre le workflow d’exemple. Utilisez une base de données PostgreSQL dédiée, et non une base de production. Aucun modèle ni harness d’agent n’est nécessaire.

- [Installer un paquet Forge précompilé](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#release-packages)
- [Compiler Forge à partir du code source et exécuter le workflow d’exemple](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#manual-setup-from-source)

<a name="preview-a-hermes-import"></a>
### Prévisualiser un import Hermes

Utilisez Agent Home pour examiner un import Hermes en lecture seule. Aucun fichier source n’est modifié.

- [Guide d’importation Hermes](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.4.0/docs/hermes-import.md)

<!-- end-readme-start-here -->

[Imprimer un plan de configuration](docs/OVERVIEW.md#print-a-setup-plan) · [Configurer avec un agent](docs/OVERVIEW.md#set-up-with-an-agent)

<a name="latest-releases"></a>
## Dernières releases

<!-- readme-releases -->
|  | Produit | Version |
|---|---|---|
| <img src="docs/assets/product-marks/agent-home.png" alt="" width="28" height="28"> | [Agent Home](RELEASES.md#agent-home) | v0.4.0 |
| <img src="docs/assets/product-marks/agent-messaging.png" alt="" width="28" height="28"> | [Agent Messaging](RELEASES.md#agent-messaging) | v0.7.0 |
| <img src="docs/assets/product-marks/agent-workboard.png" alt="" width="28" height="28"> | [Agent Workboard](RELEASES.md#agent-workboard) | v0.5.0 |
| <img src="docs/assets/product-marks/model-router.png" alt="" width="28" height="28"> | [Model Router](RELEASES.md#model-router) | v0.4.0 |
| <img src="docs/assets/product-marks/agent-forge.png" alt="" width="28" height="28"> | [Agent Forge](RELEASES.md#agent-forge) | v0.4.0 |
| <img src="docs/assets/product-marks/agent-skillstore.png" alt="" width="28" height="28"> | [Agent Skillstore](RELEASES.md#agent-skillstore) | v0.3.0 |
| <img src="docs/assets/product-marks/agent-manager.png" alt="" width="28" height="28"> | [Agent Manager](RELEASES.md#agent-manager) | v0.2.0 |
| <img src="docs/assets/product-marks/agent-harness.png" alt="" width="28" height="28"> | [Agent Harness](RELEASES.md#agent-harness) | v0.3.0 |
| <img src="docs/assets/product-marks/agent-gateway.png" alt="" width="28" height="28"> | [Agent Gateway](RELEASES.md#agent-gateway) | v0.3.1 |

Consultez le [catalogue des releases](RELEASES.md) pour les téléchargements, les sommes de contrôle et les guides de configuration correspondants.
<!-- end-readme-releases -->

<!-- Soulsteads project concept and direction: Scott Glover (scottgl@gmail.com). -->

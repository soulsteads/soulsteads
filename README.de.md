<div align="center">

# Soulsteads

🌐 [English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Bahasa Indonesia](README.id.md) · [Русский](README.ru.md) · [Français](README.fr.md)

![Soulsteads — Wähle die Tools, die du brauchst.](assets/masthead.svg)

**Gib deinem Team von KI-Agenten einen Arbeitsplatz.**

[Tool auswählen](#what-you-can-do) · [Erste Schritte](#try-it) · [Details](docs/OVERVIEW.md) · [Anleitungen](#guides) · [Architektur](docs/ARCHITECTURE.md)

[![Lizenz: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![GitHub Actions-Prüfungen](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml)

</div>

Dies ist die deutsche Übersetzung der [englischen README](README.md), die maßgeblich bleibt.

<!-- English source: README.md at e558bd50d23ef9c8195ba8409c1662589a08b683 (blob 396e9c67cc2123fcd032a3012e1a8b3715e0364f). -->

Ein Agent behebt einen Fehler. Ein anderer prüft das Ergebnis. Du siehst, wer den nächsten Schritt übernimmt und wo ihr morgen weitermachen könnt. Soulsteads bietet selbst gehostete Open-Source-Infrastruktur für gemeinsame Arbeit. Behalte deine bisherigen Agenten oder führe eigene mit Agent Harness aus. Beginne mit einem Tool und ergänze weitere, wenn du sie brauchst.

**Beginne hier. Wähle eine Option:**

| Wenn du Folgendes möchtest … | Beginne mit |
|---|---|
| Eine private Web-Konsole, um den Ausführungsort von Agenten zu sehen und Maschinen und Dienste zu verwalten | [Agent Manager installieren](#install-agent-manager) |
| Mit einem vorhandenen Coding-Agenten über den Browser oder eine Chat-App sprechen | [Agent Messaging installieren](#install-agent-messaging) |
| Ein gemeinsames Aufgabenboard ohne Modellkonto oder separate Datenbank | [Ein lokales Workboard ausprobieren](#create-a-local-workboard) |
| Ein bestimmtes, bereits ausgewähltes Tool | [Direkt installieren](docs/OVERVIEW.md#install-other-products-directly) |

https://github.com/user-attachments/assets/e30302ce-2081-4378-b44b-42ccc40e52e7

<a name="what-you-can-do"></a>
## Was du damit tun kannst

<a name="tools-at-a-glance"></a>

<!-- readme-lineup -->
|  | Tool | Funktion |
|---|---|---|
| <img src="docs/assets/product-marks/agent-home.png" alt="" width="28" height="28"> | [Agent Home](https://github.com/soulsteads/soulsteads-agent-home) | Speichere Anweisungen, Skills und Einstellungen deines Agenten in Dateien, die du selbst kontrollierst. |
| <img src="docs/assets/product-marks/agent-messaging.png" alt="" width="28" height="28"> | [Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging) | Sprich mit deinem vorhandenen Coding-Agenten über eine unterstützte Chat-App oder deinen Browser. |
| <img src="docs/assets/product-marks/agent-workboard.png" alt="" width="28" height="28"> | [Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard) | Gib deinen Agenten ein gemeinsames Board, auf dem sie Aufgaben übernehmen und Fortschritte verfolgen. |
| <img src="docs/assets/product-marks/model-router.png" alt="" width="28" height="28"> | [Model Router](https://github.com/soulsteads/soulsteads-model-router) | Biete kompatiblen Anwendungen eine zentrale Adresse für die Modellserver, die du bereits betreibst. |
| <img src="docs/assets/product-marks/agent-forge.png" alt="" width="28" height="28"> | [Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge) | Plane Workflows und sieh nach, was bei jedem Schritt passiert ist. |
| <img src="docs/assets/product-marks/agent-skillstore.png" alt="" width="28" height="28"> | [Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore) | Prüfe, installiere und setze Versionen von Agenten-Skills zurück. |
| <img src="docs/assets/product-marks/agent-manager.png" alt="" width="28" height="28"> | [Agent Manager](https://github.com/soulsteads/soulsteads-agent-manager) | Sieh, wo deine Agenten laufen, und verwalte registrierte Profile über eine private Konsole. |
| <img src="docs/assets/product-marks/agent-harness.png" alt="" width="28" height="28"> | [Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness) | Verbinde ein Modell, wähle seine Tools aus und setze Sitzungen aus einem lokalen Protokoll fort. |
| <img src="docs/assets/product-marks/agent-gateway.png" alt="" width="28" height="28"> | [Agent Gateway](https://github.com/soulsteads/soulsteads-agent-gateway) | Ermögliche isolierten Agenten genehmigte externe Operationen, ohne ihnen Anbieter-Zugangsdaten zu geben. |
<!-- end-readme-lineup -->

Der [Release-Katalog](RELEASES.md) enthält aktuelle Versionen, Plattformen und die passenden Anleitungen. Er umfasst auch die [ACP CLI, Agent Computer und die Entwickler-Testkomponenten von Chat Connector](RELEASES.md#additional-downloads).

<a name="how-the-tools-fit-together"></a>
## Wie die Tools zusammenpassen

[![Behalte die Laufzeitumgebung deiner Agenten bei oder probiere Agent Harness aus. Ergänze Home und Skillstore für die Einrichtung, Messaging und Workboard für den Arbeitsalltag oder Model Router und Gateway für Modellanfragen und externe Aktionen. Forge kann Workflows separat ausführen.](docs/assets/agent-connections.svg)](docs/assets/agent-connections.svg)

| Frage | Antwort |
|---|---|
| Mit einem Agenten sprechen oder ihn ausführen? | **Messaging** bringt deinen Agenten in den Chat. **Harness** führt die Sitzungen selbst aus. |
| Einen einzelnen Agenten einrichten oder Skills gemeinsam nutzen? | **Home** speichert die Konfiguration in Dateien, die du kontrollierst. **Skillstore** prüft und veröffentlicht Skill-Versionen. |
| Arbeit verfolgen oder automatisch ausführen? | **Workboard** verwaltet Aufgaben und Fortschritt. **Forge** führt wiederholbare Workflows aus. |
| Modellanfragen routen oder externe Aktionen steuern? | **Model Router** leitet Inferenzanfragen weiter. **Gateway** steuert Operationen in externen Diensten. |

[Unterschiede im Detail](docs/OVERVIEW.md#how-the-tools-fit-together) · [Architekturleitfaden](docs/ARCHITECTURE.md)

<a name="try-it"></a>
## Ausprobieren

<a name="install-agent-manager"></a>
### Agent Manager installieren

Unter [unterstütztem Linux oder macOS](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install), in deiner eigenen Anmeldesitzung:

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh | bash
```

Öffne die ausgegebene lokale Adresse und melde dich mit der genannten Schlüsseldatei an. Öffne in der installierten Version v0.2.0 **Machines** und bestätige **local → console**. Damit prüfst du den Manager-Dienst, nicht einen registrierten Agenten.
[Installationshinweise](docs/OVERVIEW.md#agent-manager)

<a name="install-agent-messaging"></a>
### Agent Messaging installieren

Nachdem du deinen Coding-Agenten installiert und dich dort angemeldet hast: Der Installer unterstützt Linux (x86-64 und ARM64, glibc 2.39+) sowie macOS (Intel und Apple Silicon). [Voraussetzungen](https://github.com/soulsteads/soulsteads-agent-messaging#get-started)

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-messaging/main/install.sh | bash
```

Öffne die ausgegebene Adresse, verwende die genannte Schlüsseldatei für den Workspace und sende deinem Agenten eine Nachricht.
[Installationshinweise](docs/OVERVIEW.md#agent-messaging) · [Slack oder Discord verbinden](docs/OVERVIEW.md#connect-slack-or-discord)

<a name="install-other-products-directly"></a>
Du musst Manager oder Messaging nicht zuerst installieren — [installiere jedes andere Produkt direkt](docs/OVERVIEW.md#install-other-products-directly).

<a name="guides"></a>
## Anleitungen

<a name="released-on-github"></a>
<a name="maintain-this-lineup"></a>
<a name="start-here"></a>

| Anleitung | Inhalt |
|---|---|
| [Übersicht und Details](docs/OVERVIEW.md) | Unterschiede der Tools, Installationshinweise, Slack-/Discord-Einrichtung und direkte Installation |
| [Website: nach Aufgabe auswählen](https://soulsteads.github.io/soulsteads/) | Finde das Tool, das zu deiner Aufgabe passt |
| [Release-Katalog](RELEASES.md) | Versionen, Downloads, Installationsanforderungen und Deinstallation |
| [Architektur](docs/ARCHITECTURE.md) | Wie die Komponenten verbunden sind |
| [Ziel für native Netzwerkunterstützung](docs/NETWORKING.md) | Release-Qualifikationsanforderungen für localhost, LAN, Tailscale und Headscale, keine Aussage über bereits veröffentlichte Unterstützung |
| [Konfigurationslayout](docs/CONFIGURATION-LAYOUT.md) | Vorgesehene Konfigurations- und Installationspfade; Installationsumfang und Standardwerte |
| [Diese Produktübersicht pflegen](MAINTAIN.md) | Website und öffentlicher Produktkatalog |

<a name="release-setup-guides"></a>
### Einrichtungsanleitungen für Releases

<!-- readme-start-here -->
## Hier beginnen

Probiere eine der folgenden Aufgaben mit einer Anleitung für das passende Release aus.

<a name="create-a-local-workboard"></a>
### Ein lokales Workboard erstellen

Installiere ein vorkompiliertes Workboard, erstelle eine Beispielaufgabe und zeige sie im Browser an. SQLite ist integriert; du brauchst weder ein Modell noch einen Datenbankserver oder einen Checkout.

- [Workboard aus einem nativen Release installieren](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.5.0/docs/native-releases.md)

<a name="chat-with-your-agent"></a>
### Mit deinem Agenten chatten

Behalte dein vorhandenes Agenten-Harness bei. Wähle eine Einrichtungsanleitung:

- [Telegram einrichten](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SETUP.md#telegram) — Geführte Einrichtung unter Linux oder macOS für Claude Code oder Codex.
- [Mattermost einrichten](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATTERMOST.md) — Manuelle Einrichtung unter Linux mit einem dedizierten Bot.
- [Matrix einrichten](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATRIX.md) — Manuelle Einrichtung unter Linux in einem unverschlüsselten Raum.
- [Slack einrichten](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SLACK.md) — Manuelle Einrichtung mit einer dedizierten Slack-App im Socket Mode.
- [Discord einrichten](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/DISCORD.md) — Manuelle Einrichtung mit einem dedizierten Discord-Bot und Message Content Intent.

<a name="run-your-first-forge-workflow"></a>
### Den ersten Forge-Workflow ausführen

Wähle ein vorkompiliertes natives Paket oder kompiliere den Quellcode, um dem Beispiel-Workflow zu folgen. Verwende eine dedizierte PostgreSQL-Datenbank, keine Produktionsdatenbank. Ein Modell oder Agenten-Harness ist nicht erforderlich.

- [Ein vorkompiliertes Forge-Paket installieren](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#release-packages)
- [Forge aus dem Quellcode bauen und den Beispiel-Workflow ausführen](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#manual-setup-from-source)

<a name="preview-a-hermes-import"></a>
### Vorschau eines Hermes-Imports

Nutze Agent Home, um einen Hermes-Import im schreibgeschützten Modus zu prüfen. Quelldateien werden nicht verändert.

- [Anleitung für den Hermes-Import](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.4.0/docs/hermes-import.md)

<!-- end-readme-start-here -->

[Einrichtungsplan ausgeben](docs/OVERVIEW.md#print-a-setup-plan) · [Mit einem Agenten einrichten](docs/OVERVIEW.md#set-up-with-an-agent)

<a name="latest-releases"></a>
## Neueste Releases

<!-- readme-releases -->
|  | Produkt | Version |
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

Der [Release-Katalog](RELEASES.md) enthält Downloads, Prüfsummen und passende Einrichtungsanleitungen.
<!-- end-readme-releases -->

<!-- Soulsteads project concept and direction: Scott Glover (scottgl@gmail.com). -->

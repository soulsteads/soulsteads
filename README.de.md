<div align="center">

# Soulsteads

🌐 [English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Bahasa Indonesia](README.id.md) · [Русский](README.ru.md) · [Français](README.fr.md)

![Soulsteads — Behalte deinen Agenten-Stack in eigener Hand](assets/masthead.svg)

**Von einem KI-Assistenten bis zum ganzen Agententeam. Nach deinen Regeln.**

[Tool auswählen](#what-you-can-do) · [Erste Schritte](#try-it) · [Details](docs/OVERVIEW.md) · [Anleitungen](#guides) · [Architektur](docs/ARCHITECTURE.md)

[![Lizenz: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![GitHub Actions-Prüfungen](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml)

</div>

Dies ist die deutsche Übersetzung der [englischen README](README.md), die maßgeblich bleibt.

<!-- English source: README.md at e558bd50d23e (blob 396e9c67cc21). -->

Soulsteads ist ein quelloffener, selbst gehosteter Werkzeugkasten für die Arbeit, die deine KI-Agenten erledigen sollen. Nutze deine vorhandenen Coding-Agenten weiter oder betreibe eigene mit Agent Harness. Erreiche sie im Chat, verfolge die Arbeit auf einem gemeinsamen Aufgabenboard, verwalte wiederverwendbare Skills und automatisiere Workflows.

**Deine Infrastruktur, deine Entscheidungen.** Führe die Werkzeuge auf deinen Rechnern aus, verbinde kompatible Modelle und kontrolliere die Zugriffsrechte deiner Agenten. Beginne mit dem Werkzeug, das dein Problem löst, und füge weitere hinzu, wenn dein Bedarf wächst.

Ein Agent behebt einen Fehler, ein anderer prüft das Ergebnis, und du siehst, was als Nächstes geschehen muss.

**Beginne hier. Wähle eine Option:**

| Wenn du Folgendes möchtest … | Beginne mit |
|---|---|
| Mit einem vorhandenen Coding-Agenten über den Browser oder eine Chat-App sprechen | [Agent Messaging installieren](#install-agent-messaging) |
| Eine private Web-Konsole, um den Ausführungsort von Agenten zu sehen und Maschinen und Dienste zu verwalten | [Agent Manager installieren](#install-agent-manager) |
| Ein gemeinsames Aufgabenboard ohne Modellkonto oder separate Datenbank | [Ein lokales Workboard ausprobieren](#create-a-local-workboard) |
| Ein bestimmtes, bereits ausgewähltes Tool | [Direkt installieren](docs/OVERVIEW.md#install-other-products-directly) |

<a name="what-you-can-do"></a>
## Was du damit tun kannst

<a name="tools-at-a-glance"></a>

<a name="latest-releases"></a>

<!-- readme-lineup -->
|  | Tool | Neueste stabile Version | Funktion |
|---|---|---|---|
| <img src="docs/assets/product-marks/agent-messaging.png" alt="" width="28" height="28"> | [Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging) | [v0.9.1](https://github.com/soulsteads/soulsteads-agent-messaging/releases/tag/v0.9.1) | Erreiche deine vorhandenen Coding-Agenten im Browser oder über unterstützte Chat-Apps, egal wo du arbeitest. |
| <img src="docs/assets/product-marks/agent-home.png" alt="" width="28" height="28"> | [Agent Home](https://github.com/soulsteads/soulsteads-agent-home) | [v0.4.2](https://github.com/soulsteads/soulsteads-agent-home/releases/tag/v0.4.2) | Behalte die portable Identität, Anweisungen und Skills deines Agenten sowie deren Versionsverlauf unter deiner Kontrolle. |
| <img src="docs/assets/product-marks/agent-workboard.png" alt="" width="28" height="28"> | [Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard) | [v0.5.0](https://github.com/soulsteads/soulsteads-agent-workboard/releases/tag/v0.5.0) | Gib Agenten ein gemeinsames Aufgabenboard mit Abhängigkeiten, klaren Zuständigkeiten und nachvollziehbarem Fortschritt. |
| <img src="docs/assets/product-marks/model-router.png" alt="" width="28" height="28"> | [Model Router](https://github.com/soulsteads/soulsteads-model-router) | [v0.4.0](https://github.com/soulsteads/soulsteads-model-router/releases/tag/v0.4.0) | Bündle deine Modellserver hinter einem Endpunkt mit Modellauswahl, Zugriffsregeln und Kapazitätsgrenzen. |
| <img src="docs/assets/product-marks/agent-forge.png" alt="" width="28" height="28"> | [Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge) | [v0.4.0](https://github.com/soulsteads/soulsteads-agent-forge/releases/tag/v0.4.0) | Automatisiere wiederkehrende Workflows und sieh jede Ausführung, jeden Schritt und jeden Fehler. |
| <img src="docs/assets/product-marks/agent-skillstore.png" alt="" width="28" height="28"> | [Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore) | [v0.3.0](https://github.com/soulsteads/soulsteads-agent-skillstore/releases/tag/v0.3.0) | Prüfe und versioniere Agenten-Skills projektübergreifend. Installiere Updates und kehre sicher zu früheren Versionen zurück. |
| <img src="docs/assets/product-marks/agent-manager.png" alt="" width="28" height="28"> | [Agent Manager](https://github.com/soulsteads/soulsteads-agent-manager) | [v0.2.0](https://github.com/soulsteads/soulsteads-agent-manager/releases/tag/v0.2.0) | Verwalte registrierte Agenten auf verschiedenen Rechnern in einer privaten Konsole, mit vom Host gesteuerten Berechtigungen. |
| <img src="docs/assets/product-marks/agent-harness.png" alt="" width="28" height="28"> | [Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness) | [v0.3.0](https://github.com/soulsteads/soulsteads-agent-harness/releases/tag/v0.3.0) | Führe eigene KI-Agenten mit Modellen und Werkzeugen deiner Wahl aus und prüfe oder setze Sitzungen fort. |
| <img src="docs/assets/product-marks/agent-gateway.png" alt="" width="28" height="28"> | [Agent Gateway](https://github.com/soulsteads/soulsteads-agent-gateway) | [v0.3.1](https://github.com/soulsteads/soulsteads-agent-gateway/releases/tag/v0.3.1) | Erlaube isolierten Agenten genehmigte externe Aktionen, ohne Zugangsdaten von Anbietern in deren Umgebungen abzulegen. |
<!-- end-readme-lineup -->

Die Tabelle zeigt nur die neuesten veröffentlichten stabilen Versionen. Der [Release-Katalog](RELEASES.md) enthält geprüfte Anleitungen und die festgelegten Downloads der Suite. Er umfasst auch die [ACP CLI, Agent Computer und die Entwickler-Testkomponenten von Chat Connector](RELEASES.md#additional-downloads).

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

<a name="install-agent-messaging"></a>
### Agent Messaging installieren

Nachdem du deinen Coding-Agenten installiert und dich dort angemeldet hast: Der Installer unterstützt Linux (x86-64 und ARM64, glibc 2.39+) sowie macOS (Intel und Apple Silicon). [Voraussetzungen](https://github.com/soulsteads/soulsteads-agent-messaging#get-started)

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-messaging/main/install.sh | bash
```

Öffne die ausgegebene Adresse, verwende die genannte Schlüsseldatei für den Workspace und sende deinem Agenten eine Nachricht.
[Installationshinweise](docs/OVERVIEW.md#agent-messaging) · [Slack oder Discord verbinden](docs/OVERVIEW.md#connect-slack-or-discord)

<a name="install-agent-manager"></a>
### Agent Manager installieren

Unter [unterstütztem Linux oder macOS](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install), in deiner eigenen Anmeldesitzung:

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh | bash
```

Öffne die ausgegebene lokale Adresse und melde dich mit der genannten Schlüsseldatei an. Öffne in der installierten Version v0.2.0 **Machines** und bestätige **local → console**. Damit prüfst du den Manager-Dienst, nicht einen registrierten Agenten.
[Installationshinweise](docs/OVERVIEW.md#agent-manager)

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

<!-- Soulsteads project concept and direction: Scott Glover (scottgl@gmail.com). -->

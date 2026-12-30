<div align="center">

# Soulsteads

🌐 [English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Bahasa Indonesia](README.id.md) · [Русский](README.ru.md) · [Français](README.fr.md)

![Soulsteads — Toma el control de tu stack de agentes](assets/masthead.svg)

**Desde un asistente de IA hasta todo un equipo de agentes. A tu manera.**

[Elige una herramienta](#what-you-can-do) · [Primeros pasos](#try-it) · [Detalles](docs/OVERVIEW.md) · [Guías](#guides) · [Arquitectura](docs/ARCHITECTURE.md)

[![Licencia: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![Comprobaciones de GitHub Actions](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml)

</div>

Esta es la traducción al español del [README en inglés](README.md), que es la versión de referencia.

<!-- English source: README.md at e558bd50d23e (blob 396e9c67cc21). -->

Soulsteads es un conjunto de herramientas de código abierto y alojamiento propio para el trabajo que quieres que realicen tus agentes de IA. Conserva los agentes de programación que ya usas o ejecuta los tuyos con Agent Harness. Comunícate con ellos por chat, sigue el trabajo en un tablero compartido, administra habilidades reutilizables y automatiza flujos de trabajo.

**Tu infraestructura, tus decisiones.** Ejecuta las herramientas en tus propias máquinas, conecta modelos compatibles y controla el acceso que concedes a tus agentes. Empieza por la herramienta que resuelve tu problema y añade otras a medida que crezcan tus necesidades.

Un agente corrige un error, otro revisa el resultado y tú ves qué falta por hacer.

**Empieza aquí. Elige una opción:**

| Si quieres… | Empieza por |
|---|---|
| Hablar con un agente de programación que ya tienes, desde tu navegador o aplicación de chat | [Instalar Agent Messaging](#install-agent-messaging) |
| Una consola web privada para ver dónde se ejecutan los agentes y gestionar máquinas y servicios | [Instalar Agent Manager](#install-agent-manager) |
| Un tablero de tareas compartido sin cuenta de modelo ni base de datos independiente | [Probar un Workboard local](#create-a-local-workboard) |
| Una herramienta específica que ya has elegido | [Instalarla directamente](docs/OVERVIEW.md#install-other-products-directly) |

<a name="what-you-can-do"></a>
## Qué puedes hacer

<a name="tools-at-a-glance"></a>

<a name="latest-releases"></a>

<!-- readme-lineup -->
|  | Herramienta | Última versión estable | Qué hace |
|---|---|---|---|
| <img src="docs/assets/product-marks/agent-messaging.png" alt="" width="28" height="28"> | [Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging) | [v0.9.1](https://github.com/soulsteads/soulsteads-agent-messaging/releases/tag/v0.9.1) | Comunícate con tus agentes de programación desde el navegador o aplicaciones de chat compatibles, estés donde estés. |
| <img src="docs/assets/product-marks/agent-home.png" alt="" width="28" height="28"> | [Agent Home](https://github.com/soulsteads/soulsteads-agent-home) | [v0.4.2](https://github.com/soulsteads/soulsteads-agent-home/releases/tag/v0.4.2) | Controla la identidad portátil, las instrucciones y las habilidades de tu agente, con su propio historial de versiones. |
| <img src="docs/assets/product-marks/agent-workboard.png" alt="" width="28" height="28"> | [Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard) | [v0.5.0](https://github.com/soulsteads/soulsteads-agent-workboard/releases/tag/v0.5.0) | Ofrece a los agentes un tablero compartido con dependencias, responsables claros y un progreso fácil de seguir. |
| <img src="docs/assets/product-marks/model-router.png" alt="" width="28" height="28"> | [Model Router](https://github.com/soulsteads/soulsteads-model-router) | [v0.4.0](https://github.com/soulsteads/soulsteads-model-router/releases/tag/v0.4.0) | Reúne tus servidores de modelos en un único punto de acceso, con selección de modelos, reglas de acceso y límites de capacidad. |
| <img src="docs/assets/product-marks/agent-forge.png" alt="" width="28" height="28"> | [Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge) | [v0.4.0](https://github.com/soulsteads/soulsteads-agent-forge/releases/tag/v0.4.0) | Automatiza flujos de trabajo recurrentes y consulta cada ejecución, paso y fallo. |
| <img src="docs/assets/product-marks/agent-skillstore.png" alt="" width="28" height="28"> | [Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore) | [v0.3.0](https://github.com/soulsteads/soulsteads-agent-skillstore/releases/tag/v0.3.0) | Revisa y gestiona las versiones de las habilidades de agentes entre proyectos; instala actualizaciones y vuelve a versiones anteriores de forma segura. |
| <img src="docs/assets/product-marks/agent-manager.png" alt="" width="28" height="28"> | [Agent Manager](https://github.com/soulsteads/soulsteads-agent-manager) | [v0.2.0](https://github.com/soulsteads/soulsteads-agent-manager/releases/tag/v0.2.0) | Administra agentes registrados en distintas máquinas desde una consola privada, con permisos controlados por el equipo anfitrión. |
| <img src="docs/assets/product-marks/agent-harness.png" alt="" width="28" height="28"> | [Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness) | [v0.3.0](https://github.com/soulsteads/soulsteads-agent-harness/releases/tag/v0.3.0) | Ejecuta tus propios agentes de IA con los modelos y herramientas que elijas, y consulta o reanuda las sesiones. |
| <img src="docs/assets/product-marks/agent-gateway.png" alt="" width="28" height="28"> | [Agent Gateway](https://github.com/soulsteads/soulsteads-agent-gateway) | [v0.3.1](https://github.com/soulsteads/soulsteads-agent-gateway/releases/tag/v0.3.1) | Permite que agentes aislados realicen acciones externas aprobadas sin introducir credenciales de proveedores en sus entornos. |
<!-- end-readme-lineup -->

La tabla solo muestra las últimas versiones estables publicadas. Consulta el [catálogo de versiones](RELEASES.md) para ver las guías verificadas y las descargas fijadas de la suite. Incluye la [CLI de ACP, Agent Computer y los recursos de prueba para desarrolladores de Chat Connector](RELEASES.md#additional-downloads).

<a name="how-the-tools-fit-together"></a>
## Cómo se complementan las herramientas

[![Conserva el entorno de ejecución de tus agentes o prueba Agent Harness. Añade Home y Skillstore para la configuración, Messaging y Workboard para el trabajo diario, o Model Router y Gateway para solicitudes a modelos y acciones externas. Forge puede ejecutar flujos de trabajo de forma independiente.](docs/assets/agent-connections.svg)](docs/assets/agent-connections.svg)

| Pregunta | Respuesta |
|---|---|
| ¿Hablar con un agente o ejecutarlo? | **Messaging** lleva tu agente al chat. **Harness** ejecuta las sesiones directamente. |
| ¿Configurar un agente o compartir habilidades? | **Home** conserva la configuración en archivos que tú controlas. **Skillstore** revisa y publica versiones de habilidades. |
| ¿Seguir el trabajo o ejecutarlo automáticamente? | **Workboard** guarda las tareas y su progreso. **Forge** ejecuta flujos de trabajo repetibles. |
| ¿Enrutar modelos o controlar acciones externas? | **Model Router** reenvía peticiones de inferencia. **Gateway** controla las operaciones de servicios externos. |

[Cómo se diferencian, en detalle](docs/OVERVIEW.md#how-the-tools-fit-together) · [Guía de arquitectura](docs/ARCHITECTURE.md)

<a name="try-it"></a>
## Pruébalo

<a name="install-agent-messaging"></a>
### Instalar Agent Messaging

Una vez que hayas instalado tu agente de programación e iniciado sesión en él: el instalador admite Linux (x86-64 y ARM64, glibc 2.39+) y macOS (Intel y Apple Silicon). [Requisitos](https://github.com/soulsteads/soulsteads-agent-messaging#get-started)

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-messaging/main/install.sh | bash
```

Abre la dirección que muestra, usa el archivo de clave del espacio de trabajo que indica y envía un mensaje a tu agente.
[Notas de instalación](docs/OVERVIEW.md#agent-messaging) · [Conectar Slack o Discord](docs/OVERVIEW.md#connect-slack-or-discord)

<a name="install-agent-manager"></a>
### Instalar Agent Manager

En [Linux o macOS compatibles](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install), desde tu propia sesión de usuario:

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh | bash
```

Abre la dirección local que muestra el instalador e inicia sesión con el archivo de clave que indica. En la versión v0.2.0 instalada, abre **Machines** y confirma **local → console**. Esto verifica el servicio Manager, no un agente registrado.
[Notas de instalación](docs/OVERVIEW.md#agent-manager)

<a name="install-other-products-directly"></a>
No necesitas instalar Manager ni Messaging primero: [instala cualquier otro producto directamente](docs/OVERVIEW.md#install-other-products-directly).

<a name="guides"></a>
## Guías

<a name="released-on-github"></a>
<a name="maintain-this-lineup"></a>
<a name="start-here"></a>

| Guía | Qué abarca |
|---|---|
| [Descripción general y detalles](docs/OVERVIEW.md) | Diferencias entre herramientas, notas de instalación, configuración de Slack/Discord e instalaciones directas |
| [Sitio web: elegir por tarea](https://soulsteads.github.io/soulsteads/) | Encuentra la herramienta que se adapte a lo que quieres hacer |
| [Catálogo de versiones](RELEASES.md) | Versiones, descargas, requisitos de instalación y desinstalación |
| [Arquitectura](docs/ARCHITECTURE.md) | Cómo se conectan las piezas |
| [Objetivo de redes nativas](docs/NETWORKING.md) | Requisitos de validación para publicar soporte de localhost, LAN, Tailscale y Headscale; no implica que ese soporte ya se haya publicado |
| [Estructura de configuración](docs/CONFIGURATION-LAYOUT.md) | Rutas objetivo de configuración e instalación; alcance y valores predeterminados de instalación |
| [Mantener este catálogo](MAINTAIN.md) | Sitio web y catálogo público de productos |

<a name="release-setup-guides"></a>
### Guías de configuración por versión

<!-- readme-start-here -->
## Empieza aquí

Prueba una de estas tareas con la guía de la versión correspondiente.

<a name="chat-with-your-agent"></a>
### Hablar con tu agente

Conserva el harness de agente que ya utilizas. Elige una guía de configuración:

- [Configuración de Telegram](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SETUP.md#telegram) — Configuración guiada en Linux o macOS para Claude Code o Codex.
- [Configuración de Mattermost](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATTERMOST.md) — Configuración manual en Linux con un bot dedicado.
- [Configuración de Matrix](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATRIX.md) — Configuración manual en Linux en una sala sin cifrado.
- [Configuración de Slack](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SLACK.md) — Configuración manual con una aplicación Slack dedicada que utiliza Socket Mode.
- [Configuración de Discord](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/DISCORD.md) — Configuración manual con un bot Discord dedicado y Message Content Intent.

<a name="create-a-local-workboard"></a>
### Crear un tablero de trabajo local

Instala un Workboard precompilado, crea una tarea de ejemplo y mírala en tu navegador. Incluye SQLite; no necesitas un modelo, un servidor de bases de datos ni clonar el repositorio.

- [Instalar Workboard desde una versión nativa](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.5.0/docs/native-releases.md)

<a name="run-your-first-forge-workflow"></a>
### Ejecutar tu primer flujo de Forge

Elige un paquete nativo precompilado o compila desde el código fuente para seguir el flujo de ejemplo. Utiliza una base de datos PostgreSQL dedicada, no la de producción. No necesitas modelo ni harness de agente.

- [Instalar un paquete precompilado de Forge](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#release-packages)
- [Compilar Forge desde el código fuente y ejecutar el flujo de ejemplo](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#manual-setup-from-source)

<a name="preview-a-hermes-import"></a>
### Previsualizar una importación de Hermes

Usa Agent Home para revisar una importación de Hermes en modo de solo lectura. No se cambia ningún archivo del origen.

- [Guía de importación de Hermes](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.4.0/docs/hermes-import.md)

<!-- end-readme-start-here -->

[Imprimir un plan de configuración](docs/OVERVIEW.md#print-a-setup-plan) · [Configurar con un agente](docs/OVERVIEW.md#set-up-with-an-agent)

<!-- Soulsteads project concept and direction: Scott Glover (scottgl@gmail.com). -->

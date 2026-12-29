<div align="center">

# Soulsteads

🌐 [English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Bahasa Indonesia](README.id.md) · [Русский](README.ru.md) · [Français](README.fr.md)

![Soulsteads — Elige las herramientas que necesitas.](assets/masthead.svg)

**Da a tu equipo de agentes de IA un lugar donde trabajar.**

[Elige una herramienta](#what-you-can-do) · [Primeros pasos](#try-it) · [Detalles](docs/OVERVIEW.md) · [Guías](#guides) · [Arquitectura](docs/ARCHITECTURE.md)

[![Licencia: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![Comprobaciones de GitHub Actions](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml)

</div>

Esta es la traducción al español del [README en inglés](README.md), que es la versión de referencia.

<!-- English source: README.md at e558bd50d23ef9c8195ba8409c1662589a08b683 (blob 396e9c67cc2123fcd032a3012e1a8b3715e0364f). -->

Un agente corrige un error. Otro comprueba el resultado. Tú ves quién se encarga del siguiente paso y desde dónde continuar mañana. Soulsteads es infraestructura de código abierto y autohospedada para el trabajo compartido. Conserva los agentes que ya utilizas o ejecuta los tuyos con Agent Harness. Empieza con una herramienta y añade otras cuando las necesites.

**Empieza aquí. Elige una opción:**

| Si quieres… | Empieza por |
|---|---|
| Una consola web privada para ver dónde se ejecutan los agentes y gestionar máquinas y servicios | [Instalar Agent Manager](#install-agent-manager) |
| Hablar con un agente de programación que ya tienes, desde tu navegador o aplicación de chat | [Instalar Agent Messaging](#install-agent-messaging) |
| Un tablero de tareas compartido sin cuenta de modelo ni base de datos independiente | [Probar un Workboard local](#create-a-local-workboard) |
| Una herramienta específica que ya has elegido | [Instalarla directamente](docs/OVERVIEW.md#install-other-products-directly) |

https://github.com/user-attachments/assets/e30302ce-2081-4378-b44b-42ccc40e52e7

<a name="what-you-can-do"></a>
## Qué puedes hacer

<a name="tools-at-a-glance"></a>

<!-- readme-lineup -->
|  | Herramienta | Qué hace |
|---|---|---|
| <img src="docs/assets/product-marks/agent-home.png" alt="" width="28" height="28"> | [Agent Home](https://github.com/soulsteads/soulsteads-agent-home) | Conserva las instrucciones, habilidades y ajustes de tu agente en archivos que tú controlas. |
| <img src="docs/assets/product-marks/agent-messaging.png" alt="" width="28" height="28"> | [Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging) | Habla con tu agente de programación existente desde una aplicación de chat compatible o tu navegador. |
| <img src="docs/assets/product-marks/agent-workboard.png" alt="" width="28" height="28"> | [Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard) | Da a tus agentes un tablero común para tomar tareas y seguir su progreso. |
| <img src="docs/assets/product-marks/model-router.png" alt="" width="28" height="28"> | [Model Router](https://github.com/soulsteads/soulsteads-model-router) | Proporciona a las aplicaciones compatibles una sola dirección para los servidores de modelos que ya utilizas. |
| <img src="docs/assets/product-marks/agent-forge.png" alt="" width="28" height="28"> | [Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge) | Programa flujos de trabajo y consulta lo que ocurrió en cada paso. |
| <img src="docs/assets/product-marks/agent-skillstore.png" alt="" width="28" height="28"> | [Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore) | Revisa, instala y restaura versiones anteriores de las habilidades de agentes. |
| <img src="docs/assets/product-marks/agent-manager.png" alt="" width="28" height="28"> | [Agent Manager](https://github.com/soulsteads/soulsteads-agent-manager) | Consulta dónde se ejecutan tus agentes y gestiona los perfiles registrados desde una consola privada. |
| <img src="docs/assets/product-marks/agent-harness.png" alt="" width="28" height="28"> | [Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness) | Conecta un modelo, selecciona sus herramientas y reanuda sesiones desde un registro local. |
| <img src="docs/assets/product-marks/agent-gateway.png" alt="" width="28" height="28"> | [Agent Gateway](https://github.com/soulsteads/soulsteads-agent-gateway) | Permite que agentes aislados utilicen operaciones externas aprobadas sin poseer credenciales del proveedor. |
<!-- end-readme-lineup -->

Consulta el [catálogo de versiones](RELEASES.md) para conocer las versiones vigentes, plataformas y guías correspondientes. Incluye la [CLI de ACP, Agent Computer y los recursos de prueba para desarrolladores de Chat Connector](RELEASES.md#additional-downloads).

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

<a name="install-agent-manager"></a>
### Instalar Agent Manager

En [Linux o macOS compatibles](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install), desde tu propia sesión de usuario:

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh | bash
```

Abre la dirección local que muestra el instalador e inicia sesión con el archivo de clave que indica. En la versión v0.2.0 instalada, abre **Machines** y confirma **local → console**. Esto verifica el servicio Manager, no un agente registrado.
[Notas de instalación](docs/OVERVIEW.md#agent-manager)

<a name="install-agent-messaging"></a>
### Instalar Agent Messaging

Una vez que hayas instalado tu agente de programación e iniciado sesión en él: el instalador admite Linux (x86-64 y ARM64, glibc 2.39+) y macOS (Intel y Apple Silicon). [Requisitos](https://github.com/soulsteads/soulsteads-agent-messaging#get-started)

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-messaging/main/install.sh | bash
```

Abre la dirección que muestra, usa el archivo de clave del espacio de trabajo que indica y envía un mensaje a tu agente.
[Notas de instalación](docs/OVERVIEW.md#agent-messaging) · [Conectar Slack o Discord](docs/OVERVIEW.md#connect-slack-or-discord)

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

<a name="create-a-local-workboard"></a>
### Crear un tablero de trabajo local

Instala un Workboard precompilado, crea una tarea de ejemplo y mírala en tu navegador. Incluye SQLite; no necesitas un modelo, un servidor de bases de datos ni clonar el repositorio.

- [Instalar Workboard desde una versión nativa](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.5.0/docs/native-releases.md)

<a name="chat-with-your-agent"></a>
### Hablar con tu agente

Conserva el harness de agente que ya utilizas. Elige una guía de configuración:

- [Configuración de Telegram](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SETUP.md#telegram) — Configuración guiada en Linux o macOS para Claude Code o Codex.
- [Configuración de Mattermost](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATTERMOST.md) — Configuración manual en Linux con un bot dedicado.
- [Configuración de Matrix](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATRIX.md) — Configuración manual en Linux en una sala sin cifrado.
- [Configuración de Slack](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SLACK.md) — Configuración manual con una aplicación Slack dedicada que utiliza Socket Mode.
- [Configuración de Discord](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/DISCORD.md) — Configuración manual con un bot Discord dedicado y Message Content Intent.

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

<a name="latest-releases"></a>
## Últimas versiones

<!-- readme-releases -->
|  | Producto | Versión |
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

Consulta el [catálogo de versiones](RELEASES.md) para las descargas, sumas de comprobación y guías de configuración correspondientes.
<!-- end-readme-releases -->

<!-- Soulsteads project concept and direction: Scott Glover (scottgl@gmail.com). -->

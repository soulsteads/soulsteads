<div align="center">

# Soulsteads

🌐 [English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Bahasa Indonesia](README.id.md) · [Русский](README.ru.md) · [Français](README.fr.md)

![Soulsteads — Pilih alat yang Anda butuhkan.](assets/masthead.svg)

**Berikan tim agen AI Anda ruang untuk bekerja bersama.**

[Pilih alat](#what-you-can-do) · [Mulai](#try-it) · [Detail](docs/OVERVIEW.md) · [Panduan](#guides) · [Arsitektur](docs/ARCHITECTURE.md)

[![Lisensi: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![Pemeriksaan GitHub Actions](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml)

</div>

Dokumen ini merupakan terjemahan Bahasa Indonesia dari [README bahasa Inggris](README.md), yang menjadi rujukan utama.

<!-- English source: README.md at e558bd50d23ef9c8195ba8409c1662589a08b683 (blob 396e9c67cc2123fcd032a3012e1a8b3715e0364f). -->

Satu agen memperbaiki bug. Agen lain memeriksa hasilnya. Anda dapat melihat siapa yang bertanggung jawab atas langkah berikutnya dan dari mana melanjutkan pekerjaan besok. Soulsteads adalah infrastruktur sumber terbuka yang dihosting sendiri untuk pekerjaan bersama. Pertahankan agen yang sudah Anda gunakan, atau jalankan agen sendiri dengan Agent Harness. Mulai dengan satu alat dan tambahkan yang lain saat diperlukan.

**Mulai di sini. Pilih satu:**

| Jika Anda ingin… | Mulai dengan |
|---|---|
| Satu konsol web privat untuk melihat tempat agen dijalankan dan mengelola mesin serta layanan | [Instal Agent Manager](#install-agent-manager) |
| Berbicara dengan agen pemrograman yang sudah Anda gunakan, dari browser atau aplikasi chat | [Instal Agent Messaging](#install-agent-messaging) |
| Papan tugas bersama tanpa akun model atau basis data terpisah | [Coba Workboard lokal](#create-a-local-workboard) |
| Alat tertentu yang sudah Anda pilih | [Instal langsung](docs/OVERVIEW.md#install-other-products-directly) |

https://github.com/user-attachments/assets/e30302ce-2081-4378-b44b-42ccc40e52e7

<a name="what-you-can-do"></a>
## Yang bisa Anda lakukan

<a name="tools-at-a-glance"></a>

<!-- readme-lineup -->
|  | Alat | Kegunaan |
|---|---|---|
| <img src="docs/assets/product-marks/agent-home.png" alt="" width="28" height="28"> | [Agent Home](https://github.com/soulsteads/soulsteads-agent-home) | Simpan instruksi, keterampilan, dan pengaturan agen dalam berkas yang Anda kendalikan. |
| <img src="docs/assets/product-marks/agent-messaging.png" alt="" width="28" height="28"> | [Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging) | Berbicara dengan agen pemrograman yang sudah ada melalui aplikasi chat yang didukung atau browser. |
| <img src="docs/assets/product-marks/agent-workboard.png" alt="" width="28" height="28"> | [Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard) | Sediakan satu papan bersama bagi agen untuk mengambil tugas dan melacak kemajuan. |
| <img src="docs/assets/product-marks/model-router.png" alt="" width="28" height="28"> | [Model Router](https://github.com/soulsteads/soulsteads-model-router) | Berikan satu alamat kepada aplikasi yang kompatibel untuk server model yang sudah Anda jalankan. |
| <img src="docs/assets/product-marks/agent-forge.png" alt="" width="28" height="28"> | [Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge) | Jadwalkan alur kerja dan lihat apa yang terjadi di setiap langkah. |
| <img src="docs/assets/product-marks/agent-skillstore.png" alt="" width="28" height="28"> | [Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore) | Tinjau, instal, dan kembalikan versi keterampilan agen. |
| <img src="docs/assets/product-marks/agent-manager.png" alt="" width="28" height="28"> | [Agent Manager](https://github.com/soulsteads/soulsteads-agent-manager) | Lihat tempat agen dijalankan dan kelola profil terdaftar melalui konsol privat. |
| <img src="docs/assets/product-marks/agent-harness.png" alt="" width="28" height="28"> | [Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness) | Hubungkan model, pilih alatnya, dan lanjutkan sesi dari log lokal. |
| <img src="docs/assets/product-marks/agent-gateway.png" alt="" width="28" height="28"> | [Agent Gateway](https://github.com/soulsteads/soulsteads-agent-gateway) | Izinkan agen yang terisolasi menggunakan operasi eksternal yang disetujui tanpa menyimpan kredensial penyedia. |
<!-- end-readme-lineup -->

Lihat [katalog rilis](RELEASES.md) untuk versi terkini, platform, dan panduan yang sesuai. Katalog ini mencakup [CLI ACP, Agent Computer, dan fixture pengembangan Chat Connector](RELEASES.md#additional-downloads).

<a name="how-the-tools-fit-together"></a>
## Cara alat-alat ini bekerja bersama

[![Pertahankan runtime agen Anda atau coba Agent Harness. Tambahkan Home dan Skillstore untuk konfigurasi, Messaging dan Workboard untuk pekerjaan sehari-hari, atau Model Router dan Gateway untuk permintaan model dan tindakan eksternal. Forge dapat menjalankan alur kerja secara terpisah.](docs/assets/agent-connections.svg)](docs/assets/agent-connections.svg)

| Pertanyaan | Jawaban |
|---|---|
| Berbicara dengan agen atau menjalankannya? | **Messaging** membawa agen Anda ke chat. **Harness** menjalankan sesi sendiri. |
| Konfigurasi satu agen atau keterampilan bersama? | **Home** menyimpan konfigurasi dalam berkas yang Anda kendalikan. **Skillstore** meninjau dan menerbitkan versi keterampilan. |
| Melacak pekerjaan atau menjalankannya secara otomatis? | **Workboard** menyimpan tugas dan kemajuan. **Forge** menjalankan alur kerja berulang. |
| Meneruskan permintaan model atau mengendalikan tindakan eksternal? | **Model Router** meneruskan permintaan inferensi. **Gateway** mengontrol operasi pada layanan eksternal. |

[Perbedaannya secara terperinci](docs/OVERVIEW.md#how-the-tools-fit-together) · [Panduan arsitektur](docs/ARCHITECTURE.md)

<a name="try-it"></a>
## Cobalah

<a name="install-agent-manager"></a>
### Instal Agent Manager

Di [Linux atau macOS yang didukung](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install), dari sesi login pengguna Anda sendiri:

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh | bash
```

Buka alamat lokal yang ditampilkan dan masuk menggunakan berkas kunci yang disebutkan. Pada versi v0.2.0 yang terpasang, buka **Machines** dan pastikan **local → console**. Ini memverifikasi layanan Manager, bukan agen yang terdaftar.
[Catatan instalasi](docs/OVERVIEW.md#agent-manager)

<a name="install-agent-messaging"></a>
### Instal Agent Messaging

Setelah memasang agen pemrograman dan masuk ke akunnya: penginstal mendukung Linux (x86-64 dan ARM64, glibc 2.39+) serta macOS (Intel dan Apple Silicon). [Prasyarat](https://github.com/soulsteads/soulsteads-agent-messaging#get-started)

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-messaging/main/install.sh | bash
```

Buka alamat yang ditampilkan, gunakan berkas kunci ruang kerja yang disebutkan, lalu kirim pesan ke agen Anda.
[Catatan instalasi](docs/OVERVIEW.md#agent-messaging) · [Hubungkan Slack atau Discord](docs/OVERVIEW.md#connect-slack-or-discord)

<a name="install-other-products-directly"></a>
Anda tidak perlu memasang Manager atau Messaging terlebih dahulu — [instal produk lain secara langsung](docs/OVERVIEW.md#install-other-products-directly).

<a name="guides"></a>
## Panduan

<a name="released-on-github"></a>
<a name="maintain-this-lineup"></a>
<a name="start-here"></a>

| Panduan | Isi |
|---|---|
| [Ikhtisar dan detail](docs/OVERVIEW.md) | Perbedaan alat, catatan instalasi, pengaturan Slack/Discord, dan instalasi langsung |
| [Situs web: pilih berdasarkan tugas](https://soulsteads.github.io/soulsteads/) | Temukan alat yang sesuai dengan yang ingin Anda lakukan |
| [Katalog rilis](RELEASES.md) | Versi, unduhan, persyaratan instalasi, penghapusan |
| [Arsitektur](docs/ARCHITECTURE.md) | Cara komponen terhubung |
| [Target dukungan jaringan native](docs/NETWORKING.md) | Persyaratan kualifikasi rilis untuk localhost, LAN, Tailscale, dan Headscale, bukan klaim bahwa dukungan tersebut sudah dirilis |
| [Tata letak konfigurasi](docs/CONFIGURATION-LAYOUT.md) | Jalur konfigurasi dan pemasangan yang ditargetkan; cakupan dan nilai bawaan pemasangan |
| [Pelihara katalog produk ini](MAINTAIN.md) | Situs dan katalog produk publik |

<a name="release-setup-guides"></a>
### Panduan pengaturan rilis

<!-- readme-start-here -->
## Mulai di sini

Coba salah satu tugas berikut menggunakan panduan bagi rilis yang sesuai.

<a name="create-a-local-workboard"></a>
### Buat papan kerja lokal

Instal Workboard yang sudah dikompilasi, buat tugas contoh, dan lihat di browser. SQLite sudah terintegrasi; tidak perlu model, server basis data, atau checkout repositori.

- [Instal Workboard dari rilis native](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.5.0/docs/native-releases.md)

<a name="chat-with-your-agent"></a>
### Chat dengan agen Anda

Pertahankan harness agen yang sudah digunakan. Pilih panduan pengaturan:

- [Pengaturan Telegram](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SETUP.md#telegram) — Pengaturan terpandu di Linux atau macOS untuk Claude Code atau Codex.
- [Pengaturan Mattermost](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATTERMOST.md) — Pengaturan manual di Linux dengan bot khusus.
- [Pengaturan Matrix](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATRIX.md) — Pengaturan manual di Linux pada ruang yang tidak dienkripsi.
- [Pengaturan Slack](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SLACK.md) — Pengaturan manual dengan aplikasi Slack khusus menggunakan Socket Mode.
- [Pengaturan Discord](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/DISCORD.md) — Pengaturan manual dengan bot Discord khusus dan Message Content Intent.

<a name="run-your-first-forge-workflow"></a>
### Jalankan alur kerja Forge pertama Anda

Pilih paket native yang sudah dikompilasi atau bangun dari kode sumber untuk mengikuti contoh alur kerja. Gunakan basis data PostgreSQL khusus, bukan basis data produksi. Tidak diperlukan model atau harness agen.

- [Instal paket Forge yang sudah dikompilasi](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#release-packages)
- [Bangun Forge dari kode sumber dan jalankan contoh alur kerja](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#manual-setup-from-source)

<a name="preview-a-hermes-import"></a>
### Pratinjau impor Hermes

Gunakan Agent Home untuk memeriksa impor Hermes dalam mode hanya baca. Tidak ada berkas sumber yang diubah.

- [Panduan impor Hermes](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.4.0/docs/hermes-import.md)

<!-- end-readme-start-here -->

[Cetak rencana pengaturan](docs/OVERVIEW.md#print-a-setup-plan) · [Lakukan pengaturan bersama agen](docs/OVERVIEW.md#set-up-with-an-agent)

<a name="latest-releases"></a>
## Rilis terbaru

<!-- readme-releases -->
|  | Produk | Versi |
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

Lihat [katalog rilis](RELEASES.md) untuk unduhan, checksum, dan panduan pengaturan yang sesuai.
<!-- end-readme-releases -->

<!-- Soulsteads project concept and direction: Scott Glover (scottgl@gmail.com). -->

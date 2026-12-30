<div align="center">

# Soulsteads

🌐 [English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Bahasa Indonesia](README.id.md) · [Русский](README.ru.md) · [Français](README.fr.md)

![Soulsteads — Kendalikan stack agen Anda](assets/masthead.svg)

**Dari satu asisten AI hingga satu tim agen. Sesuai cara Anda.**

[Pilih alat](#what-you-can-do) · [Mulai](#try-it) · [Detail](docs/OVERVIEW.md) · [Panduan](#guides) · [Arsitektur](docs/ARCHITECTURE.md)

[![Lisensi: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![Pemeriksaan GitHub Actions](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml)

</div>

Dokumen ini merupakan terjemahan Bahasa Indonesia dari [README bahasa Inggris](README.md), yang menjadi rujukan utama.

<!-- English source: README.md at e558bd50d23e (blob 396e9c67cc21). -->

Soulsteads adalah seperangkat alat sumber terbuka yang dihosting sendiri untuk pekerjaan yang ingin Anda serahkan kepada agen AI. Terus gunakan agen pemrograman yang sudah Anda pakai, atau jalankan agen sendiri dengan Agent Harness. Hubungi mereka lewat chat, lacak pekerjaan di papan tugas bersama, kelola keterampilan yang dapat digunakan kembali, dan otomatiskan alur kerja.

**Infrastruktur Anda, pilihan Anda.** Jalankan alat di mesin Anda, hubungkan model yang kompatibel, dan kendalikan akses yang diberikan kepada agen. Mulailah dengan alat yang menyelesaikan masalah Anda, lalu tambahkan yang lain seiring kebutuhan berkembang.

Satu agen memperbaiki bug, agen lain meninjau hasilnya, dan Anda dapat melihat apa yang perlu dilakukan selanjutnya.

**Mulai di sini. Pilih satu:**

| Jika Anda ingin… | Mulai dengan |
|---|---|
| Berbicara dengan agen pemrograman yang sudah Anda gunakan, dari browser atau aplikasi chat | [Instal Agent Messaging](#install-agent-messaging) |
| Satu konsol web privat untuk melihat tempat agen dijalankan dan mengelola mesin serta layanan | [Instal Agent Manager](#install-agent-manager) |
| Papan tugas bersama tanpa akun model atau basis data terpisah | [Coba Workboard lokal](#create-a-local-workboard) |
| Alat tertentu yang sudah Anda pilih | [Instal langsung](docs/OVERVIEW.md#install-other-products-directly) |

<a name="what-you-can-do"></a>
## Yang bisa Anda lakukan

<a name="tools-at-a-glance"></a>

<a name="latest-releases"></a>

<!-- readme-lineup -->
|  | Alat | Rilis stabil terbaru | Kegunaan |
|---|---|---|---|
| <img src="docs/assets/product-marks/agent-messaging.png" alt="" width="28" height="28"> | [Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging) | [v0.9.1](https://github.com/soulsteads/soulsteads-agent-messaging/releases/tag/v0.9.1) | Hubungi agen pemrograman yang sudah Anda gunakan melalui browser atau aplikasi chat yang didukung, di mana pun Anda bekerja. |
| <img src="docs/assets/product-marks/agent-home.png" alt="" width="28" height="28"> | [Agent Home](https://github.com/soulsteads/soulsteads-agent-home) | [v0.4.2](https://github.com/soulsteads/soulsteads-agent-home/releases/tag/v0.4.2) | Kuasai identitas agen yang portabel, instruksi, dan keterampilannya, dengan riwayat versi yang Anda kendalikan. |
| <img src="docs/assets/product-marks/agent-workboard.png" alt="" width="28" height="28"> | [Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard) | [v0.5.0](https://github.com/soulsteads/soulsteads-agent-workboard/releases/tag/v0.5.0) | Berikan papan tugas bersama bagi agen dengan dependensi, penanggung jawab yang jelas, dan kemajuan yang dapat Anda ikuti. |
| <img src="docs/assets/product-marks/model-router.png" alt="" width="28" height="28"> | [Model Router](https://github.com/soulsteads/soulsteads-model-router) | [v0.4.0](https://github.com/soulsteads/soulsteads-model-router/releases/tag/v0.4.0) | Satukan server model Anda di balik satu endpoint, dengan pemilihan model, aturan akses, dan batas kapasitas. |
| <img src="docs/assets/product-marks/agent-forge.png" alt="" width="28" height="28"> | [Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge) | [v0.4.0](https://github.com/soulsteads/soulsteads-agent-forge/releases/tag/v0.4.0) | Otomatiskan alur kerja berulang dan lihat setiap eksekusi, langkah, serta kegagalan. |
| <img src="docs/assets/product-marks/agent-skillstore.png" alt="" width="28" height="28"> | [Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore) | [v0.3.0](https://github.com/soulsteads/soulsteads-agent-skillstore/releases/tag/v0.3.0) | Tinjau dan kelola versi keterampilan agen lintas proyek; instal pembaruan dan kembali ke versi sebelumnya dengan aman. |
| <img src="docs/assets/product-marks/agent-manager.png" alt="" width="28" height="28"> | [Agent Manager](https://github.com/soulsteads/soulsteads-agent-manager) | [v0.2.0](https://github.com/soulsteads/soulsteads-agent-manager/releases/tag/v0.2.0) | Kelola agen yang terdaftar di berbagai mesin dari satu konsol pribadi, dengan izin yang dikendalikan host. |
| <img src="docs/assets/product-marks/agent-harness.png" alt="" width="28" height="28"> | [Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness) | [v0.3.0](https://github.com/soulsteads/soulsteads-agent-harness/releases/tag/v0.3.0) | Jalankan agen AI sendiri menggunakan model dan alat pilihan Anda, lalu periksa atau lanjutkan sesi. |
| <img src="docs/assets/product-marks/agent-gateway.png" alt="" width="28" height="28"> | [Agent Gateway](https://github.com/soulsteads/soulsteads-agent-gateway) | [v0.3.1](https://github.com/soulsteads/soulsteads-agent-gateway/releases/tag/v0.3.1) | Izinkan agen terisolasi menjalankan tindakan eksternal yang disetujui tanpa memasukkan kredensial penyedia ke lingkungan mereka. |
<!-- end-readme-lineup -->

Tabel ini hanya menampilkan rilis stabil terbaru yang telah diterbitkan. Lihat [katalog rilis](RELEASES.md) untuk panduan terverifikasi dan unduhan suite dengan versi tetap. Katalog ini mencakup [CLI ACP, Agent Computer, dan fixture pengembangan Chat Connector](RELEASES.md#additional-downloads).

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

<a name="install-agent-messaging"></a>
### Instal Agent Messaging

Setelah memasang agen pemrograman dan masuk ke akunnya: penginstal mendukung Linux (x86-64 dan ARM64, glibc 2.39+) serta macOS (Intel dan Apple Silicon). [Prasyarat](https://github.com/soulsteads/soulsteads-agent-messaging#get-started)

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-messaging/main/install.sh | bash
```

Buka alamat yang ditampilkan, gunakan berkas kunci ruang kerja yang disebutkan, lalu kirim pesan ke agen Anda.
[Catatan instalasi](docs/OVERVIEW.md#agent-messaging) · [Hubungkan Slack atau Discord](docs/OVERVIEW.md#connect-slack-or-discord)

<a name="install-agent-manager"></a>
### Instal Agent Manager

Di [Linux atau macOS yang didukung](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install), dari sesi login pengguna Anda sendiri:

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh | bash
```

Buka alamat lokal yang ditampilkan dan masuk menggunakan berkas kunci yang disebutkan. Pada versi v0.2.0 yang terpasang, buka **Machines** dan pastikan **local → console**. Ini memverifikasi layanan Manager, bukan agen yang terdaftar.
[Catatan instalasi](docs/OVERVIEW.md#agent-manager)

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

<!-- Soulsteads project concept and direction: Scott Glover (scottgl@gmail.com). -->

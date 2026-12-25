# Panduan Cepat SpecFlow (Bahasa Indonesia)

> **Catatan:** Kode sumber, output CLI, file skill kanonik (`catalog/skills/`), dan antarmuka web SpecFlow tetap 100% berbahasa Inggris agar konsisten di seluruh agen AI. Halaman ini adalah panduan cepat berbahasa Indonesia untuk membantu developer Indonesia mulai menggunakan SpecFlow dalam 30 detik.
>
> - **README Utama (English):** [`README.md`](../../README.md)
> - **Live Showcase & Dokumentasi Web:** [https://specflow.alfifauzan897.workers.dev](https://specflow.alfifauzan897.workers.dev)

---

## Apa Itu SpecFlow?

**SpecFlow** adalah alur kerja (*workflow*) open-source dan **CLI offline** (`@alfifauzan/specflow`) yang membantu Anda **merencanakan proyek dengan jelas sebelum AI mulai menulis kode**.

Alih-alih langsung meminta AI coding menebak-nebak dari chat panjang, SpecFlow memandu AI menyusun dokumen spesifikasi berurutan di dalam folder `docs/specflow/` — mulai dari perencanaan fitur, struktur database, desain tampilan, pengerjaan satu tugas per langkah, audit keamanan, pengujian browser nyata, sampai checklist rilis.

Bisa dipakai langsung di:
- **Claude Code** (awalan `/`, `--target claude`)
- **OpenAI Codex CLI** (awalan `$`, `--target codex`)
- **Cursor, Windsurf, Google Antigravity, dan agen `AGENTS.md` lainnya** (awalan `@`, `--target antigravity` / `cursor` / `universal`)

---

## Quickstart 30 Detik

### 1. Inisialisasi di Repositori Git
Masuk ke folder proyek baru atau proyek yang sudah ada, lalu jalankan:

```bash
# Wizard interaktif
npx @alfifauzan/specflow init

# Atau pasang bersih untuk 1 agen saja (tanpa folder .claude/ atau .codex/ yang tidak terpakai)
npx @alfifauzan/specflow init --yes --target antigravity
```

*(Gunakan `--dry-run` untuk melihat pratinjau file tanpa menulis ke disk, atau `--yes` untuk seluruh agen sekaligus.)*

### 2. Pantau Progres Pipeline & Verifikasi Guardrails
Jalankan pemeriksaan status pipeline dan audit 8 poin yang *adapter-aware*:

```bash
npx @alfifauzan/specflow status
npx @alfifauzan/specflow doctor --strict
```

Untuk panduan pemasangan di GitHub Actions pada setiap Pull Request, lihat [Panduan GitHub Actions CI](../ci-integration.md).

### 3. Mulai Tahap 01 (Discovery) di Agen AI Anda
Panggil skill pertama sesuai agen yang Anda gunakan:

```text
Claude Code:         /deep-discover
OpenAI Codex CLI:    $deep-discover
Cursor / Universal:  @deep-discover
```

Setiap skill akan menyimpan artefak terkunci di `docs/specflow/`, menampilkan status gerbang akhir (`GATE: PASS` atau `GATE: OPEN`), dan menunjukkan perintah skill berikutnya secara semi-otomatis.

---

## Alur 8 Skill + Helper Bawaan

| Tahap | Skill | File yang Dibuat | Penjelasan Singkat |
| :--- | :--- | :--- | :--- |
| **01** | `deep-discover` | `docs/specflow/01-discovery.md` | Mengajukan pertanyaan pilihan ganda singkat untuk memperjelas ide, pengguna, skenario gagal, dan batas fitur v1 (belum menulis kode) |
| **02** | `spec-docs` | `02-prd.md`, `03-architecture.md`, `04-tasks.md`, `AGENTS.md` | Mengubah jawaban discovery menjadi spesifikasi fitur, arsitektur, daftar tugas bertahap, dan aturan proyek untuk AI |
| **03** | `db-schema` | `docs/specflow/05-db-schema.md` | Merancang tabel database, relasi, validasi, kolom uang angka bulat (bukan desimal/float), dan migrasi aman |
| **04** | `ui-system` | `docs/specflow/06-ui-system.md` | Menetapkan warna, ukuran teks, kondisi UI (normal/loading/kosong/error), dan kerapihan layar desktop/tablet/HP |
| **05** | `build-slice` | `src/` + tests + update `04-tasks.md` | Mengerjakan tepat 1 tugas belum selesai per sesi; mencentang tugas hanya jika build dan tes otomatis lulus |
| **06** | `security-audit` | `docs/specflow/07-security-report.md` | Memeriksa celah keamanan di sesi terpisah (`context: fork`), cek dependensi produksi, dan beri saran perbaikan per baris |
| **07** | `verify-qa` | `docs/specflow/08-qa-checklist.md` | Menguji semua alur pengguna yang direncanakan dan memeriksa aplikasi web langsung di browser nyata |
| **08** | `ship-release` | `CHANGELOG.md` + checklist rilis | Pemeriksaan rilis manual saja (`disable-model-invocation: true`), menyusun catatan rilis tanpa pernah auto-push |
| **`+`** | `change-spec` *(Helper Bawaan)* | Update `docs/specflow/01`–`08` + daftar tugas | Otomatis ikut terpasang saat `init`; merapikan semua dokumen, migrasi database, dan tes bila kebutuhan berubah di tengah jalan |

---

## Referensi Perintah CLI Lengkap

Flag global: `-V, --version` (menampilkan versi CLI) dan `-h, --help` (menampilkan bantuan CLI atau detail opsi per perintah lewat `npx @alfifauzan/specflow <perintah> --help`).

| Perintah | Flag | Fungsi | Exit Code |
| :--- | :--- | :--- | :--- |
| `npx @alfifauzan/specflow init` | `-y, --yes`, `-t, --target <list>`, `--agents <list>`, `--no-guardrails`, `--dry-run` | Pasang 8 core skill + `/change-spec`, merge aturan `AGENTS.md`/`CLAUDE.md`, dan guardrails keamanan | `0` OK, `1` Error, `2` Batal |
| `npx @alfifauzan/specflow add <skill>` | `-f, --force` | Pasang atau perbarui 1 skill kanonik ke folder agen yang terkonfigurasi | `0` OK, `1` ID tidak valid / konflik |
| `npx @alfifauzan/specflow list` | `--installed`, `--json` | Tampilkan katalog 8 core skill + companion, trigger agen, output, dan status instalasi | `0` OK |
| `npx @alfifauzan/specflow doctor` | `--strict`, `--json` | Jalankan 8 pemeriksaan deterministik (frontmatter, batas baris, guardrails, kualitas spec) | `0` Pass, `1` Fail (atau Warn di `--strict`) |
| `npx @alfifauzan/specflow status` | `--json` | Cek artefak `docs/specflow/01`–`08`, status `GATE: PASS/OPEN`, hitung task, & saran langkah berikut | `0` OK |
| `npx @alfifauzan/specflow override [stack]` | `-l, --list`, `--dry-run`, `-f, --force`, `--json` | Pasang preset aturan tambahan per framework ke `.specflow/overrides/` secara offline | `0` OK, `1` ID tidak valid / konflik |

### Penjelasan Detail & Contoh Pemakaian

1. **`init` — Pasang SpecFlow ke proyek**
   - `-y, --yes`: Jalankan otomatis tanpa wizard interaktif (memakai default rekomendasi).
   - `-t, --target <list>`: Pilih target agen secara spesifik (pisah koma): `claude`, `codex`, `cursor`, `antigravity`, `windsurf`, `universal`, `all`.
   - `--agents <list>`: Flag lama (`claude`, `codex`, `universal`), tidak bisa digabung dengan `--target`.
   - `--no-guardrails`: Lewati pembuatan `.claude/settings.json` dan `.codex/config.toml`.
   - `--dry-run`: Pratinjau rencana perubahan file tanpa menulis ke disk.
   ```bash
   npx @alfifauzan/specflow init
   npx @alfifauzan/specflow init --yes --target antigravity
   npx @alfifauzan/specflow init --yes --target claude,codex --dry-run
   ```

2. **`add <skill-name>` — Pasang/update 1 skill spesifik**
   - Skill valid: `deep-discover`, `spec-docs`, `db-schema`, `ui-system`, `build-slice`, `security-audit`, `verify-qa`, `ship-release`, `change-spec`.
   - `-f, --force`: Timpa file skill lokal yang sudah dimodifikasi tanpa bertanya.
   ```bash
   npx @alfifauzan/specflow add security-audit
   npx @alfifauzan/specflow add verify-qa --force
   ```

3. **`list` — Lihat katalog skill & status instalasi**
   - `--installed`: Hanya tampilkan skill yang sudah terpasang di workspace ini.
   - `--json`: Keluaran JSON terstruktur untuk script/otomasi.
   ```bash
   npx @alfifauzan/specflow list
   npx @alfifauzan/specflow list --installed --json
   ```

4. **`doctor` — Audit kesehatan & keamanan konfigurasi (8 Checks)**
   - `--strict`: Anggap semua `WARN` sebagai `FAIL` (exit code `1` — cocok untuk CI).
   - `--json`: Keluaran hasil audit dalam format JSON.
   ```bash
   npx @alfifauzan/specflow doctor
   npx @alfifauzan/specflow doctor --strict
   ```

5. **`status` — Cek progres pipeline & langkah berikutnya**
   - `--json`: Keluaran status gate `01`–`08`, jumlah task `[x]`/`[ ]`, dan perintah rekomendasi dalam JSON.
   ```bash
   npx @alfifauzan/specflow status
   npx @alfifauzan/specflow status --json
   ```

6. **`override [stack]` — Pasang preset aturan tambahan per framework (offline)**
   - Preset tersedia: `nextjs-app-router`, `laravel-inertia`, `flutter`, `go-rest-api`.
   - `-l, --list`: Menampilkan seluruh preset stack yang dibundel.
   - `--dry-run`: Pratinjau perubahan `.specflow/overrides/` tanpa menulis ke disk.
   - `-f, --force`: Timpa file override lokal yang sudah dimodifikasi.
   - `--json`: Keluaran JSON (dipakai bersama `--list`).
   ```bash
   npx @alfifauzan/specflow override --list
   npx @alfifauzan/specflow override nextjs-app-router
   npx @alfifauzan/specflow override laravel-inertia --dry-run
   ```

---

## Guardrails Keamanan & Non-Destructive Merge

SpecFlow dirancang aman secara bawaan untuk repositori yang sudah berjalan:

- **Merge Non-Destruktif (`CLAUDE.md` & `AGENTS.md`):** CLI hanya memperbarui blok di antara penanda `<!-- specflow:start -->` dan `<!-- specflow:end -->`. Aturan tim Anda di luar penanda tidak pernah disentuh.
- **Pemulihan JSON Aman:** Jika `.claude/settings.json` bermasalah secara sintaks, SpecFlow tidak menimpanya — melainkan membuat file pratinjau `.claude/settings.specflow-suggested.json`.
- **Blokir Pembacaan Secret & Traversal:** Aturan opt-in `.claude/settings.json` memblokir `Read(.env)`, `Read(.env.*)`, `Read(**/*.pem)`, dan `Read(**/*.key)`; `.codex/config.toml` menetapkan `sandbox_mode = "workspace-write"`; `specflow add` dan `specflow override` menolak path traversal (`..`, `/`, `\`).
- **Audit Terisolasi & Rilis Manual:** `security-audit` berjalan di `context: fork`, sedangkan `ship-release` dikunci dengan `disable-model-invocation: true` agar agen tidak bisa merilis tanpa perintah manusia.
- **100% Offline & Zero Telemetry:** CLI tidak melakukan panggilan jaringan saat dijalankan dan tidak mengumpulkan data telemetri apa pun.

---

## Kustomisasi per Stack (`.specflow/overrides/`)

`npx @alfifauzan/specflow init` tetap netral terhadap framework, namun otomatis mendeteksi proyek **Next.js**, **Laravel**, **Flutter**, dan **Go** untuk menyarankan preset yang sesuai. Anda bisa memasangnya langsung secara offline:

```bash
# Lihat seluruh preset stack yang dibundel
npx @alfifauzan/specflow override --list

# Pratinjau tanpa menulis file
npx @alfifauzan/specflow override nextjs-app-router --dry-run

# Pasang preset ke .specflow/overrides/
npx @alfifauzan/specflow override nextjs-app-router
```

Preset bawaan yang tersedia di [`examples/overrides/`](../../examples/overrides/README.md):
- **Next.js App Router:** [`examples/overrides/nextjs-app-router/`](../../examples/overrides/nextjs-app-router/)
- **Laravel + Blade/Inertia:** [`examples/overrides/laravel-inertia/`](../../examples/overrides/laravel-inertia/)
- **Flutter:** [`examples/overrides/flutter/`](../../examples/overrides/flutter/)
- **Go REST API:** [`examples/overrides/go-rest-api/`](../../examples/overrides/go-rest-api/)

---

## Tautan Penting

- [README Utama (English)](../../README.md)
- [Live Showcase & Dokumentasi Interaktif](https://specflow.alfifauzan897.workers.dev)
- [Contoh Output Referensi (`GATE: PASS`)](../../examples/reference-output/)
- [Panduan Kontribusi (`CONTRIBUTING.md`)](../../CONTRIBUTING.md)
- [Kebijakan Keamanan (`SECURITY.md`)](../../SECURITY.md)

# Panduan Cepat SpecFlow (Bahasa Indonesia)

> **Catatan:** Kode sumber, output CLI, file skill kanonik (`catalog/skills/`), dan antarmuka web SpecFlow tetap 100% berbahasa Inggris agar konsisten di seluruh agen AI. Halaman ini adalah panduan cepat berbahasa Indonesia untuk membantu developer Indonesia mulai menggunakan SpecFlow dalam 30 detik.
>
> - **README Utama (English):** [`README.md`](../../README.md)
> - **Live Showcase & Dokumentasi Web:** [https://specflow.alfifauzan897.workers.dev](https://specflow.alfifauzan897.workers.dev)

---

## Apa Itu SpecFlow?

**SpecFlow** adalah pipeline rekayasa perangkat lunak berbasis spesifikasi (*spec-driven*) yang berisi **8 skill inti + 1 built-in companion (`/change-spec`)** dan **CLI offline** (`@alfifauzan/specflow`).

Alih-alih membiarkan AI coding agent langsung menulis kode secara acak (*vibe coding*), SpecFlow memandu agent mengunci dokumen spesifikasi berversi di dalam `docs/specflow/` terlebih dahulu — lalu mengeksekusi pembangunan secara terukur, satu *vertical slice* per langkah, lengkap dengan audit keamanan terisolasi dan QA browser nyata berbasis bukti.

Mendukung secara natif:
- **Claude Code** (trigger `/`, `--target claude`)
- **OpenAI Codex CLI** (trigger `$`, `--target codex`)
- **Cursor, Windsurf, Google Antigravity, dan agen `AGENTS.md` universal** (trigger `@`, `--target antigravity` / `cursor` / `universal`)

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

## Pipeline 8 Skill + Built-In Companion

| Tahap | Skill | Artefak Output | Hard Gate Utama |
| :--- | :--- | :--- | :--- |
| **01** | `deep-discover` | `docs/specflow/01-discovery.md` | Wawancara pilihan ganda interaktif; dilarang menulis kode aplikasi |
| **02** | `spec-docs` | `02-prd.md`, `03-architecture.md`, `04-tasks.md`, `AGENTS.md` | Wajib memuat tabel trade-off ADR & kriteria penerimaan yang bisa diuji |
| **03** | `db-schema` | `docs/specflow/05-db-schema.md` | DDL ternormalisasi, `CHECK` constraint, mata uang integer minor-unit (bukan `FLOAT`) |
| **04** | `ui-system` | `docs/specflow/06-ui-system.md` | Token warna flat WCAG AA+, larangan anti-slop, cek responsif `1440px` / `820px` / `390px` |
| **05** | `build-slice` | `src/` + tests + update `04-tasks.md` | Ketat 1 tugas belum tercentang per eksekusi; build & unit test wajib lulus sebelum dicentang |
| **06** | `security-audit` | `docs/specflow/07-security-report.md` | Audit STRIDE-lite terisolasi (`context: fork`), `npm audit --omit=dev` (prod vs dev) & Compatibility Gate |
| **07** | `verify-qa` | `docs/specflow/08-qa-checklist.md` | Traceability 1-ke-1 + Anti Paper Compliance Live Browser Hard Gate (LAN/non-HTTPS, `@media print`, race condition) |
| **08** | `ship-release` | `CHANGELOG.md` + checklist rilis | `disable-model-invocation: true` (manual saja); blokir jika ada temuan Critical/High; tidak pernah auto-push |
| **`+`** | `change-spec` *(Built-in Companion)* | Sinkronisasi `docs/specflow/01`–`08` + Change Log + task | Otomatis ikut terpasang di `init`; menyinkronkan perubahan kebutuhan di tengah proyek beserta migrasi DB & test |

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

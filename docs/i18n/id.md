# Panduan Cepat SpecFlow (Bahasa Indonesia)

> **Catatan:** Kode sumber, output CLI, 8 file skill kanonik (`catalog/skills/`), dan antarmuka web SpecFlow tetap 100% berbahasa Inggris agar konsisten di seluruh agen AI. Halaman ini adalah panduan cepat berbahasa Indonesia untuk membantu developer Indonesia mulai menggunakan SpecFlow dalam 30 detik.
>
> - **README Utama (English):** [`README.md`](../../README.md)
> - **Live Showcase & Dokumentasi Web:** [https://specflow.alfifauzan897.workers.dev](https://specflow.alfifauzan897.workers.dev)

---

## Apa Itu SpecFlow?

**SpecFlow** adalah pipeline rekayasa perangkat lunak berbasis spesifikasi (*spec-driven*) yang berisi **8 skill kanonik** dan **CLI offline** (`@alfifauzan/specflow`).

Alih-alih membiarkan AI coding agent langsung menulis kode secara acak (*vibe coding*), SpecFlow memandu agent mengunci dokumen spesifikasi berversi di dalam `docs/specflow/` terlebih dahulu — lalu mengeksekusi pembangunan secara terukur, satu *vertical slice* per langkah, lengkap dengan audit keamanan terisolasi dan QA berbasis bukti.

Mendukung secara natif:
- **Claude Code** (trigger `/`)
- **OpenAI Codex CLI** (trigger `$`)
- **Cursor, Windsurf, Google Antigravity, dan agen `AGENTS.md` universal** (trigger `@`)

---

## Quickstart 30 Detik

### 1. Inisialisasi di Repositori Git
Masuk ke folder proyek baru atau proyek yang sudah ada, lalu jalankan:

```bash
npx @alfifauzan/specflow init
```

*(Ingin melihat daftar file yang akan dibuat tanpa menulis apa pun ke disk? Gunakan `npx @alfifauzan/specflow init --dry-run`. Untuk mode non-interaktif dengan pengaturan rekomendasi, gunakan `npx @alfifauzan/specflow init --yes`.)*

### 2. Verifikasi Kebersihan & Guardrails Keamanan
Jalankan pemeriksaan otomatis 8 poin (cocok untuk lokal maupun CI):

```bash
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

## Pipeline 8 Skill SpecFlow

| Tahap | Skill | Artefak Output | Hard Gate Utama |
| :--- | :--- | :--- | :--- |
| **01** | `deep-discover` | `docs/specflow/01-discovery.md` | Wawancara akar masalah multi-putaran; dilarang menulis kode aplikasi |
| **02** | `spec-docs` | `02-prd.md`, `03-architecture.md`, `04-tasks.md`, `AGENTS.md` | Wajib memuat tabel trade-off ADR & kriteria penerimaan yang bisa diuji |
| **03** | `db-schema` | `docs/specflow/05-db-schema.md` | DDL ternormalisasi, `CHECK` constraint, mata uang integer minor-unit (bukan `FLOAT`) |
| **04** | `ui-system` | `docs/specflow/06-ui-system.md` | Token warna flat WCAG AA+, larangan anti-slop, cek responsif `1440px` / `820px` / `390px` |
| **05** | `build-slice` | `src/` + tests + update `04-tasks.md` | Ketat 1 tugas belum tercentang per eksekusi; build & unit test wajib lulus sebelum dicentang |
| **06** | `security-audit` | `docs/specflow/07-security-report.md` | Audit STRIDE-lite terisolasi (`context: fork`) dengan lokasi `file:line` & patch konkret |
| **07** | `verify-qa` | `docs/specflow/08-qa-checklist.md` | Traceability 1-ke-1 dari setiap edge case discovery dengan hasil tes nyata |
| **08** | `ship-release` | `CHANGELOG.md` + checklist rilis | `disable-model-invocation: true` (manual saja); blokir jika ada temuan Critical/High; tidak pernah auto-push |

---

## Guardrails Keamanan & Non-Destructive Merge

SpecFlow dirancang aman secara bawaan untuk repositori yang sudah berjalan:

- **Merge Non-Destruktif (`CLAUDE.md` & `AGENTS.md`):** CLI hanya memperbarui blok di antara penanda `<!-- specflow:start -->` dan `<!-- specflow:end -->`. Aturan tim Anda di luar penanda tidak pernah disentuh.
- **Pemulihan JSON Aman:** Jika `.claude/settings.json` bermasalah secara sintaks, SpecFlow tidak menimpanya — melainkan membuat file pratinjau `.claude/settings.specflow-suggested.json`.
- **Blokir Pembacaan Secret:** Aturan opt-in `.claude/settings.json` memblokir `Read(.env)`, `Read(.env.*)`, `Read(**/*.pem)`, dan `Read(**/*.key)`, sementara `.codex/config.toml` menetapkan `sandbox_mode = "workspace-write"`.
- **Audit Terisolasi & Rilis Manual:** `security-audit` berjalan di `context: fork`, sedangkan `ship-release` dikunci dengan `disable-model-invocation: true` agar agen tidak bisa merilis tanpa perintah manusia.
- **100% Offline & Zero Telemetry:** CLI tidak melakukan panggilan jaringan saat dijalankan dan tidak mengumpulkan data telemetri apa pun.

---

## Kustomisasi per Stack (`.specflow/overrides/`)

Secara default, `npx @alfifauzan/specflow init` hanya memasang 8 skill inti yang netral terhadap framework. Jika Anda ingin menambahkan aturan khusus untuk stack tertentu tanpa mengubah skill inti atau melemahkan Hard Gates:

1. Buat folder `.specflow/overrides/` di root proyek Anda.
2. Salin contoh file preset dari katalog [`examples/overrides/`](../../examples/overrides/README.md) sesuai stack proyek Anda:
   - **Next.js App Router:** [`examples/overrides/nextjs-app-router/`](../../examples/overrides/nextjs-app-router/)
   - **Laravel + Blade/Inertia:** [`examples/overrides/laravel-inertia/`](../../examples/overrides/laravel-inertia/)
   - **Flutter:** [`examples/overrides/flutter/`](../../examples/overrides/flutter/)
   - **Go REST API:** [`examples/overrides/go-rest-api/`](../../examples/overrides/go-rest-api/)
3. Jalankan skill seperti biasa — agen akan membaca file `.specflow/overrides/<nama-skill>.md` secara otomatis.

---

## Tautan Penting

- [README Utama (English)](../../README.md)
- [Live Showcase & Dokumentasi Interaktif](https://specflow.alfifauzan897.workers.dev)
- [Contoh Output Referensi (`GATE: PASS`)](../../examples/reference-output/)
- [Panduan Kontribusi (`CONTRIBUTING.md`)](../../CONTRIBUTING.md)
- [Kebijakan Keamanan (`SECURITY.md`)](../../SECURITY.md)

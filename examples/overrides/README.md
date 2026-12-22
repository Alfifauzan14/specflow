# Community Override Examples

These optional stack presets supplement SpecFlow's 8 canonical skills without weakening any Hard Gate. They are **not** installed automatically by `npx @alfifauzan/specflow init`, keeping your repository clean until you opt in.

## How to Use

1. Initialize SpecFlow in your project (`npx @alfifauzan/specflow init`).
2. Create `.specflow/overrides/` at the root of your repository.
3. Copy the relevant `<skill-name>.md` files from your stack folder below into `.specflow/overrides/` (or merge them into existing override files after review).

## Available Stack Presets

| Stack | Included Skill Overrides | Folder |
| :--- | :--- | :--- |
| **Next.js App Router** | `ui-system.md`, `build-slice.md` | [`nextjs-app-router/`](./nextjs-app-router/) |
| **Laravel + Blade/Inertia** | `db-schema.md`, `build-slice.md` | [`laravel-inertia/`](./laravel-inertia/) |
| **Flutter** | `ui-system.md`, `verify-qa.md` | [`flutter/`](./flutter/) |
| **Go REST API** | `db-schema.md`, `build-slice.md` | [`go-rest-api/`](./go-rest-api/) |

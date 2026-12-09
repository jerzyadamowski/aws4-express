# CHANGELOG

The format is based on [Keep a Changelog](https://keepachangelog.com/), and this project adheres to [Semantic Versioning](https://semver.org/).

## [0.15.1] - 2026-12-09

### Fixed
- **Package contents**: The published package now contains only what consumers need: compiled code, type declarations, source maps with their sources, README, LICENSE and CHANGELOG. Tests, examples, build scripts and tooling configs (ESLint, Prettier, tsconfig) are no longer shipped (50 → 20 files, 34.2 kB → 18.4 kB).
- Added an explicit `types` entry in `package.json`.
- Removed the `prepublishOnly` script, whose cleanup was undone by the `prepare` rebuild; the `files` whitelist now controls the package contents.

### Security
- Removed the `supertest` dev dependency; tests now send signed requests with `node:http`. This drops `superagent` (CVE-2026-142211) and `formidable` (CVE-2026-142184) from the dependency tree.
- Production dependencies have no known vulnerabilities (`npm audit`, `jf audit --dep-type=prodOnly`). The remaining JFrog findings (`uri-js` 4.4.1, `picomatch` 4.0.7) are dev-only, come from the ESLint toolchain and have no fixed version yet.

## [0.15.0] - 2026-12-09

### Breaking Changes
- **Node.js Support**: Dropped support for Node.js 20 (end-of-life since April 2026). The package now requires Node.js >= 22.

### Added
- **Node.js 26**: Added support for Node.js 26. CI now tests on Node.js 22, 24 and 26; releases are built on Node.js 26.

### Security
- Resolved all open Dependabot alerts (proxy-addr, body-parser, qs, cross-spawn, js-yaml, glob, brace-expansion, minimatch, @humanfs/node, serialize-javascript). `npm audit` reports 0 vulnerabilities.
- Replaced stale `overrides` with current ones: `cross-spawn` (^7.1.0), `glob` (^14.0.6), `minimatch` (^11.0.12), `serialize-javascript` (^7.1.5).

### Changed
- Upgraded `express` to ^5.3.0.
- Upgraded tooling: ESLint 10, TypeScript 6.0, Mocha 12, Sinon 22, eslint-plugin-jsdoc 65, @types/node 26 and other dev dependencies.
- Replaced `eslint-plugin-import` with `eslint-plugin-import-x` (ESLint 10 support); removed `@eslint/compat`, `@eslint/eslintrc` and `@eslint/js`.
- TypeScript build now uses `module: node20` and `target: es2023` (output remains CommonJS).
- GitHub Actions upgraded (checkout v7, setup-node v7, action-gh-release v3).
- README now recommends using at least version 0.15.0 because of the security fixes.

## [0.14.2] - 2026-06-16

### Fixed
- Security vulnerabilities have been removed.

## [0.14.1] - 2026-03-19

### Fixed
- **Package Entrypoint**: Corrected the published `main` field to point to `dist/src/index.js`, matching the actual build output.

## [0.14.0] - 2026-03-14

### Changed
- **Node.js Support**: Restored support for Node.js >= 20. The strict engine requirement (Node 20.x or 24.x) has been broadened to allow any Node version >= 20.

## [0.13.1] - 2026-02-03

### Changed
- **Node.js Support**: Introduced support for Node.js 24. This is the version that will be supported going forward.
- Release updates for internal pipeline configuration.

## [0.13.0] - 2026-02-03

### Security
- Conducted a comprehensive security audit using `jf audit` and resolved all identified High, Medium, and Low severity vulnerabilities.
- Added `overrides` configuration to `package.json` to force secure versions of transitive dependencies:
  - `semver` (^7.6.0)
  - `debug` (^4.3.4)
  - `diff` (^8.0.3)
- Upgraded `mocha`, `rimraf`, and `supertest` to their latest secure versions.

### Breaking Changes
- **Node.js Support**: Dropped support for Node.js < 20.x. The project now strictly requires Node.js 20.x environment.
- **Express v5**: Upgraded `express` dependency from v4 to v5 (^5.2.1). Middleware signatures remain compatible but users should verify their Express app compatibility.

### Changed
- **Dependency Overhaul**: Updated all dependencies to their latest major versions:
  - `sinon` updated to v21.x (from v18.x).
  - `chai` updated to v6.x.
  - `typescript` updated to v5.9.x.
  - `eslint` updated to v9.x.
  - `prettier` updated to v3.x.
- **Type Definitions**: Pinned `@types/node` to `^20.0.0` to ensure type compatibility with the target runtime environment.
- **Documentation**: Updated `README.md` to reflect new system requirements (Node.js >= 20.x).

### CI/CD & Infrastructure
- **Unified Pipeline**: Consolidated multiple GitHub Actions workflows into a single, streamlined `ci-cd.yml` workflow for both Pull Requests and Main branch commits.
- **Automated Releases**: Implemented a fully automated release process. Pushing to `main` with a new version in `CHANGELOG.md` triggers:
  - Version verification.
  - NPM package publishing.
  - GitHub Release creation with auto-generated release notes extracted from changelog.
- **Release Scripting**: Added TypeScript-based release extraction script (`scripts/extract-release.ts`) executed via `tsx` for robust release note generation.
- **Build Optimization**: Introduced `tsconfig.build.json` to ensure clean distribution builds, excluding test files and scripts from the final NPM package.

### Fixed
- Fixed unit test regressions caused by `sinon` v21 update regarding fake timers. Adjusted `sinon.useFakeTimers` configuration in `awsVerify.spec.ts` to strictly mock the `Date` object, resolving timeout issues during test execution.

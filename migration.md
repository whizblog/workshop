# workshop migration

## What was copied

The snapshot contains 34 project files before this guide including `.github/`, `app/`, `components/`, `content/`, `lib/`, `public/`, `scripts/`, `test/`. The source revision was `dfcac141c3c8`. Selected local edits are included. The source checkout was retained. Nested repositories have their own guides.

## How it was copied

A filtered file snapshot was packaged in a tar archive for removable storage and transferred over SSH to an isolated Linux x86-64 directory. SHA-256 checks cover the extracted files. The transfer excludes Git internals, installed dependencies, virtual environments, local credentials, caches and build products. Preserve the relative paths and executable bits when extracting.

## Restore on Linux

1. Use Node.js >=22.23.4 and run `npm ci`. Check with `npm run test`.
2. Populate a private .env from .env.example with development values. Keep it out of Git.

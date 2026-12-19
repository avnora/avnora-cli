<div align="center" style="margin: 24px 0 72px; padding: 0 0 40px;">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="Avnora" src=".github/assets/logo-light.svg" height="56">
  </picture>
</div>

<h2>About AvnoraCLI</h2>

> **Note:** This repository contains the core code of the AvnoraCLI toolkit. Start with the [Quick Start](#quick-start) to install and run the global CLI.

**AvnoraCLI is the command-line toolkit for the Avnora ecosystem.**

It gives you one CLI for project scaffolding, environment and security checks, data conversion, Git helpers, package utilities, database commands, CI files, logs, releases, and project diagnostics.

---

## Quick Start

```sh
npm link
avnora help
```

## Core Capabilities

- **Project & Workspace:** `new`, `projects`, `status`, `doctor`, `tree`, `loc`, `todo`, `clean`, `open`, `disk:usage`
- **Environment & Security:** `env:check`, `env:diff`, `env:get`, `env:set`, `secret:gen`, `uuid`, `pass:gen`, `pass:strength`, `hmac:sign`, `hmac:verify`, `file:checksum`, `ssl:check`
- **Data & Code:** `json:format`, `json:minify`, `json:validate`, `csv:to-json`, `json:to-csv`, `hash`, `jwt:decode`, `b64:encode`, `b64:decode`, `url:encode`, `url:decode`, `regex:test`, `slug`, `case:convert`, `color:hex2rgb`, `lorem`, `diff:files`
- **Network & System:** `ports`, `http:ping`, `http:headers`, `bench`, `dns:lookup`, `net:ip`, `sys:info`, `time:now`, `time:parse`, `pkg:scripts`, `pkg:outdated`, `watch`, `serve:static`
- **Database, CI & Logs:** `db:tables`, `db:schema`, `db:count`, `db:query`, `db:backup`, `ci:github`, `docker:ignore`, `version:bump`, `log:tail`, `log:errors`
- **Converters & Utilities:** `bytes:format`, `ip:check`, `cron:explain`, `markdown:toc`, `alias:global`
- **Git, Files & Shell:** `git:summary`, `git:branches`, `git:undo`, `changelog`, `release:tag`, `license`, `init:readme`, `init:gitignore`, `init:editorconfig`, `completions`, `alias`, `history:cmds`, `about`, `help`
- **Smart Pass-Through:** Inside an AvnoraPHP project, `avnora serve`, `avnora migrate`, `avnora test`, and similar commands forward to `php avnora`.

## Project Structure

```text
bin/                   CLI entrypoint
src/commands/          Command implementations
src/ui.js              Terminal output helpers
tests/                 CLI tests
```

## License

MIT ? see [LICENSE](LICENSE).

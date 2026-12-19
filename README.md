# AvnoraCLI

**Global command-line interface** for the **AVNORA** ecosystem — *Engineering What's Next.*

## Install Locally

```sh
cd avnoracli
npm link
```

## Commands (81 Built-in)

- **Project & Workspace:** `new`, `projects`, `status`, `doctor`, `tree`, `loc`, `todo`, `clean`, `open`, `disk:usage`
- **Environment & Security:** `env:check`, `env:diff`, `env:get`, `env:set`, `secret:gen`, `uuid`, `pass:gen`, `pass:strength`, `hmac:sign`, `hmac:verify`, `file:checksum`, `ssl:check`
- **Data, Text & Code:** `json:format`, `json:minify`, `json:validate`, `csv:to-json`, `json:to-csv`, `hash`, `jwt:decode`, `b64:encode`, `b64:decode`, `url:encode`, `url:decode`, `regex:test`, `slug`, `case:convert`, `color:hex2rgb`, `lorem`, `diff:files`
- **Network, System & Packages:** `ports`, `http:ping`, `http:headers`, `bench`, `dns:lookup`, `net:ip`, `sys:info`, `time:now`, `time:parse`, `pkg:scripts`, `pkg:outdated`, `watch`, `serve:static`
- **Database, CI & Logs:** `db:tables`, `db:schema`, `db:count`, `db:query`, `db:backup`, `ci:github`, `docker:ignore`, `version:bump`, `log:tail`, `log:errors`
- **Converters & Utilities:** `bytes:format`, `ip:check`, `cron:explain`, `markdown:toc`, `alias:global`
- **Git, Files & Shell:** `git:summary`, `git:branches`, `git:undo`, `changelog`, `release:tag`, `license`, `init:readme`, `init:gitignore`, `init:editorconfig`, `completions`, `alias`, `history:cmds`, `about`, `help`
- **Smart Pass-Through:** Inside a AvnoraPHP project, `avnora serve`, `avnora migrate`, `avnora test`, etc. forward automatically to `php avnora`.

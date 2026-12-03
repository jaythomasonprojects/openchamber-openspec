# Development host

Run from this directory. Match the container's UID/GID to the host user before each build:

```sh
mkdir -p workspace
env DEV_HOST_UID="$(id -u)" DEV_HOST_GID="$(id -g)" docker compose up --build -d
```

The host is loopback-only at <http://127.0.0.1:57124>. Install the extension from `/extension`;
rebuild its bundles in the checkout before updating the installation. Other review-host guidance is
in the project's `AGENTS.md`.

## Local credentials

Copy `.env.example` to `.env` in this directory. Set `DEV_HOST_UI_PASSWORD` for browser sign-in and
`DEEPSEEK_API_KEY` for native DeepSeek provider testing. Both are optional for loopback-only use.
Compose reads `.env` automatically; exported environment variables take precedence.

Keep `.env` readable only by your user. Git ignores it and `.dockerignore` excludes it from builds;
Compose passes the credentials only at runtime. Do not put credentials in tracked files, command
arguments or logs, or print expanded Compose configuration or container environments.

Use `docker compose up -d` to apply changed credentials, not `docker compose start`. Config and data
volumes are retained; no image rebuild is needed for credential changes.

Select `deepseek/deepseek-flash` for an authorised lightweight acceptance prompt. Setup does not run
it or change the default model. OpenCode reads supported environment credentials without saving an
account; an existing saved account takes precedence. See
[OpenCode's environment authentication](https://opencode.ai/docs/cli/providers#environment).

For an approved switch from a saved DeepSeek connection to the runtime key, use **Settings >
Providers > DeepSeek > Accounts**, open that account's actions and choose **Remove**. This removes
the local connection, not the upstream DeepSeek account. Confirm the environment connection remains
selected. Do not remove unknown accounts, unrelated providers or data volumes to apply a new key.

For session-activity fixtures, follow the pre-Send linkage check in
[Live-host checks](../AGENTS.md#live-host-checks).

## Private phone access

Keep the default loopback port mapping. Set a UI password before forwarding `http://127.0.0.1:57124`
through Tailscale Serve. Use a separate HTTPS port if Serve already fronts another application;
preserve its existing routes. The phone must have Tailscale connected and tailnet permission to
reach that port. No LAN overlay or public Funnel is needed.

## Fixtures owned by another user

Matching the container UID does not change existing bind-mounted files. Git rejects repositories
owned by a different UID, and normal writes can fail too. Check the fixture's checkout and shared
Git directory, not just the `workspace` directory. Repair only the disposable fixture you own.

For the `v2-upgrade-baseline` fixture owned by UID/GID 1000, with this host and container running as
UID/GID 1001, run:

```sh
sudo chown -R "$(id -u):$(id -g)" workspace/v2-upgrade-baseline
env DEV_HOST_UID="$(id -u)" DEV_HOST_GID="$(id -g)" docker compose up --build -d
```

The fixture subtree includes its linked worktrees and their shared Git directory. Do not change
ownership on the whole checkout or add a wildcard `safe.directory` setting.

`up --build -d` retains the `config`, `share` and `state` named volumes. Saved provider accounts and
extension storage held there survive the rebuild when the Compose project name and UID/GID remain
unchanged. Environment-supplied keys are not saved as OpenCode accounts; keep them in `.env` or
supply them again when recreating the container. Do not use `down -v`, remove volumes, or change the
project name to apply this repair.

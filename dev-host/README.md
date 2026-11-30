# Development host

Run from this directory. Match the container's UID/GID to the host user before each build:

```sh
mkdir -p workspace
env DEV_HOST_UID="$(id -u)" DEV_HOST_GID="$(id -g)" docker compose up --build -d
```

The host is loopback-only at <http://127.0.0.1:57124>. Install the extension from `/extension`;
rebuild its bundles in the checkout before updating the installation. Other review-host guidance is
in the project's `AGENTS.md`.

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

`up --build -d` retains the `config`, `share` and `state` named volumes. DeepSeek credentials and
extension storage held there survive the rebuild when the Compose project name and UID/GID remain
unchanged. Do not use `down -v`, remove volumes, or change the project name to apply this repair.

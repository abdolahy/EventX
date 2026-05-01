# Deploy & Branching Guide

Production runs on **eventx.ma** off this repo. A webhook on this
repository (set up at `Settings → Webhooks`) calls a small receiver on
the server every time you push.

## Branch conventions

| Push to                                                                       | What gets deployed                                                                |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `main`                                                                      | **Full stack.** Server runs `docker compose build && docker compose up -d`.     |
| `frontend`                                                                  | Only the `frontend` container is rebuilt and restarted.                         |
| `backend`                                                                   | Only the `backend` container.                                                   |
| `chat`                                                                      | Only the `chat` container.                                                      |
| `moderation`                                                                | Only the `moderation` container.                                                |
| `recommendation`                                                            | Only the `recommendation` container.                                            |
| `nginx`                                                                     | Only the in-stack `nginx` container.                                            |
| `prisma-studio`                                                             | Only `prisma-studio`.                                                           |
| any other branch (`feature/...`, PR branches, etc.)                         | **ignored** — does not deploy.                                                    |

The branch name **must match the docker compose service name exactly**
(`front` won't trigger anything, `frontend` will).

## Day-to-day workflow

```bash
# Cut a topic branch off main
git checkout main
git pull
git checkout -b feature/some-tweak

# Work, commit, push
git push -u origin feature/some-tweak    # pushed but NOT deployed

# Open a PR, merge into main
# Merging into main triggers a full prod deploy automatically
```

If you want to **canary a single service** on prod without merging to
main, push to its service branch:

```bash
git push origin frontend   # rebuilds + restarts only the frontend container
```

When you're done canary-ing, merge that branch into main (or
`git push --force-with-lease origin frontend:main` if you want main
to track it).

## Rollback

`docker compose up -d` re-uses the most recent image, so an instant
rollback is:

```bash
ssh prod
cd /root/eventx
git reset --hard <known-good-sha>
docker compose build <service>      # or no arg for full rebuild
docker compose up -d --no-deps <service>
```

## How the receiver works

- Systemd unit: `eventx-deploy.service` (`/etc/systemd/system/eventx-deploy.service`)
- Listener: `/root/deploy/webhook.py` on `127.0.0.1:9876`
- Reverse-proxied by host nginx at `https://eventx.ma/__deploy/webhook`
- Auth: GitHub HMAC-SHA256 (`X-Hub-Signature-256`) verified against `WEBHOOK_SECRET`
- Logs: `/var/log/eventx-deploy.log` (`tail -f` while a deploy runs)
- Concurrency: a python lock serializes deploys so two simultaneous
  pushes don't fight each other.
- Pulls: `git@github.com:MrBitCodes/EventX.git` over SSH using a
  read-only deploy key under `/root/.ssh/eventx_deploy`.

The receiver runs:

```bash
git fetch origin <branch>
git checkout <branch>
git reset --hard origin/<branch>
docker compose build <service-or-empty>
docker compose up -d [--no-deps <service>]
```

So the working tree is always reset to whatever the remote branch
points at — **don't keep uncommitted work on the prod server**, it will
be wiped.

## Health check

```bash
curl https://eventx.ma/__deploy/webhook            # 405 (POST only) — endpoint up
sudo systemctl status eventx-deploy                # service status
sudo tail -50 /var/log/eventx-deploy.log           # recent deploys
```

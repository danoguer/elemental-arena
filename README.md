<div align="center">

# Elemental Arena

**A real-time 60 FPS multiplayer game delivered as a production-style platform: 9 containers, a single TLS entry point, an isolated database and live observability, all started with one command.**

[![Docker Compose](https://img.shields.io/badge/Docker_Compose-9_Services-2496ED?style=flat-square&logo=docker&logoColor=white)](#architecture)
[![Nginx TLS](https://img.shields.io/badge/Nginx-TLS_1.2%2F1.3-009639?style=flat-square&logo=nginx&logoColor=white)](#architecture)
[![Prometheus & Grafana](https://img.shields.io/badge/Observability-Prometheus_%2B_Grafana-E6522C?style=flat-square&logo=prometheus&logoColor=white)](#engineering-decisions)
[![Laravel 13](https://img.shields.io/badge/Auth_API-Laravel_13_%2B_MySQL_8.4-FF2D20?style=flat-square&logo=laravel&logoColor=white)](#tech-stack)
[![Phaser & Socket.IO](https://img.shields.io/badge/Game_Engine-Phaser_4_%2B_Socket.IO-010101?style=flat-square&logo=socket.io&logoColor=white)](#tech-stack)

[At a glance](#at-a-glance) · [Demo](#demo) · [What it demonstrates](#what-this-project-demonstrates) · [Architecture](#architecture) · [Engineering decisions](#engineering-decisions) · [Tech stack](#tech-stack) · [Run it locally](#run-it-locally) · [Team](#team)

</div>

---

## At a glance

| | |
|---|---|
| **Services** | 9 containers on one private Compose network |
| **Ingress** | Single Nginx entry point, TLS 1.2/1.3 on `:8443` (`:8080` redirects) |
| **Real time** | Authoritative 60 FPS server simulation, 1v1 and 2v2 matches |
| **Data** | MySQL 8.4 with **zero published host ports** |
| **Operations** | Health checks, Prometheus (5 s scrape) + Grafana dashboards, alert rules, backup/restore with 7-day retention |
| **Identity** | Sanctum sessions, TOTP two-factor auth, Google/GitHub OAuth 2.0 |
| **Languages** | EN / ES / PT |
| **Run it** | `make init`, then open `https://localhost:8443` |

> Built as a four-person team project at 42 (ft_transcendence). Individual ownership is listed in [Team](#team).

---

## Demo

**Live infrastructure telemetry (Prometheus and Grafana)**

https://github.com/user-attachments/assets/95c489f6-5d09-460d-a8b0-c6fc5f9e6e5c

**Real-time 60 FPS multiplayer gameplay**

https://github.com/user-attachments/assets/0fc2592a-87e0-49f2-adb4-792644286564

---

## What this project demonstrates

| Skill | Evidence in this repo |
|---|---|
| **Container orchestration** | 9-service Docker Compose stack with health-gated, deterministic startup order |
| **Networking and TLS** | One reverse proxy terminating TLS 1.2/1.3 and routing the SPA, game bundle, REST API, WebSockets and monitoring by path |
| **Security by design** | Private bridge network, no database ports on the host, secrets generated locally (never committed), 2FA and OAuth 2.0 |
| **Observability** | Per-container CPU, memory and network metrics feeding provisioned Grafana dashboards, plus alert rules for target downtime and resource spikes |
| **Reliability and recovery** | Compose health probes, backup and restore scripts, 7-day retention, persistent named volumes |
| **Real-time systems** | Tick-stamped inputs reconciled against authoritative server snapshots, client-side prediction, reconnect handling |
| **Full-stack delivery** | React SPA, Laravel API, Node.js game server and MySQL working together end to end |
| **Teamwork** | Four people with defined roles and ownership (see [Team](#team)) |

---

## Architecture

```mermaid
flowchart LR
    subgraph Client["Browser · HTTPS :8443"]
        SPA["React 19 SPA<br/>UI · profiles · stats"]
        Game["Phaser 4 iframe<br/>Matter.js · 60 FPS"]
        SPA <-->|postMessage| Game
    end

    subgraph Edge["Ingress"]
        Nginx["nginx<br/>TLS termination<br/>:8080 → :8443"]
    end

    subgraph Network["Private Compose network · elemental-net"]
        FE["frontend<br/>:80"]
        GC["game-client<br/>/game/ · :80"]
        Auth["auth-service<br/>Laravel · :8000"]
        GS["game-service<br/>Socket.IO · :3000"]
        DB[("mysql 8.4<br/>:3306 · isolated")]
        Prom["prometheus<br/>/prometheus/"]
        Graf["grafana<br/>/grafana/"]
        DExp["docker-exporter<br/>container metrics"]
    end

    SPA -->|HTTPS| Nginx
    Game -->|WSS / Socket.IO| Nginx

    Nginx -->|/| FE
    Nginx -->|/game/| GC
    Nginx -->|/api · /sanctum| Auth
    Nginx -->|/socket.io/| GS
    Nginx -->|/grafana/| Graf
    Nginx -->|/prometheus/| Prom

    Auth -->|Eloquent ORM| DB
    Prom -->|scrapes every 5s| DExp
    Graf -->|queries| Prom
```

Nginx is the ninth container: the eight services inside `elemental-net` plus the ingress.

**Request routing**

| Path | Destination |
|---|---|
| `/` | `frontend` (React SPA) |
| `/game/` | `game-client` (Phaser bundle) |
| `/api`, `/sanctum` | `auth-service` (Laravel) |
| `/socket.io/` | `game-service` (Node.js + Socket.IO) |
| `/grafana/` | Grafana dashboards |
| `/prometheus/` | Prometheus |

---

## Engineering decisions

**1. Isolated persistence, decoupled game server.**
MySQL lives only on the private bridge network with no published ports. `game-service` has no database access, so every state change goes through Laravel's authenticated API.
*Why:* one audited write path and a much smaller attack surface.

**2. A single TLS entry point.**
Nginx terminates TLS 1.2/1.3 on `:8443` (redirecting `:8080`) and routes by path to every service.
*Why:* one public surface to harden and monitor.

**3. Health-gated startup.**
Compose health checks (`/up`, `/nginx-health`, `mysqladmin ping`) enforce a deterministic start order.
*Why:* no race conditions between the app and its database after a restart.

**4. Observability and alerting out of the box.**
`docker-exporter` exposes per-container CPU, memory and network I/O metrics that Prometheus scrapes every 5 seconds, feeding provisioned Grafana dashboards with alert rules for target downtime and resource spikes.
*Why:* operators see load during live matches, and dashboards are available on first boot with no manual setup.

**5. Disaster recovery.**
Automated backup and restore scripts with a 7-day retention policy. Data lives on the named volume `mysql_data`, which survives `docker compose down`.
*Why:* recovery is a tested procedure, not an afterthought.

**6. Deterministic 60 FPS simulation.**
Player inputs are stamped per simulation tick and reconciled against authoritative Matter.js server snapshots, with client-side prediction and automatic reconnect.
*Why:* physics stay consistent across separate clients.

**7. Secrets are never committed.**
`make init` generates a private `.env` with local cryptographic secrets and validates the Compose configuration before building.

---

## Tech stack

| Domain | Technologies | Role |
|---|---|---|
| **Ingress and infrastructure** | Docker Compose, Nginx, OpenSSL | 9-container orchestration, TLS 1.2/1.3 termination, private bridge networking |
| **Observability and DR** | Prometheus, Grafana, docker-exporter, Bash | Container telemetry, provisioned dashboards, alert rules, backup and restore scripts |
| **Auth and core API** | PHP 8.3, Laravel 13, Fortify, Sanctum, Socialite | Sessions, TOTP 2FA, OAuth 2.0 (Google/GitHub), friends, match persistence |
| **Database** | MySQL 8.4, Eloquent ORM | Relational schema on a persistent `mysql_data` volume, no exposed host ports |
| **Game client and server** | Node.js 20, TypeScript, Socket.IO, Phaser 4.1, Matter.js | Authoritative 60 FPS physics loop, tick input queue, rooms and matchmaking |
| **Web frontend** | React 19, Vite, Tailwind CSS 4, React Router | SPA shell, match history, leaderboards, i18n (EN / ES / PT) |

---

## Run it locally

**Requirements:** Docker Engine with the Compose plugin, OpenSSL and Make.

```bash
git clone https://github.com/GGbass/Ft_Transcendence.git
cd Ft_Transcendence
make init
```

`make init` generates the `.env` with local secrets, validates the Compose file, and builds and starts all 9 containers.

| What | URL |
|---|---|
| Application | https://localhost:8443 (accept the self-signed development certificate) |
| Grafana dashboards | https://localhost:8443/grafana/ |
| Prometheus | https://localhost:8443/prometheus/ |

**Day-to-day operations**

```bash
docker compose ps
docker compose logs -f auth-service game-service
docker compose down   # keeps the mysql_data volume
```

<details>
<summary><b>Local development servers (outside Docker)</b></summary>

```bash
cd frontend && npm ci && npm run dev        # http://localhost:5173
cd game-service && npm ci && npm run dev    # http://localhost:8080
cd game-service && npm run server           # http://localhost:3000
```

</details>

<details>
<summary><b>Core REST endpoints (<code>/api</code>)</b></summary>

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/register`, `/api/login` | Public | Account creation and session authentication |
| `POST` | `/api/2fa/challenge` | Public | Two-factor authentication challenge |
| `GET` / `PUT` | `/api/profile` | Auth | Read or update profile settings and avatar |
| `GET` / `POST` / `DELETE` | `/api/friends` | Auth | Friend list and presence |
| `GET` / `POST` | `/api/match-history` | Auth | Query or record completed matches |
| `GET` | `/api/leaderboard` | Auth | Global rankings and win/loss stats |

</details>

---

## Trade-offs and next steps

- **Docker socket access.** `docker-exporter` mounts `docker.sock` as `:ro`. That flag only protects the socket file, not the Docker API behind it, so it is not a privilege boundary. Next step: put a Docker socket proxy in front of it that only allows the read-only endpoints the exporter needs.
- **Single-host deployment.** The stack targets one Docker host with a self-signed development certificate. Next step: publicly trusted certificates (ACME) and a managed deployment target.
- **Automation.** Next step: run image builds, the PHPUnit suite and image vulnerability scanning in CI on every push.

---

## Team

| 42 login | Role | Ownership |
|---|---|---|
| `danoguer` | Technical Lead · DevOps & Security | System architecture, 9-container Compose stack, Nginx TLS ingress, Prometheus/Grafana/docker-exporter observability, health checks, backup and disaster recovery, 2FA |
| `ikulik` | Product Owner · Game Engineering | Game design, Phaser 4 client, Matter.js physics, Socket.IO 60 FPS state synchronization and reconciliation |
| `gongarci` | Project Manager · Frontend | React 19 SPA, responsive UI, profiles and avatars, friends, leaderboards, i18n (EN / ES / PT) |
| `razamora` | Backend Engineer | Laravel 13 API, MySQL schema and migrations, OAuth 2.0, 2FA, match statistics, PHPUnit test suite |

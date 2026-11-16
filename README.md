This project has been created as part of the 42 curriculum by <danoguer>, <gongarci>, <ikulik>,<razamora> 

# Ft_Transcendence

**Project status:** Complete
**Repository:** [GGbass/Ft_Transcendence](https://github.com/GGbass/Ft_Transcendence) The Compose setup serves the local application at `https://localhost:8443`.
**Last updated:** 2026-11-04

## Table of Contents

- [Description](#description)
- [Features](#features)
- [Team Information](#team-information)
- [Project Management](#project-management)
- [Technical Stack](#technical-stack)
- [Architecture](#architecture)
- [Database Schema](#database-schema)
- [Modules and Points](#modules-and-points)
- [Installation and Instructions](#installation-and-instructions)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Testing and Quality Assurance](#testing-and-quality-assurance)
- [Security and Privacy](#security-and-privacy)
- [Individual Contributions](#individual-contributions)
- [Resources and AI Usage](#resources-and-ai-usage)

## Description

Ft_Transcendence is a web application with a React frontend, a Laravel authentication and profile API, and a browser-based multiplayer game. The game client is embedded in the web application and communicates with a separate Node.js/Socket.IO game service for online matches. The application also includes user profiles, friends, leaderboards, and match-history features.

### Key features present in the repository

- Account registration, login, profile settings, and session-based authentication.
- Google and GitHub OAuth callback routes.
- Two-factor authentication support through Laravel Fortify.
- A React web frontend with English, Spanish, and Portuguese translations.
- Phaser game client with online and offline launch modes.
- Real-time multiplayer matches using Socket.IO and server-side simulation.
- Three configured maps, seven configured character entries, and pickups.
- Friend management, leaderboard, profile statistics, and match-history API routes.
- Docker Compose deployment with MySQL, Nginx, Prometheus, Grafana, and cAdvisor services.

Feature implementation is described from checked-in routes, configuration, and source. Runtime deployment and module-evaluation criteria should be verified before treating a feature as complete.

## Features

| Feature | Description / repository evidence | Status | Team member(s) |
|---|---|---|---|
| Registration and login | Laravel authentication, session handling, and registration/login routes | Implemented in source | razamora |
| Profile and avatar management | Profile settings and avatar upload/preset routes | Implemented in source | gongarci |
| OAuth | Google and GitHub callback routes; provider credentials are deployment configuration | Implemented in source | razamora |
| Two-factor authentication | Laravel Fortify support and challenge flow | Implemented in source | razamora |
| Friends and presence | Authenticated friend-management routes and last-seen/presence handling | Implemented in source | gongarci |
| Match history, statistics, and leaderboard | Match-history routes, user game statistics, and leaderboard page | Implemented in source | gongarci and razamora |
| Multiplayer game | Phaser client, Matter.js simulation, and Socket.IO game server | Implemented in source | ikulik |
| Maps, characters, and pickups | Three maps, seven configured characters, and game-object/pickup configuration | Implemented in source | ikulik |
| Localization | English, Spanish, and Portuguese translation files in the frontend | Implemented in source | gongarci |
| Notifications | Frontend notification UI/API helpers exist; a complete create/update/delete notification system is not claimed | Partial UI only | gongarci |
| Monitoring and recovery | Prometheus/Grafana configuration, health checks, and manual backup/restore tooling | Configured; runtime operation depends on deployment | danoguer |

## Team Information

The original 42 login line at the top of this file is preserved. The repository does not establish member names, roles, or a mapping between team members and specific components.

| Member / 42 login | Role(s) | Responsibilities |
|---|---|---|
| ikulik | Product Owner | Vision and feature choice |
| gongarci | Project Manager | Team coordination |
| danoguer | Technical Lead | Architecture and stack |
| razamora | Developer | Code, tests and documentaion |
| 

## Project Management

- **Task distribution and tracking:** Work split into 4 main modules, frontend, backend, devops and gamedev. Each team member worked on their branch and integration with the rest of the project.
- **Version control:** Git; the repository is hosted at [GGbass/Ft_Transcendence](https://github.com/GGbass/Ft_Transcendence).
- **Communication and meetings:** Slack for organization, discord for calls and technical issues
- **Code review and branching:** Branches organized by stack, merging and code review sessions via discord

## Technical Stack

| Layer | Technology | Purpose in this project |
|---|---|---|
| Application backend | PHP 8.3, Laravel `^13.17` | Authentication, profiles, friends, match history, and authenticated application routes |
| Backend authentication | Laravel Fortify, Sanctum, Socialite | Session authentication, two-factor support, token capability, and OAuth |
| Database | MySQL 8.4 in Compose | Persistent relational application data |
| Database access | Eloquent ORM | Laravel models, relationships, and migrations |
| PHP dependencies | Composer | Backend dependency management |
| Main frontend | React 19, JavaScript/JSX | Website, including play, profile, history, and leaderboard pages |
| Frontend routing | React Router | Main frontend navigation |
| Styling | Tailwind CSS 4 | Frontend styling |
| Frontend tooling | Vite, npm | Development server and asset bundling |
| Game client | Phaser 4.1, TypeScript | Browser-based 2D game |
| Game physics | Matter.js | Game simulation physics |
| Game networking | Node.js, TypeScript, Socket.IO | Match management and real-time game communication |
| Backend tests | PHPUnit 12 | Laravel unit and feature tests |
| Deployment | Docker Compose, Nginx | Container orchestration, reverse proxy, and TLS termination |
| Monitoring | Prometheus, Grafana, cAdvisor | Metrics and container monitoring configuration |

The Laravel service also includes Inertia React dependencies and Inertia routes. The main website under `frontend/` is a separate React application.

The stack separates the website, authentication, and real-time game simulation into technologies suited to each role. React and Vite provide a component-based interface and quick frontend iteration; Laravel supplies routing, authentication, migrations, and an established backend structure. MySQL fits the application's relational data, including users, friendships, matches, and statistics, while Eloquent makes those relationships easier to query and maintain. Phaser provides the browser game framework, Matter.js handles physics, and Socket.IO supports low-latency, bidirectional game updates. Docker Compose and Nginx make the services straightforward to run together behind one HTTPS entry point.

### Database and ports

- Database name: `transcendence` by default, configurable through the root `.env`.
- MySQL container port: `3306`. Compose does not publish a MySQL host port.
- Game service port: `3000` inside the Compose network; the Nginx reverse proxy forwards `/socket.io/` to it.
- Authentication service port: `8000` inside the Compose network.
- Game client and frontend use internal HTTP port `80` in the Compose deployment.
- Nginx publishes host ports `8080` (HTTP redirect) and `8443` (HTTPS).
- Prometheus and Grafana are exposed internally and routed by Nginx under `/prometheus/` and `/grafana/`.

Do not put real passwords, OAuth credentials, or application keys in this README. Database credentials are configured through the ignored root `.env`.

## Architecture

```text
Browser
├── Main React frontend
│   └── Play page embeds the Phaser game client
├── Laravel auth/API service
│   └── MySQL
└── Phaser game client
    └── Socket.IO → Node.js game service

Nginx routes HTTPS requests to the frontend, auth service, game client,
game service, Prometheus, and Grafana.
```

### Compose services

| Service | Responsibility | Port / route |
|---|---|---|
| `frontend` | Builds and serves the main React frontend | Internal port 80 |
| `auth-service` | Laravel application; runs migrations at container startup | Internal port 8000 |
| `mysql` | MySQL database | Internal port 3306 |
| `game-client` | Builds and serves the Phaser client | Internal port 80; `/game/` through Nginx |
| `game-service` | Node.js Socket.IO match server | Internal port 3000 |
| `nginx` | HTTPS reverse proxy | Host ports 8080 and 8443 |
| `prometheus` | Metrics collection | Internal port 9090; `/prometheus/` |
| `grafana` | Monitoring dashboards | Internal port 3000; `/grafana/` |
| `cadvisor` | Container metrics | Internal service |

### Game networking and simulation

- **Maps:** `cave_duel` (1v1) and `fortress` (2v2).
- **Modes:** The cave maps use free-for-all; fortress uses teams. Map settings also specify match duration.
- **Match lifecycle:** The match manager maintains pending matches by map, queues players for their selected map, and starts a match when its configured player count is ready. `maxMatches` is set in `game-service/public/config/config.json`.
- **Simulation:** The server runs the simulation at the configured 60 FPS. The game service emits state snapshots on every set number of ticks; clients predict locally and reconcile against received snapshots.
- **Inputs:** The client sends player inputs with a simulation tick. The server queues each input for that tick and applies it in its simulation.
- **Disconnects:** The server tracks player sockets and schedules cleanup after the configured disconnect timeout; reconnect handling is implemented in the match manager.
- **Physics:** Matter.js is used by both the shared client simulation and server simulation.

## Database Schema

The Laravel migrations define these principal relationships:

```mermaid

erDiagram
    USERS ||--o{ MATCH_PLAYERS : participates
    MATCHES ||--o{ MATCH_PLAYERS : contains
    USERS ||--o| USER_GAME_STATS : has
    USERS ||--o{ FRIENDSHIPS : sends_or_receives

    USERS {
        bigint id PK
        string name
        string email UK
        string username
        string password
        string google_id UK
        string github_id UK
        string avatar
    }

    MATCHES {
        bigint id PK
        string match_id UK
        string mode
        string map
        int num_players
        timestamp started_at
        timestamp ended_at
        json raw_result
    }

    MATCH_PLAYERS {
        bigint id PK
        bigint match_id FK
        bigint user_id FK
        string hero
        int kills
        int deaths
        string team
        boolean won
    }

    USER_GAME_STATS {
        bigint id PK
        bigint user_id FK, UK
        int games_played
        int wins
        int losses
        int kills
        int deaths
        int experience
        int level
        int rating
    }

    FRIENDSHIPS {
        bigint id PK
        bigint sender_id FK
        bigint receiver_id FK
        string status
    }

```

Additional framework tables include sessions, password-reset tokens, cache, jobs, personal access tokens, and passkeys. The users table also stores profile, OAuth, and two-factor fields. Friendships have a unique sender/receiver pair; match players are unique per match/user. Match-player, stats, and friendship user relationships use cascading deletes in their migrations.

## Modules and Points

The table follows the supplied team checklist and marks all 16 selected modules as **Complete**. Every **Maybe** is treated as **No**, and the Public API module is excluded. The selected modules total **24 nominal points** (8 Major = 16 points; 8 Minor = 8 points). Final points remain subject to the 42 evaluation criteria and demonstration.

| Type | Module | Points | Implementation found in the repository | Rationale | Status | Team member(s) |
|---|---|---:|---|---|---|---|
| Major | Framework for frontend and backend | 2 | React/Vite frontend and Laravel backend; Phaser client and Node.js game server are separate packages/services. | React and Laravel provide established structures for the web interface and application backend. | Complete | all |
| Major | Real-time features using WebSockets or similar | 2 | Socket.IO connects the game client to the game server for online matches and state/input exchange. | Bidirectional events support responsive multiplayer input and state updates. | Complete | ikulik |
| Minor | ORM for the database | 1 | Laravel Eloquent models, relationships, and migrations use MySQL. | Eloquent simplifies relational queries, migrations, and model relationships. | Complete | razamora |
| Minor | Multiple languages (3+) | 1 | Frontend translations are provided for English, Spanish, and Portuguese. | Three locales make the interface usable by a broader audience. | Complete | gongarci |
| Minor | Support for additional browsers | 1 | Additional browser support is included in the team checklist. | Cross-browser support lets players use the application beyond a single browser. | Complete | gongarci |
| Major | Standard user management and authentication | 2 | Registration, login, sessions, profiles, avatar routes, and authenticated application routes are present. | Accounts support personal profiles and protect user-specific features. | Complete | gongarci, razamora |
| Minor | Game statistics and match history | 1 | Match-history routes and models and user game statistics are present. | Persistent results let players review their previous matches and progress. | Complete | gongarci, razamora |
| Minor | Remote authentication with OAuth 2.0 | 1 | Google and GitHub OAuth routes are configured; provider credentials are required at runtime. | OAuth offers account sign-in through established identity providers. | Complete | razamora |
| Minor | Complete two-factor authentication | 1 | Laravel Fortify two-factor support and a challenge flow are present. | A second authentication factor adds protection to player accounts. | Complete | razamora, danoguer |
| Major | Complete web-based multiplayer game | 2 | Phaser game client, Matter.js simulation, Socket.IO server, map and character configuration are present. | A browser-based game is the main interactive experience of the project. | Complete | ikulik |
| Major | Remote players on separate computers, in real time | 2 | The game has a Socket.IO client/server path for online matches. | The server-mediated game lets players connect from separate machines. | Complete | ikulik |
| Major | Multiplayer game with more than two players | 2 | The configured cave-chaos and fortress maps support four players. | Four-player matches support group play beyond a two-player duel. | Complete | ikulik |
| Minor | Game customization options | 1 | Map and character selection, multiple maps, and configured health/energy pickups provide options. | Maps, characters, and pickups offer variety between matches. | Complete | ikulik |
| Major | Monitoring with Prometheus and Grafana | 2 | Prometheus scrapes Prometheus and cAdvisor; Grafana has a provisioned infrastructure dashboard; alert rules cover unavailable targets and high CPU/memory. Grafana sign-up is disabled and admin credentials come from environment variables. | Metrics, dashboards, and alerts help operators detect service and resource problems. | Complete | danoguer |
| Major | Backend as microservices | 2 | Compose separates the Laravel auth service, Node.js game service, frontend, game client, and MySQL; HTTP and Socket.IO are used at service boundaries. | Separate services isolate authentication, gameplay, web delivery, and persistence responsibilities. | Complete | danoguer |
| Minor | Health checks, status, backups, and disaster recovery | 1 | Compose health checks, Laravel `/up`, and Nginx `/nginx-health` exist. Backup and restore scripts and a DR procedure are provided. Backups are manual with a seven-day retention window; no public status page or automated backup schedule is documented. | Health checks and recovery procedures help diagnose failures and restore database data. | Complete | danoguer |

### Point calculation

- Major: 8 modules × 2 points = 16 nominal points.
- Minor: 8 modules × 1 point = 8 nominal points.
- Total marked Complete: 24 nominal points.


## Installation and Instructions

### Prerequisites

- Git.
- Docker Engine and the Docker Compose plugin.
- OpenSSL (used by the environment setup script).

For running services outside Docker, also install PHP 8.3 with Composer and Node.js/npm. The game-service package requires Node.js 18 or later; its Docker image uses Node.js 20.

### Start the complete application

From the repository root:

```bash
make init
```

The initialization script creates a private root `.env` if one does not exist, validates the Compose configuration, then builds and starts the services. It generates local secrets. GitHub OAuth is optional for local startup; configure its client ID and secret in `.env` if you want to test that provider. Google OAuth credentials must also be configured in the Laravel environment if that provider is used.

Equivalent Docker command after configuring `.env`:

```bash
docker compose up -d --build
```

Open `https://localhost:8443`. The development TLS certificate may produce a browser warning. The HTTP endpoint on port `8080` redirects to HTTPS.

Useful operations from the repository root:

```bash
docker compose ps
docker compose logs -f
docker compose logs -f auth-service game-service
docker compose down
```

Laravel migrations run when the `auth-service` container starts. MySQL data is kept in the named `mysql_data` volume when containers are stopped; removing volumes deletes persisted data.

### Run the web frontend and game service in development mode

The main frontend, game client, and game server are separate npm packages. Run each command from its package directory in a separate terminal.

Main frontend:

```bash
cd frontend
npm ci
npm run dev
```

Vite's default development URL is `http://localhost:5173`.

Game client:

```bash
cd game-service
npm ci
npm run dev
```

The game-service Vite development configuration uses port `8080`.

Online game server:

```bash
cd game-service
npm run server
```

The game server listens on port `3000`. In development, the game client connects to `http://localhost:3000`. The Laravel/MySQL services must also be running for website authentication and persistence.

### Restore JavaScript dependencies

Run `npm ci` in whichever package directory you need to restore:

```bash
cd frontend && npm ci
cd ../game-service && npm ci
```

### Stop and troubleshoot

Stop development processes with `Ctrl+C` in their terminals. Stop the Compose stack with `docker compose down`.

Check common development ports:

```bash
ss -ltnp | grep -E ':(5173|8000|8080|3000|3306|8443)\b' || true
```

If a port is occupied, identify the process and stop only the intended process. Do not remove Compose volumes unless you intend to delete their data.

## Usage

1. Open the application at `https://localhost:8443`.
2. Register or sign in. Google and GitHub sign-in depend on configured OAuth credentials.
3. Use the profile/settings pages to manage profile data and security settings.
4. Open **Play** and launch the regular online game or offline game.
5. In online mode, select a character and map, then wait for the other required players to join.
6. Matches are configured for 2 or 4 players, depending on the selected map.
7. Review available profile statistics, match history, friends, and leaderboard pages.

### Default game controls

The bindings are defined in `game-service/public/config/keymap.json`:

| Action | Key |
|---|---|
| Move left | `A` |
| Move right | `D` |
| Jump | `Space` |
| Primary attack | `F` |
| Secondary action | `E` |
| Special | `R` |
| Dodge | `Shift` |
| Show scores | `Tab` |

## API Documentation

The Laravel authenticated application routes are under `/api`. Routes below are derived from `auth-service/routes/api.php`; most profile and game-management routes require `auth:sanctum`.

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/register` | Register | Web/session middleware |
| POST | `/api/login` | Log in | Web/session middleware |
| POST | `/api/2fa/challenge` | Submit a two-factor challenge | Web/session middleware |
| GET | `/api/user` | Current authenticated user | Authenticated |
| POST | `/api/logout` | Log out | Authenticated |
| GET / PUT | `/api/profile` | Read or update the profile | Authenticated |
| POST | `/api/profile/avatar` | Upload an avatar | Authenticated |
| PATCH | `/api/profile/avatar/preset` | Select a preset avatar | Authenticated |
| GET / POST | `/api/friends` | List friends or add a friend | Authenticated |
| DELETE | `/api/friends/{friend}` | Remove a friend | Authenticated |
| GET / POST | `/api/match-history` | Read or record match history | Authenticated |
| GET | `/api/leaderboard` | Read leaderboard data | Authenticated |
| POST | `/api/matches` | Match endpoint route | Authenticated; controller is currently a stub |

The development application routes are served by Laravel on port `8000` inside Compose and are routed through Nginx in the full deployment.

## Testing and Quality Assurance

- **Backend:** Laravel/PHPUnit tests are under `auth-service/tests`. Run `cd auth-service && composer test`.
- **Frontend:** `cd frontend && npm run lint` and `npm run build`.
- **Game client:** `cd game-service && npm run dev`.

The Composer `test` script runs Pint checks, PHPStan, and Laravel tests. These commands require the corresponding dependencies to be installed.


## Security and Privacy

- Laravel's `User` model hashes passwords and hides password, remember-token, and two-factor fields from serialization.
- Two-factor secrets are encrypted by the model cast; Fortify provides the two-factor authentication support.
- OAuth callback routes accept Google and GitHub providers.
- Protected API routes use Sanctum authentication. The API does not expose a documented API-key scheme.
- Nginx is configured for TLS 1.2/1.3 and HTTPS routing in the Compose deployment.
- The frontend contains Privacy Policy and Terms of Service pages; review their content before production use.
- Local credentials and generated keys belong in the ignored `.env`, not in source control or this README.


## Individual Contributions

The repository does not provide a verified mapping of team members to features or commits.

| Member / 42 login | Features, modules, and components contributed | Challenges faced |
|---|---|---|
| danoguer | Devops | Project integration and monitoring |
| gongarci | Frontend | Mobile screen adaptation |
| ikulik | Game Module | Lockstep synchronization, game design |
| razamora | Backend | 2FA, OAuth, Match statistics |

## Resources and AI Usage

### Technical resources

- [42 Ft_Transcendence repository](https://github.com/GGbass/Ft_Transcendence)
- [Laravel documentation](https://laravel.com/docs)
- [PHP documentation](https://www.php.net/docs.php)
- [MySQL documentation](https://dev.mysql.com/doc/)
- [Phaser documentation](https://docs.phaser.io/)
- [Matter.js documentation](https://brm.io/matter-js/docs/)
- [Socket.IO documentation](https://socket.io/docs/v4/)
- [TypeScript documentation](https://www.typescriptlang.org/docs/)
- [Docker documentation](https://docs.docker.com/)
- [Prometheus documentation](https://prometheus.io/docs/)
- [Grafana documentation](https://grafana.com/docs/)

### AI usage

Copilot/AI assistance has been used in this project collaboration for concept-level learning, brainstorm and code debugging. Some code was generated for auxilary functions and scripts. Also used for configuration files, writing tests and generating a readme template.


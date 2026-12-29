# Microservices and Web Development starter

## 🧭 งาน Action

- [วิชา IP (Internet Programming)](docs/microservices/actions.md)
- [วิชา MD (Web Development)](docs/web/actions.md)

## เกี่ยวกับ Repository

This repository is a student starting point for two courses. Each course has an independent package and Bun lockfile; shared development guidance is in [docs/index.md](docs/index.md). Weekly lessons and assignment instructions are provided separately by the instructor.

## Before starting

For Windows users, the course setup uses **WSL with Ubuntu or Debian**. Run the commands in this README in the WSL terminal. Install Git inside WSL before cloning. The setup script installs **Bun 1.4.2** and a supported **Node.js** version inside the same distro when needed.

Clone this repository, or the copy assigned by the instructor, into your WSL home directory:

```bash
cd ~
git clone https://github.com/thanathonSO/IP-MD-Work-Lab-GodJa.git
cd IP-MD-Work-Lab-GodJa
```

A private repository requires GitHub access. See [toolchain](docs/toolchain.md) for the pinned versions.

## Set up both courses

From the repository root in WSL, run:

```bash
bash scripts/setup-wsl.sh
```

The script installs missing system tools and the latest Node.js LTS if Node.js is missing or older than 22.17. It uses the course's pinned Bun version to install both packages from their lockfiles, then installs Chromium and its system libraries for Playwright. If a system package step needs administrator permissions, it will prompt for your WSL `sudo` password. Run the setup command as your regular WSL user.

If a different Bun version is already installed, setup uses a separate copy. To use that copy for the commands below in a later terminal, run:

```bash
export PATH="${XDG_DATA_HOME:-$HOME/.local/share}/course-setup/bun-1.4.2/bin:$PATH"
```

See [testing](docs/testing.md) for browser setup troubleshooting.

## Start Microservices

After setup, run from the repository root:

```sh
cd microservices
bun run db:migrate
bun run db:seed
bun run check
bun run dev
```

The API runs on `http://localhost:3000` by default and serves `GET /health` and `GET /api/v1/catalog/products`. The catalog route reads sample products from memory. SQLite migration and seed commands prepare `microservices/data/catalog.sqlite`. Stop the server with Ctrl+C.

## Start Web

Open another terminal at the repository root:

```sh
cd web
bun run check
bun run dev
```

Open the development URL printed by Vite. The page uses sample data; it does not connect to Microservices. `check` includes a production build and Chromium E2E tests. If browser libraries are missing, follow [testing](docs/testing.md) before retrying. Stop the server with Ctrl+C.

## Work with an AI agent

Open the repository root so the agent can read [AGENTS.md](AGENTS.md). Give it a concrete task and a course scope. For another agent or session, use [handoff](docs/handoff.md) and the short [agent prompts](docs/agent-prompts.md). Read the relevant [skill workflow](docs/ai-skills.md) for framework work.

Change only the assigned course package. Keep shared development documents and API handoffs in English. Follow [testing](docs/testing.md), and report checks that could not run.

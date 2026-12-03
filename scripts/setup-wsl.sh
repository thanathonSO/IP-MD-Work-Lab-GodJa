#!/usr/bin/env bash
set -eo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."

if ! command -v apt-get >/dev/null || ! command -v dpkg-query >/dev/null; then
  echo "Use this script in Ubuntu or Debian. See README.md for other environments." >&2
  exit 1
fi

missing_packages=()
for package in ca-certificates curl libatomic1 tar unzip xz-utils; do
  if [[ $(dpkg-query -W -f='${db:Status-Status}' "$package" 2>/dev/null) != installed ]]; then
    missing_packages+=("$package")
  fi
done

if (( ${#missing_packages[@]} )); then
  apt=(apt-get)
  if (( EUID != 0 )); then
    apt=(sudo apt-get)
  fi
  "${apt[@]}" update
  "${apt[@]}" install -y "${missing_packages[@]}"
fi

node_is_supported() {
  node -e 'const [major, minor] = process.versions.node.split(".").map(Number); process.exit(major > 22 || (major === 22 && minor >= 17) ? 0 : 1)' >/dev/null 2>&1
}

if ! node_is_supported; then
  export NVM_DIR="${NVM_DIR:-${XDG_CONFIG_HOME:+$XDG_CONFIG_HOME/nvm}}"
  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  if [[ ! -s "$NVM_DIR/nvm.sh" ]]; then
    mkdir -p "$NVM_DIR"
    curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.41.0/install.sh | bash
  fi
  source "$NVM_DIR/nvm.sh" --no-use
  nvm install --lts
fi

bun_version=$(node -p 'require("./microservices/package.json").packageManager.split("@").at(-1)')
if [[ $(bun --version 2>/dev/null || true) != "$bun_version" ]]; then
  bun_directory="${BUN_INSTALL:-$HOME/.bun}"
  if command -v bun >/dev/null || [[ -x "$bun_directory/bin/bun" && $("$bun_directory/bin/bun" --version) != "$bun_version" ]]; then
    bun_directory="${XDG_DATA_HOME:-$HOME/.local/share}/course-setup/bun-$bun_version"
  fi
  if [[ ! -x "$bun_directory/bin/bun" ]]; then
    curl -fsSL https://bun.com/install | BUN_INSTALL="$bun_directory" bash -s -- "bun-v$bun_version"
  fi
  export PATH="$bun_directory/bin:$PATH"
fi

if [[ $(bun --version) != "$bun_version" ]]; then
  echo "Setup requires Bun $bun_version." >&2
  exit 1
fi

printf '\nInstalling Microservices dependencies...\n'
(
  cd microservices
  bun install --frozen-lockfile
)

printf '\nInstalling Web dependencies and Playwright Chromium...\n'
(
  cd web
  bun install --frozen-lockfile
  bun run test:e2e:install --with-deps
)

printf '\nSetup complete.\n'

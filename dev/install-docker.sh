#!/usr/bin/env bash
# One-time: Docker Engine + compose in this WSL Ubuntu, for the throwaway dev Immich.
# Uses Ubuntu's own packages (Docker's apt repo may not cover this Ubuntu release yet).
# Undo: sudo apt remove docker.io docker-compose-v2 && sudo gpasswd -d "$SUDO_USER" docker
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Run with sudo: sudo $0"; exit 1; }
apt-get update
apt-get install -y docker.io docker-compose-v2
systemctl enable --now docker
usermod -aG docker "${SUDO_USER:?run via sudo}"
docker version --format 'Docker {{.Server.Version}} OK'
echo "Done. Open a new WSL terminal (or run: newgrp docker) so the docker group applies."

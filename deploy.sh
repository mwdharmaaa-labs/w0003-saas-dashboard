#!/usr/bin/env sh
set -eu

MEM_AVAIL_KB=$(awk '/MemAvailable/ {print $2}' /proc/meminfo)
CPU_TOTAL=$(nproc)
MEM_HALF_MB=$(( MEM_AVAIL_KB / 1024 / 2 ))
if [ "$MEM_HALF_MB" -lt 256 ]; then
  echo "Insufficient free memory (${MEM_HALF_MB}MB cap < 256MB floor)." >&2
  exit 1
fi
CPU_HALF=$(awk -v c="$CPU_TOTAL" 'BEGIN { v = c / 2; if (v < 0.5) v = 0.5; printf "%.1f", v }')

export DOCKER_MEM_LIMIT="${MEM_HALF_MB}m"
export DOCKER_CPU_LIMIT="$CPU_HALF"
export APP_PORT="${APP_PORT:-4183}"

docker compose up --build -d
echo "Monopulse running at http://127.0.0.1:${APP_PORT} (cap: ${DOCKER_CPU_LIMIT} CPU, ${DOCKER_MEM_LIMIT} RAM)"

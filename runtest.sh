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

docker run --rm \
  --network none \
  --cpus "$CPU_HALF" \
  --memory "${MEM_HALF_MB}m" \
  --memory-swap "${MEM_HALF_MB}m" \
  -u "$(id -u):$(id -g)" \
  -v "$(pwd):/app" \
  -w /app \
  node:24-alpine \
  sh -c "npm run typecheck && npm run test && npm run build"

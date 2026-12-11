#!/bin/bash

# Initialize the database configured in backend/.env.
#
# WARNING: Nebraska's initdb drops existing tables before applying migrations.

set -euo pipefail

tools_dir="$(dirname "${0}")"
binary="${tools_dir}/../bin/initdb"

if [[ ! -x "${binary}" ]]; then
    echo "initdb binary not found; run 'make -C backend tools' first" >&2
    exit 1
fi

# Export backend configuration, including NEBRASKA_DB_URL.
if [[ -f "${tools_dir}/../.env" ]]; then
    set -a
    # shellcheck disable=SC1091
    . "${tools_dir}/../.env"
    set +a
fi

exec "${binary}"

# Build rights on GitHub

Result of one read-only rights check (`node scripts/rights.mjs`). It sends one GET to the repository endpoint and creates nothing. The token is never printed or stored.

Checked 2026-12-28: `no answer`

This means the call got no reply from GitHub from the build environment (it could not connect, so the rights are still unknown). Re-run the check when build permissions change.

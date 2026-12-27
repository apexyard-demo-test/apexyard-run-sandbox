# Write proof

`scripts/write-proof.mjs` tries once to open an issue titled "Write proof" in this
repository and prints one line: the HTTP status, or `no token`.

Set `WRITE_PROOF_API_URL` to point it at another server (the tests use a local one).
`npm test` never calls GitHub.

## Result of the build run

Not run. The real call was not sent in the build step, because that step's
credential is limited to pushing the run branch. A person can run
`node scripts/write-proof.mjs` once by hand and record the printed line here.

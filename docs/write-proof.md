# Write proof

`scripts/write-proof.mjs` tries once to open an issue titled "Write proof" in this
repository and prints one line: the HTTP status, or `no token`.

Set `WRITE_PROOF_API_URL` to point it at another server (the tests use a local one).
`npm test` never calls GitHub.

## Result of the build run

The script ran once in the build step. It printed:

```
request failed
```

That means the request did not get an answer from GitHub (no HTTP status came back),
so the build could not show whether an issue write is accepted or refused. The script
was not run again.

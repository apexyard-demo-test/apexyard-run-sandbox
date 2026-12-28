# ApexYard run sandbox

A small public test app for ApexYard hosted runs on staging. It holds no real data.

- `npm start` serves the page on port 3000 (set `PORT` to change it).
- `npm test` runs the unit tests.

The page adds two numbers through `GET /api/sum?a=<n>&b=<n>`.
When both inputs and the result are whole numbers, the response also holds `"parity": "even"` or `"odd"`, and the page shows a line under the result.

`GET /api/subtract?a=<n>&b=<n>` returns `{ "result": a - b }`. It returns status 400 when an input is not a number.

`GET /api/divide?a=<n>&b=<n>` returns `{ "result": a / b }` rounded to at most 2 decimal places. It returns status 400 with `Cannot divide by zero` when b is zero, and with `a and b must be numbers` when an input is not a number. The page has a divide form.

# ApexYard run sandbox

A small public test app for ApexYard hosted runs on staging. It holds no real data.

- `npm start` serves the page on port 3000 (set `PORT` to change it).
- `npm test` runs the unit tests.

The page adds two numbers through `GET /api/sum?a=<n>&b=<n>`.

`GET /api/subtract?a=<n>&b=<n>` returns `{ "result": a - b }`. It returns status 400 when an input is not a number.

`GET /api/divide?a=<n>&b=<n>` returns `{ "result": a / b }` rounded to at most 2 decimal places. It returns status 400 with `Cannot divide by zero` when b is zero, and with `a and b must be numbers` when an input is not a number. The page has a divide form.

## Architecture

The diagrams use the C4 model. The first shows the app in its surroundings. The second shows what runs inside it.

```mermaid
C4Context
  title Run sandbox - system context
  Person(user, "User", "Uses the calculator page")
  System(app, "Run sandbox", "Small calculator app: sum, subtract and divide calculations")
  Rel(user, app, "Uses", "HTTP")
```

```mermaid
C4Container
  title Run sandbox - containers
  Person(user, "User", "Uses the calculator page")
  System_Boundary(app, "Run sandbox") {
    Container(page, "Calculator page", "HTML", "Sum and divide forms (index.html)")
    Container(server, "Web server", "Node.js", "Serves the page at / and the calculation endpoints /api/sum, /api/subtract and /api/divide (server.js)")
  }
  Rel(user, page, "Uses")
  Rel(page, server, "Calls", "HTTP/JSON")
```

# Playwright API Automation

API-only tests using Playwright Test, TypeScript and Ajv. The `ProductsClient` wraps endpoints, much like a Page Object wraps browser interactions. A fixture creates and cleans up each test product.

Hands-on portfolio demo, built with AI assistance.

Each project has its own copy of the same in-memory Products API. The server binds to `127.0.0.1:3210` and seeds 13 synthetic products. Writes really change the in-memory state; restarting the server resets it. The suites check the demo's behavior, not a production service. No API key, external API, or browser is needed. The first dependency install needs internet access.

Run one project at a time because all three use port 3210. If the address is in use, stop the other demo before starting this one.

## Test cases

| # | API call(s) | Expected behavior |
|---|---|---|
| 1 | `GET /products?limit=10&skip=1` | List honors pagination and starts at the second seeded product. |
| 2 | `GET /products/1` | Returns the requested ID and validates the product JSON Schema. |
| 3 | `GET /products/search?q=phone` | Every returned title matches the search term. |
| 4 | `POST → GET` | Creates a synthetic product and verifies that it can be read back. |
| 5 | `PUT → PATCH → GET` | Replaces supplied fields, then changes the price without dropping untouched fields. |
| 6 | `DELETE → GET` | Deletes the created product and verifies the next read returns 404. |
| 7 | `GET /products/999999` | Unknown ID returns 404 and the expected error response. |
| 8 | `POST /products/add` | Negative price returns 400 and the expected error response. |

## Run

Requires Node.js 22+ with npm. No Playwright browser download is required.

```sh
npm ci
npm run typecheck
npm test
```

Playwright starts and stops the mock automatically. The suite lives in `tests/products.spec.ts`, the API client in `clients/products.client.ts`, and the JSON Schema in `mock/product-schema.json`.

JUnit XML is written to `reports/playwright.xml`. Allure results are in `reports/allure-results`; to view them, run `allure serve reports/allure-results` with the Allure CLI installed. Remove the existing Allure results folder first if you want the report to show only the next run.

## GitHub Actions and Allure

The workflow runs on pushes and pull requests targeting `main`, and can also be started manually. It tests only the loopback mock. No API credentials, browser install or external deployment are needed. The workflow builds an Allure HTML report and tries to upload it even if tests fail, provided the runner produced test results.

In **Actions**, open the run and download `playwright-allure-report` under **Artifacts**. Artifacts are retained for 14 days. Extract the ZIP and serve the `allure-report` directory with `allure open allure-report` or a local HTTP server.

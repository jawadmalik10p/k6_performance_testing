# K6 Performance Testing Framework

This project is a complete K6 performance test suite for the JSONPlaceholder public API. It includes two load scenarios, reusable configuration, shared data fixtures, response checks, pass/fail thresholds, HTML report generation, and a GitHub Actions pipeline.

## Target

- Base URL: `https://jsonplaceholder.typicode.com`
- Override locally with `BASE_URL=https://your-api.example.com`
- Primary endpoints:
  - `GET /posts/{id}`
  - `GET /posts/{id}/comments`
  - `GET /posts?userId={userId}`

## Folder Structure

```text
.
├── .github/workflows/        # CI pipeline that runs both K6 scenarios
├── config/                   # Shared load profiles and thresholds
├── data/                     # JSON fixture data loaded with SharedArray
├── reports/                  # Generated HTML and JSON reports
├── tests/                    # K6 scenario entry points
└── utils/                    # Shared HTTP checks and report generation
```

The structure keeps scenario scripts small. Common thresholds and ramping profiles live in `config/`, while reusable response checks and report helpers live in `utils/`. Test data is stored separately in `data/` and loaded once per test process with K6 `SharedArray`.

## Scenarios

### 1. Steady Load Test

File: `tests/load-test.js`

This scenario simulates normal sustained read traffic:

- Ramp to 5 virtual users for 30 seconds
- Hold 10 virtual users for 1 minute
- Ramp down for 30 seconds
- Exercises post details and comments endpoints

### 2. Spike Test

File: `tests/spike-test.js`

This scenario simulates a sudden traffic burst:

- Start at 5 virtual users
- Spike to 40 virtual users
- Hold the spike briefly
- Ramp back down
- Exercises user-filtered post lists and post details

## Checks and Thresholds

Each request validates:

- Expected HTTP status is `200`
- Response content type is JSON
- Response body is not empty

Default thresholds:

- `http_req_failed`: less than 1%
- `http_req_duration`: p95 under 750 ms and p99 under 1500 ms
- `checks`: above 98%

The spike test relaxes response-time thresholds slightly because burst traffic can produce higher latency.

## Run Locally

Install K6 first:

- Windows: `winget install k6.k6`
- macOS: `brew install k6`
- Linux: follow the K6 install guide for your distribution

Then run:

```bash
k6 run tests/load-test.js
k6 run tests/spike-test.js
```

To point the suite at another compatible API:

```bash
BASE_URL=https://your-api.example.com k6 run tests/load-test.js
```

On PowerShell:

```powershell
$env:BASE_URL = "https://your-api.example.com"
k6 run tests/load-test.js
```

## Reports

Each run writes:

- HTML report in `reports/*-summary.html`
- Raw JSON summary in `reports/*-summary.json`
- Console summary with the key pass/fail metrics

Example:

```bash
k6 run tests/load-test.js
```

Creates:

```text
reports/load-test-summary.html
reports/load-test-summary.json
```

## CI/CD

The GitHub Actions workflow in `.github/workflows/performance-tests.yml` runs both scenarios on every push to `main`, every pull request, and manual dispatch. It uses the official `grafana/k6` Docker image and uploads the generated reports as workflow artifacts.

## Submission Checklist

- Git repository link: push this folder to GitHub or another Git host.
- HTML report: run at least one scenario and include the generated report from `reports/`.
- README: this file explains the folder structure, scenarios, checks, thresholds, and run commands.
- Written explanation: see `WRITTEN-EXPLANATION.md` for the submission narrative.

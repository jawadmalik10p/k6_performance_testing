# Written Explanation

## Project Overview

This project implements a K6 performance testing framework for the JSONPlaceholder public API. The goal is to demonstrate a reusable structure for testing API performance, validating responses, enforcing pass/fail thresholds, and producing reports that can be submitted with the repository.

I selected JSONPlaceholder because it is a stable public API with simple read endpoints. This keeps the focus on the performance testing framework instead of authentication, setup, or test-environment complexity.

## Target Application

The target is:

```text
https://jsonplaceholder.typicode.com
```

The tested endpoints are:

```text
GET /posts/{id}
GET /posts/{id}/comments
GET /posts?userId={userId}
```

These endpoints represent common read-only API behavior: retrieving one resource, retrieving related child resources, and filtering a list by query parameter.

## Folder Structure

The project is organized as follows:

```text
config/   Shared load profiles and common thresholds
data/     Test input data used by the scenarios
tests/    K6 scenario entry points
utils/    Reusable HTTP checks and report generation helpers
reports/  Generated HTML and JSON summaries
```

This layout separates test behavior from configuration and shared helpers. It also makes the framework easier to extend. For example, a new scenario can reuse the same thresholds, fixtures, checks, and reporting logic.

## Scenario 1: Steady Load Test

The steady load test is implemented in:

```text
tests/load-test.js
```

It simulates normal read traffic by gradually increasing virtual users, holding a small steady load, and then ramping down. During each iteration, the script requests a post detail endpoint and the comments for that post.

This scenario is useful for checking whether the API behaves reliably under expected day-to-day usage.

## Scenario 2: Spike Test

The spike test is implemented in:

```text
tests/spike-test.js
```

It simulates a sudden burst of traffic by quickly increasing virtual users to a higher level. The scenario requests filtered post lists and individual post details.

This scenario is useful for observing how the API responds when traffic increases suddenly, such as during a launch, promotion, or unexpected usage spike.

## Data-Driven Testing

The project uses test data from:

```text
data/posts.json
```

Both scenarios load this data using K6 `SharedArray`. `SharedArray` is appropriate because the fixture data is read-only and can be shared efficiently across virtual users. This avoids reparsing the same JSON data repeatedly during the test.

## Checks

Each API response is validated with reusable checks from:

```text
utils/http.js
```

The checks confirm:

```text
The HTTP status is 200
The response content type is JSON
The response body is not empty
```

These checks ensure the API is not only responding quickly, but also returning the expected type of response.

## Thresholds

Thresholds are defined in:

```text
config/loadProfiles.js
```

The common thresholds are:

```text
http_req_failed rate must be below 1%
http_req_duration p95 must be below 750 ms
http_req_duration p99 must be below 1500 ms
checks pass rate must be above 98%
```

The spike test uses slightly relaxed response-time thresholds because sudden traffic bursts can reasonably cause higher tail latency. K6 will fail the run if a threshold is not met, which makes these thresholds useful for both local testing and CI/CD.

## Reporting

The reporting helper is implemented in:

```text
utils/report.js
```

Each scenario uses K6 `handleSummary` to generate:

```text
HTML summary report
JSON raw summary
Console summary
```

The HTML report satisfies the assignment requirement for a submitted performance report, while the JSON report keeps the raw results available for deeper analysis.

## CI/CD

The GitHub Actions workflow is located at:

```text
.github/workflows/performance-tests.yml
```

It runs both K6 scenarios on pushes, pull requests, and manual workflow dispatch. The workflow uses the official `grafana/k6` Docker image and uploads the generated reports as artifacts.

This makes the framework suitable for ongoing use because performance checks can run automatically when code changes.

## Conclusion

This framework meets the assignment requirements by providing two different load scenarios, a clear folder structure, response checks, performance thresholds, report generation, and CI/CD support. It is intentionally modular so that additional endpoints, scenarios, or environments can be added with minimal changes.

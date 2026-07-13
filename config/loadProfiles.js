// Shared pass/fail gates. K6 exits with a non-zero status when any threshold fails,
// which makes these useful both locally and in CI.
export const commonThresholds = {
  http_req_failed: ['rate<0.01'],
  http_req_duration: ['p(95)<750', 'p(99)<1500'],
  checks: ['rate>0.98'],
};

// Normal traffic profile: gradual ramp up, short steady period, then ramp down.
export const smokeLoadProfile = {
  executor: 'ramping-vus',
  stages: [
    { duration: '30s', target: 5 },
    { duration: '1m', target: 10 },
    { duration: '30s', target: 0 },
  ],
  gracefulRampDown: '15s',
};

// Burst traffic profile: quickly pushes the API to a higher concurrent-user level.
export const spikeLoadProfile = {
  executor: 'ramping-vus',
  stages: [
    { duration: '15s', target: 5 },
    { duration: '20s', target: 40 },
    { duration: '30s', target: 40 },
    { duration: '20s', target: 5 },
    { duration: '15s', target: 0 },
  ],
  gracefulRampDown: '15s',
};

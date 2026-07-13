import { check } from 'k6';

// BASE_URL is configurable so the same framework can be reused for another API.
export const BASE_URL = __ENV.BASE_URL || 'https://jsonplaceholder.typicode.com';

export function expectJsonResponse(response, expectedStatus = 200) {
  // These checks validate both availability and basic response correctness.
  return check(response, {
    [`status is ${expectedStatus}`]: (res) => res.status === expectedStatus,
    'content type is json': (res) =>
      String(res.headers['Content-Type'] || '').includes('application/json'),
    'body is not empty': (res) => Boolean(res.body && res.body.length > 0),
  });
}

export function pickCircular(items, index) {
  // Reuses fixture rows evenly across virtual users and iterations.
  return items[index % items.length];
}

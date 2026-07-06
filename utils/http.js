import { check } from 'k6';

export const BASE_URL = __ENV.BASE_URL || 'https://jsonplaceholder.typicode.com';

export function expectJsonResponse(response, expectedStatus = 200) {
  return check(response, {
    [`status is ${expectedStatus}`]: (res) => res.status === expectedStatus,
    'content type is json': (res) =>
      String(res.headers['Content-Type'] || '').includes('application/json'),
    'body is not empty': (res) => Boolean(res.body && res.body.length > 0),
  });
}

export function pickCircular(items, index) {
  return items[index % items.length];
}


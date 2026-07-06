import http from 'k6/http';
import { group, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { commonThresholds, smokeLoadProfile } from '../config/loadProfiles.js';
import { BASE_URL, expectJsonResponse, pickCircular } from '../utils/http.js';
import { htmlReport, summaryText } from '../utils/report.js';

const posts = new SharedArray('post fixtures', () => JSON.parse(open('../data/posts.json')));

export const options = {
  scenarios: {
    steady_read_load: smokeLoadProfile,
  },
  thresholds: commonThresholds,
};

export default function () {
  const fixture = pickCircular(posts, __ITER);

  group('read post details', () => {
    const response = http.get(`${BASE_URL}/posts/${fixture.id}`, {
      tags: { endpoint: 'post_detail' },
    });
    expectJsonResponse(response);
  });

  group('read post comments', () => {
    const response = http.get(`${BASE_URL}/posts/${fixture.id}/comments`, {
      tags: { endpoint: 'post_comments' },
    });
    expectJsonResponse(response);
  });

  sleep(1);
}

export function handleSummary(data) {
  return {
    stdout: summaryText(data),
    'reports/load-test-summary.html': htmlReport(data, 'K6 Load Test Summary'),
    'reports/load-test-summary.json': JSON.stringify(data, null, 2),
  };
}


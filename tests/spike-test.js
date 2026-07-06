import http from 'k6/http';
import { group, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { commonThresholds, spikeLoadProfile } from '../config/loadProfiles.js';
import { BASE_URL, expectJsonResponse, pickCircular } from '../utils/http.js';
import { htmlReport, summaryText } from '../utils/report.js';

const posts = new SharedArray('post fixtures', () => JSON.parse(open('../data/posts.json')));

export const options = {
  scenarios: {
    sudden_read_spike: spikeLoadProfile,
  },
  thresholds: {
    ...commonThresholds,
    http_req_duration: ['p(95)<1000', 'p(99)<2000'],
  },
};

export default function () {
  const fixture = pickCircular(posts, __ITER + __VU);

  group('browse posts index', () => {
    const response = http.get(`${BASE_URL}/posts?userId=${fixture.userId}`, {
      tags: { endpoint: 'posts_by_user' },
    });
    expectJsonResponse(response);
  });

  group('read individual post under spike', () => {
    const response = http.get(`${BASE_URL}/posts/${fixture.id}`, {
      tags: { endpoint: 'post_detail_spike' },
    });
    expectJsonResponse(response);
  });

  sleep(0.5);
}

export function handleSummary(data) {
  return {
    stdout: summaryText(data),
    'reports/spike-test-summary.html': htmlReport(data, 'K6 Spike Test Summary'),
    'reports/spike-test-summary.json': JSON.stringify(data, null, 2),
  };
}


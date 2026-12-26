/// <reference types="bun" />

import { expect, test } from 'bun:test';
import { load } from '../src/routes/week7/+page';

const resource = { id: 'res-201', code: 'ADP-USB-C-01', name: 'USB-C Adapter', isActive: true };

const cases = [
  {
    name: 'ready',
    respond: () => Response.json([resource]),
    expected: { state: 'ready', resources: [resource], message: '' },
  },
  {
    name: 'empty',
    respond: () => Response.json([]),
    expected: { state: 'empty', resources: [], message: '' },
  },
  {
    name: 'http-error',
    respond: () => new Response('Unavailable', { status: 503 }),
    expected: { state: 'http-error', resources: [], message: 'HTTP 503' },
  },
  {
    name: 'invalid-data',
    respond: () => Response.json([{ ...resource, isActive: 'true' }]),
    expected: { state: 'invalid-data', resources: [], message: 'ข้อมูลตัวอย่างไม่ตรงรูปแบบ' },
  },
  {
    name: 'network-error when fetch rejects',
    respond: () => {
      throw new TypeError('Failed to fetch');
    },
    expected: { state: 'network-error', resources: [], message: 'โหลดข้อมูลตัวอย่างไม่สำเร็จ' },
  },
  {
    name: 'network-error when the response is not JSON',
    respond: () => new Response('{'),
    expected: { state: 'network-error', resources: [], message: 'โหลดข้อมูลตัวอย่างไม่สำเร็จ' },
  },
];

test.each(cases)('$name', async ({ respond, expected }) => {
  const requests: string[] = [];
  const event = {
    fetch: async (url: string) => {
      requests.push(url);
      return respond();
    },
  } as Parameters<typeof load>[0];

  expect(await load(event)).toEqual(expected);
  expect(requests).toEqual(['/week7/resources.json']);
});

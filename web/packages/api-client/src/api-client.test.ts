import { describe, expect, it } from 'vitest';
import { failureOfResponse } from './api-client';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

describe('failureOfResponse', () => {
  it.each([
    {
      name: 'a 404 with an errors body is a refusal carrying its fields',
      status: 404,
      body: JSON.stringify({ errors: { DesignRefused: ['gone'] } }),
      expected: {
        kind: 'refused',
        status: 404,
        fields: [{ field: 'designRefused', message: 'gone' }],
        payload: { errors: { DesignRefused: ['gone'] } },
      },
    },
    {
      name: 'a 404 without a body is a plain status',
      status: 404,
      body: null,
      expected: { kind: 'status', status: 404 },
    },
    {
      name: 'a 404 whose body has no errors is a plain status',
      status: 404,
      body: JSON.stringify({ title: 'Not Found' }),
      expected: { kind: 'status', status: 404 },
    },
    {
      name: 'a 500 with an errors body stays a status',
      status: 500,
      body: JSON.stringify({ errors: { Field: ['broken'] } }),
      expected: { kind: 'status', status: 500 },
    },
    {
      name: 'a 422 with an errors body is a refusal',
      status: 422,
      body: JSON.stringify({ errors: { PathData: ['bad'] } }),
      expected: {
        kind: 'refused',
        status: 422,
        fields: [{ field: 'pathData', message: 'bad' }],
        payload: { errors: { PathData: ['bad'] } },
      },
    },
    {
      name: 'a 409 with malformed json is a plain status',
      status: 409,
      body: '{not json',
      expected: { kind: 'status', status: 409 },
    },
    {
      name: 'a 401 is unauthorized whatever the body',
      status: 401,
      body: JSON.stringify({ errors: { Field: ['x'] } }),
      expected: { kind: 'unauthorized' },
    },
    {
      name: 'a 429 is throttled',
      status: 429,
      body: null,
      expected: { kind: 'throttled' },
    },
  ])('$name', async ({ status, body, expected }) => {
    const response = new Response(body, { status, headers: JSON_HEADERS });

    expect(await failureOfResponse(response)).toEqual(expected);
  });
});

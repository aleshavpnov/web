import assert from 'node:assert/strict'
import { test } from 'node:test'
import { z } from 'zod'

import { rotateAccess } from './client.ts'

test('отправляет UUID при отключении всех устройств', async (t) => {
	const access = {
		subscriptionUrl: 'https://example.com/s/new',
		subscriptionUrlBackup: null,
		vlessUrl: 'vless://new',
		canUseRouter: false,
		app: null,
	}
	const payload = z.object({ operationId: z.string().uuid() })
	const fetch = t.mock.method(globalThis, 'fetch', async (url: string | URL | Request, init?: RequestInit) => {
		assert.equal(url, '/api/me/access/rotate')
		assert.equal(init?.method, 'POST')

		const body = payload.safeParse(JSON.parse(String(init?.body ?? 'null')))

		return body.success && new Headers(init?.headers).get('content-type') === 'application/json'
			? Response.json(access)
			: Response.json({ error: 'operationId должен быть UUID' }, { status: 400 })
	})

	assert.deepEqual(await rotateAccess(), access)
	assert.equal(fetch.mock.callCount(), 1)
})

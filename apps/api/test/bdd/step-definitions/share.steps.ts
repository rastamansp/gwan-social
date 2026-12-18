import assert from 'node:assert'
import { Then, When } from '@cucumber/cucumber'
import request from 'supertest'
import { ApiBddWorld } from '../support/world'

When('guardo o id do utilizador autenticado', async function (this: ApiBddWorld) {
  assert.ok(this.accessToken)
  const res = await request(this.server).get('/api/v1/me').set('Authorization', `Bearer ${this.accessToken}`)
  assert.strictEqual(res.status, 200)
  const id = (res.body as { id?: string }).id
  assert.ok(typeof id === 'string' && id.length > 0, 'GET /me sem id')
  this.testUserId = id
})

When('peço a prévia do perfil desse utilizador', async function (this: ApiBddWorld) {
  assert.ok(this.testUserId)
  const res = await request(this.server).get(`/api/v1/share/user/${this.testUserId}`)
  this.lastStatus = res.status
  this.lastBody = res.body
  this.lastText = res.text
  this.lastContentType = String(res.headers['content-type'] ?? '')
})

Then('a resposta deve ser HTML', function (this: ApiBddWorld) {
  assert.match(this.lastContentType ?? '', /^text\/html/)
})

Then('o HTML deve conter {string}', function (this: ApiBddWorld, fragment: string) {
  assert.ok(this.lastText?.includes(fragment), `HTML sem "${fragment}"`)
})

Then('o HTML não deve conter {string}', function (this: ApiBddWorld, fragment: string) {
  assert.ok(!this.lastText?.includes(fragment), `HTML contém "${fragment}"`)
})

import assert from 'node:assert'
import { Given, Then, When } from '@cucumber/cucumber'
import request from 'supertest'
import { ApiBddWorld } from '../support/world'

type InteractionBody = {
  id: string
  fromUserId: string
  toUserId: string
  status: string
  contextType: string
  direction: string
  confirmedAt: string | null
  declinedAt: string | null
}

function actor(world: ApiBddWorld, alias: string) {
  const a = world.actors.get(alias)
  assert.ok(a, `utilizador "${alias}" não foi criado no cenário`)
  return a
}

async function listFor(world: ApiBddWorld, alias: string, query = ''): Promise<InteractionBody[]> {
  const res = await request(world.server)
    .get(`/api/v1/me/interactions${query}`)
    .set('Authorization', `Bearer ${actor(world, alias).accessToken}`)
  assert.strictEqual(res.status, 200, `GET /me/interactions devolveu ${res.status}`)
  return (res.body as { items: InteractionBody[] }).items
}

Given('que existem os utilizadores {string}, {string} e {string}', async function (
  this: ApiBddWorld,
  first: string,
  second: string,
  third: string,
) {
  for (const alias of [first, second, third]) {
    const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
    const username = `bdd_int_${suffix}`
    const reg = await request(this.server)
      .post('/api/v1/auth/register')
      .set('Content-Type', 'application/json')
      .send({ displayName: `${alias} BDD`, username, password: 'senha_bdd_segura_8' })
    assert.strictEqual(reg.status, 201, `registo de ${alias} devolveu ${reg.status}`)
    const accessToken = (reg.body as { accessToken: string }).accessToken
    const me = await request(this.server).get('/api/v1/me').set('Authorization', `Bearer ${accessToken}`)
    assert.strictEqual(me.status, 200)
    this.actors.set(alias, { id: (me.body as { id: string }).id, accessToken })
  }
})

async function postInteraction(
  world: ApiBddWorld,
  fromAlias: string,
  body: Record<string, unknown>,
): Promise<void> {
  const res = await request(world.server)
    .post('/api/v1/interactions')
    .set('Authorization', `Bearer ${actor(world, fromAlias).accessToken}`)
    .set('Content-Type', 'application/json')
    .send(body)
  world.lastStatus = res.status
  world.lastBody = res.body
  if (res.status === 201) world.lastInteractionId = (res.body as InteractionBody).id
}

When('{string} registra uma interação {string} com {string}', async function (
  this: ApiBddWorld,
  fromAlias: string,
  context: string,
  toAlias: string,
) {
  await postInteraction(this, fromAlias, { toUserId: actor(this, toAlias).id, contextType: context })
})

When('{string} registra uma interação {string} com ela mesma', async function (
  this: ApiBddWorld,
  alias: string,
  context: string,
) {
  await postInteraction(this, alias, { toUserId: actor(this, alias).id, contextType: context })
})

When('{string} registra uma interação {string} com um utilizador inexistente', async function (
  this: ApiBddWorld,
  alias: string,
  context: string,
) {
  await postInteraction(this, alias, { toUserId: 'user_inexistente_bdd', contextType: context })
})

Given('{string} pediu uma interação {string} com {string}', async function (
  this: ApiBddWorld,
  fromAlias: string,
  context: string,
  toAlias: string,
) {
  await postInteraction(this, fromAlias, { toUserId: actor(this, toAlias).id, contextType: context })
  assert.strictEqual(this.lastStatus, 201, `pedido devolveu ${this.lastStatus}`)
})

async function respond(world: ApiBddWorld, alias: string, action: 'confirm' | 'decline', id: string) {
  const res = await request(world.server)
    .post(`/api/v1/interactions/${id}/${action}`)
    .set('Authorization', `Bearer ${actor(world, alias).accessToken}`)
  world.lastStatus = res.status
  world.lastBody = res.body
}

When('{string} confirma essa interação', async function (this: ApiBddWorld, alias: string) {
  assert.ok(this.lastInteractionId)
  await respond(this, alias, 'confirm', this.lastInteractionId)
})

When('{string} recusa essa interação', async function (this: ApiBddWorld, alias: string) {
  assert.ok(this.lastInteractionId)
  await respond(this, alias, 'decline', this.lastInteractionId)
})

When('{string} confirma a interação {string}', async function (this: ApiBddWorld, alias: string, id: string) {
  await respond(this, alias, 'confirm', id)
})

When('faço um POST para confirmar essa interação sem autorização', async function (this: ApiBddWorld) {
  assert.ok(this.lastInteractionId)
  const res = await request(this.server).post(`/api/v1/interactions/${this.lastInteractionId}/confirm`)
  this.lastStatus = res.status
  this.lastBody = res.body
})

Then('a interação devolvida deve ter {string} igual a {string}', function (this: ApiBddWorld, key: string, value: string) {
  assert.ok(this.lastBody !== null && typeof this.lastBody === 'object')
  assert.strictEqual((this.lastBody as Record<string, unknown>)[key], value)
})

Then('a interação devolvida deve ter {string} igual ao id de {string}', function (
  this: ApiBddWorld,
  key: string,
  alias: string,
) {
  assert.ok(this.lastBody !== null && typeof this.lastBody === 'object')
  assert.strictEqual((this.lastBody as Record<string, unknown>)[key], actor(this, alias).id)
})

Then('o estado dessa interação para {string} deve ser {string}', async function (
  this: ApiBddWorld,
  alias: string,
  status: string,
) {
  assert.ok(this.lastInteractionId)
  const items = await listFor(this, alias)
  const found = items.find((i) => i.id === this.lastInteractionId)
  assert.ok(found, 'interação não aparece na lista')
  assert.strictEqual(found.status, status)
})

Then('{string} não deve ter interações', async function (this: ApiBddWorld, alias: string) {
  const items = await listFor(this, alias)
  assert.strictEqual(items.length, 0, `esperado 0, obtido ${items.length}`)
})

Then('a lista de interações de {string} com {string} deve ter {int} item/itens', async function (
  this: ApiBddWorld,
  alias: string,
  query: string,
  n: number,
) {
  const items = await listFor(this, alias, query)
  assert.strictEqual(items.length, n, `esperado ${n}, obtido ${items.length}`)
})

When('{string} lista as suas interações com {string}', async function (
  this: ApiBddWorld,
  alias: string,
  query: string,
) {
  const res = await request(this.server)
    .get(`/api/v1/me/interactions${query}`)
    .set('Authorization', `Bearer ${actor(this, alias).accessToken}`)
  this.lastStatus = res.status
  this.lastBody = res.body
})

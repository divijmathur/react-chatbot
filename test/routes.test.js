const test = require('node:test');
const assert = require('node:assert/strict');
const register = require('../routes/dialogFlowRoutes');
const fulfillment = require('../routes/fulfillmentRoutes');

function fixture(chat) {
    const routes = new Map();
    const app = { post: (path, handler) => routes.set(path, handler) };
    register(app, chat);
    fulfillment(app);
    return routes;
}

test('only server-side chat calls are exposed and only renderable messages come back', async () => {
    const routes = fixture({
        textQuery: async (text, id) => {
            assert.equal(text, 'Hi');
            assert.equal(id, 'session');
            return [{ text: { text: ['Hello'] }, internal: true }, { internal: true }];
        }
    });
    assert.deepEqual(Array.from(routes.keys()), ['/api/df_text_query', '/api/df_event_query', '/']);
    let result;
    await routes.get('/api/df_text_query')({ body: { text: 'Hi', userID: 'session' } },
        { json: value => { result = value; } });
    assert.deepEqual(result, { fulfillmentMessages: [{ text: { text: ['Hello'] } }] });
});

test('rejects invalid events and returns a generic upstream error', async () => {
    const routes = fixture({ eventQuery: async () => { throw new Error('private details'); } });
    const send = body => routes.get('/api/df_event_query')({ body }, { sendStatus: status => status });
    assert.equal(await send({ event: 'not-registered', userID: 'session' }), 400);
    assert.equal(await send({ event: 'Welcome', userID: 'session' }), 502);
});

test('fulfillment requires a configured credential before handling requests', async t => {
    const old = process.env.DIALOGFLOW_WEBHOOK_TOKEN;
    t.after(() => {
        if (old === undefined) delete process.env.DIALOGFLOW_WEBHOOK_TOKEN;
        else process.env.DIALOGFLOW_WEBHOOK_TOKEN = old;
    });
    const run = fixture({}).get('/');
    const reply = { sendStatus: value => value, json: value => value };
    delete process.env.DIALOGFLOW_WEBHOOK_TOKEN;
    assert.equal(await run({}, reply), 503);
    process.env.DIALOGFLOW_WEBHOOK_TOKEN = 'test-only';
    assert.equal(await run({ get: () => undefined }, reply), 401);
    const request = { get: () => 'Bearer test-only', body: { queryResult: { intent: { displayName: 'snoopy' } } } };
    assert.match((await run(request, reply)).fulfillmentText, /Welcome/);
});

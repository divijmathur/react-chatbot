'use strict';

const { structProtoToJson } = require('../chatbot/structjson');
const events = new Set(['Welcome', 'WELCOME_SHOP', 'SHOW_RECOMMENDATIONS', 'MASTERCLASS']);

module.exports = (app, chatbot = require('../chatbot/chatbot')) => {
    function handler(field, query) {
        return async (req, res) => {
            const { userID, [field]: input } = req.body || {};
            if (typeof userID !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(userID) ||
                typeof input !== 'string' || !input.trim() || input.length > 256 ||
                (field === 'event' && !events.has(input))) {
                return res.sendStatus(400);
            }
            try {
                const messages = await query(input, userID);
                // Return only what the chat UI renders, never the SDK response or credentials.
                const fulfillmentMessages = messages.flatMap(message => {
                    if (message.text) return [{ text: { text: message.text.text } }];
                    if (message.payload) return [{ payload: structProtoToJson(message.payload) }];
                    return [];
                });
                res.json({ fulfillmentMessages });
            } catch {
                return res.sendStatus(502);
            }
        };
    }

    app.post('/api/df_text_query', handler('text', chatbot.textQuery));
    app.post('/api/df_event_query', handler('event', chatbot.eventQuery));
};

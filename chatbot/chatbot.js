'use strict';

const { createHash } = require('node:crypto');
const { SessionsClient } = require('@google-cloud/dialogflow');
const config = require('../config/keys');

const client = new SessionsClient({
    projectId: config.googleProjectID,
    credentials: {
        client_email: config.googleClientEmail,
        private_key: config.googlePrivateKey,
    },
});

async function query(userID, queryInput) {
    // Use a fixed length session identifier regardless of the configured prefix.
    const id = createHash('sha256').update((config.dialogFlowSessionID || '') + userID)
        .digest('hex').slice(0, 32);
    const session = client.projectAgentSessionPath(config.googleProjectID, id);
    const [response] = await client.detectIntent({ session, queryInput });
    return response.queryResult.fulfillmentMessages || [];
}

const languageCode = config.dialogFlowSessionLanguageCode || 'en-US';

module.exports = {
    textQuery: (text, userID) => query(userID, { text: { text, languageCode } }),
    eventQuery: (name, userID) => query(userID, { event: { name, languageCode } }),
};

# Running the chatbot

Use Node 24 LTS and npm 11 or newer. Run `npm ci` in the repository root and the client directory. Run the tests in both directories before building the client.

Keep the existing config/keys module on the server. It provides mongoURI, googleProjectID, googleClientEmail, googlePrivateKey, dialogFlowSessionID and dialogFlowSessionLanguageCode. Give the service account only the Dialogflow permissions it needs.

Configure a new random DIALOGFLOW_WEBHOOK_TOKEN in the server environment. Configure the same value as a Bearer token in the Authorization header of the Dialogflow fulfillment webhook. Use HTTPS. The webhook rejects requests until the secret is set. Do not add the token to the client or commit it.

Deploy the server and client together. The browser uses the two same-origin chat routes. Registration writes now happen only in the authenticated fulfillment webhook. Enable fulfillment for that intent. If this app has been deployed, review previous service account activity and rotate credentials as appropriate. Limit traffic to the chat routes at the deployment gateway.

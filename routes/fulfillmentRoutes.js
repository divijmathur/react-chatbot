'use strict';

const { timingSafeEqual } = require('node:crypto');
const mongoose = require('mongoose');

module.exports = app => {
    app.post('/', async (req, res) => {
        const secret = process.env.DIALOGFLOW_WEBHOOK_TOKEN;
        if (!secret) return res.sendStatus(503);
        const expected = Buffer.from('Bearer ' + secret);
        const supplied = Buffer.from(req.get('authorization') || '');
        if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
            return res.sendStatus(401);
        }

        const result = req.body?.queryResult;
        const params = result?.parameters || {};
        const intent = result?.intent?.displayName;
        const text = value => typeof value === 'string' && value.trim() && value.length <= 512;
        try {
            switch (intent) {
                case 'snoopy':
                    return res.json({ fulfillmentText: 'Welcome to my Snoopy fulfillment!' });
                case 'recommend courses - yes': {
                    if (!result.allRequiredParamsPresent) return res.json({});
                    const { name, address, phone, email } = params;
                    if (![name, address, phone, email].every(text)) return res.sendStatus(400);
                    await mongoose.model('registration').create({
                        name, address, phone, email, registerDate: new Date()
                    });
                    return res.json({});
                }
                case 'learn courses': {
                    const course = params.courses;
                    if (!text(course)) return res.sendStatus(400);
                    await mongoose.model('demand').updateOne(
                        { course }, { $inc: { counter: 1 } }, { upsert: true }
                    );
                    const coupon = await mongoose.model('coupon').findOne({ course });
                    const link = coupon?.link || 'https://www.udemy.com/user/jana-bergant';
                    return res.json({ fulfillmentText: 'You want to learn about ' + course + '. Here is a link: ' + link });
                }
                default:
                    return res.json({ fulfillmentText: "I didn't understand. Can you try again?" });
            }
        } catch {
            return res.sendStatus(500);
        }
    });
};

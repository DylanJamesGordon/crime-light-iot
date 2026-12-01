import twilio from 'twilio';

// The Twilio client stays internal to this module.
const client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
);

// Send an SMS text message.
// sms_internal_alerts is the predefined template allowed on Twilio trial accounts.
async function sendTextMessage(to, body = "sms_internal_alerts") {
    const message = await client.messages.create({
        body: body,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: to
    });

    console.log("SMS submitted:", message.sid);
}

export { sendTextMessage };

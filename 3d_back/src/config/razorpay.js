const Razorpay = require('razorpay');
const dotenv = require('dotenv');

dotenv.config();

const key_id = process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder';
const key_secret = process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret';

let razorpayInstance = null;

try {
  razorpayInstance = new Razorpay({
    key_id,
    key_secret,
  });
} catch (err) {
  console.warn('[Razorpay Init Warning]:', err.message);
}

module.exports = {
  razorpayInstance,
  key_id,
  key_secret,
  webhook_secret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
};

const Stripe = require('stripe');
const { PaymentTransaction } = require('../models');

exports.handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    return res.status(400).send('Webhook secret not configured');
  }

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '');
    const event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const reference = session.id;
        const tx = await PaymentTransaction.findOne({ where: { reference } });
        if (tx) {
          await tx.update({ status: 'completed', paidAt: new Date(), providerResponse: session });
        }
        break;
      }
      case 'checkout.session.expired': {
        const session = event.data.object;
        const reference = session.id;
        const tx = await PaymentTransaction.findOne({ where: { reference } });
        if (tx) {
          await tx.update({ status: 'expired', providerResponse: session });
        }
        break;
      }
      default:
        break;
    }

    res.json({ received: true });
  } catch (err) {
    console.error('Stripe webhook error:', err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
};


const { PaymentTransaction, Job, EmployerProfile } = require('../models');
const Stripe = require('stripe');

exports.createSession = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { jobId, purpose = 'shortlist_access', amount = 49.0, currency = 'USD' } = req.body;

    if (!process.env.STRIPE_SECRET_KEY) {
      return res.status(400).json({ success: false, message: 'Stripe secret key not configured' });
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

    let job;
    if (jobId) {
      job = await Job.findByPk(jobId, { include: [{ model: EmployerProfile, as: 'employer' }] });
    }

    const tx = await PaymentTransaction.create({
      userId,
      employerId: job ? job.employerId : null,
      jobId: job ? job.id : null,
      paymentType: purpose,
      provider: 'stripe',
      amount,
      currency,
      status: 'pending'
    });

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency,
            product_data: { name: purpose === 'shortlist_access' ? 'Shortlist Access' : 'Payment' },
            unit_amount: Math.round(Number(amount) * 100)
          },
          quantity: 1
        }
      ],
      success_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/success?tx=${tx.id}`,
      cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/cancel?tx=${tx.id}`
    });

    await tx.update({ reference: session.id, providerResponse: session });

    res.status(200).json({ success: true, url: session.url, sessionId: session.id, transactionId: tx.id });
  } catch (error) {
    console.error('Stripe session error:', error);
    res.status(500).json({ success: false, message: 'Failed to create payment session' });
  }
};


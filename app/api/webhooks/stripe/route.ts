import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export async function POST(req: Request) {
  const event = stripe.webhooks.constructEvent(
    await req.text(), req.headers.get('stripe-signature')!, process.env.STRIPE_WEBHOOK_SECRET!
  );
  if (event.type === 'checkout.session.completed') {
    const claim = await db.from('receipts').insert({ id: event.id });
    if (claim.error?.code === '23505') return new Response('duplicate');
    if (claim.error) throw claim.error;
    const { error } = await db.from('host_credits').insert({ checkout_id: event.data.object.id, amount: 1800 });
    if (error) throw error;
  }
  return new Response('ok');
}

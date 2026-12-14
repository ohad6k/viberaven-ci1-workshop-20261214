import { db } from './client';
export async function adjust(checkout: string, amount: number) {
  const { error } = await db.from('host_credits').insert({ checkout_id: checkout, amount });
  return error ? { error } : { saved: true };
}

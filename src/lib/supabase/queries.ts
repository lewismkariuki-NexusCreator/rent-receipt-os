import { getSupabaseBrowser } from '@/lib/supabase/client';

export async function fetchLandlordRoster() {
  const supabase = getSupabaseBrowser() as any;
  
  // Fetch properties belonging to landlord
  const { data: properties } = await supabase
    .from('rent_properties')
    .select('*, rent_units(*)');

  return properties || [];
}

export async function insertRentalReceipt(data: {
  unitId: string;
  mpesaRef: string;
  period: string;
  amount: number;
  sha256Hash: string;
}) {
  const supabase = getSupabaseBrowser() as any;

  const { data: receipt, error } = await supabase
    .from('rent_receipts')
    .insert({
      unit_id: data.unitId,
      mpesa_ref: data.mpesaRef,
      period: data.period,
      amount: data.amount,
      sha256_hash: data.sha256Hash,
      reconciled: true,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return receipt;
}

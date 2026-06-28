import { NextResponse } from 'next/server';

// Mock DB data mapping for active transaction reference checks
const mockReconciledMpesaDb: Record<string, number> = {
  'QKH9T6M1P': 35000,
  'PJR2M8X7N': 28000,
  'B5STUDIOP': 18000,
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { message, phone, action, mpesaRef, unit } = body;

    // 1. Simulate WhatsApp Interactive Billing Trigger click (Tenant clicks "PAY NOW")
    if (action === 'trigger-stk') {
      if (!phone || !unit) {
        return NextResponse.json({ success: false, error: 'Phone and Unit are required for payment' });
      }
      
      // Simulate Safaricom STK Push trigger
      const simulatedCheckoutId = 'ws_chk_' + Math.random().toString(36).slice(2, 11);
      
      return NextResponse.json({
        success: true,
        checkoutId: simulatedCheckoutId,
        message: `M-Pesa STK Push initiated successfully to tenant ${phone} for unit ${unit}.`
      });
    }

    // 2. Incoming WhatsApp bot query processor
    if (message) {
      const normalizedMsg = message.trim().toLowerCase();
      
      // Respond to Rent Queries
      if (normalizedMsg.includes('rent') || normalizedMsg.includes('balance') || normalizedMsg.includes('pango')) {
        return NextResponse.json({
          success: true,
          reply: `Jambo! This is the Rent Receipt OS automated assistant for Ngong Road Rentals. \n\nYour rent status for Unit B5 is currently: *UNPAID (KES 18,000)*.\n\nTo pay instantly via M-Pesa STK Push, reply with *PAY* or input your M-Pesa transaction reference code.`
        });
      }

      if (normalizedMsg.includes('pay')) {
        return NextResponse.json({
          success: true,
          reply: `Initiating M-Pesa STK payment request to your device. Please verify the prompt and input your M-Pesa PIN.`
        });
      }

      // Check for transaction verification codes (e.g. 10 chars, typically starting with Q/P/M)
      if (normalizedMsg.length >= 9 && normalizedMsg.length <= 12) {
        const refUpper = normalizedMsg.toUpperCase();
        const verifiedAmount = mockReconciledMpesaDb[refUpper];

        if (verifiedAmount) {
          return NextResponse.json({
            success: true,
            reply: `M-Pesa transaction verified! KES ${verifiedAmount.toLocaleString()} reconciled for Rent Month June 2026. Your signed Rent Receipt will follow shortly.`
          });
        }
      }

      return NextResponse.json({
        success: true,
        reply: `Jambo! Reply with *RENT* to check your current outstanding balances, or enter your M-Pesa transaction reference to reconcile your payment.`
      });
    }

    return NextResponse.json({ success: false, error: 'Invalid webhook request structure' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: 'Internal processor failure' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, unit, outstanding, type } = body;

    if (!name || !unit || outstanding === undefined) {
      return NextResponse.json({ success: false, error: 'Tenant name, unit, and outstanding amount are required' });
    }

    // Simulate premium legal template generation with cryptographic hash signature matching
    await new Promise(r => setTimeout(r, 1500));

    const documentHash = 'doc_hash_' + Math.random().toString(36).slice(2, 11) + Math.random().toString(36).slice(2, 11);
    const dateFormatted = new Date().toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' });

    let documentContent = '';
    if (type === 'eviction') {
      documentContent = `RENT RESTRICTION TRIBUNAL LEGAL NOTICE\n` +
        `ISSUED UNDER SECTION 4 OF THE LANDLORD AND TENANT ACT (CAP 301, LAWS OF KENYA)\n\n` +
        `Date of Issue: ${dateFormatted}\n` +
        `Tenant Name: ${name}\n` +
        `Unit Address: Unit ${unit}, Ngong Road Court\n` +
        `Arrears Accrued: KES ${outstanding.toLocaleString()}\n\n` +
        `TAKE NOTICE that you are required to pay the outstanding balance within fourteen (14) days, ` +
        `failing which eviction proceedings and assets recovery will be initiated at the Rent Disputes Tribunal.\n\n` +
        `Verified Transaction Stamp: ${documentHash.toUpperCase()}`;
    } else {
      documentContent = `SECURITY DEPOSIT REFUND RECONCILIATION STATEMENT\n` +
        `Date: ${dateFormatted}\n` +
        `Tenant: ${name}\n` +
        `Unit: ${unit}\n\n` +
        `This certifies that all outstanding bills have been reconciled. Net deposit refund amount is KES 0.00 ` +
        `offset by KES ${outstanding.toLocaleString()} outstanding arrears.\n\n` +
        `Verified Hash: ${documentHash.toUpperCase()}`;
    }

    return NextResponse.json({
      success: true,
      documentHash,
      documentContent,
      message: `Verified legal notice compiled for ${name} (Unit ${unit})`
    });

  } catch (err: any) {
    return NextResponse.json({ success: false, error: 'Legal template generator failure' }, { status: 500 });
  }
}

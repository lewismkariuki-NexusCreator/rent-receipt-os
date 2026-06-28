import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { pin, period, grossRent, taxDue } = body;

    if (!pin || !period || grossRent === undefined) {
      return NextResponse.json({ success: false, error: 'Taxpayer PIN, period, and gross rent are required' });
    }

    // Simulate KRA iTax server gateway validation checks
    await new Promise(r => setTimeout(r, 2200));

    // Validate KRA PIN format
    const pinRegex = /^[A-Z][0-9]{9}[A-Z]$/;
    if (!pinRegex.test(pin.trim().toUpperCase())) {
      return NextResponse.json({ success: false, error: 'Invalid Taxpayer KRA PIN format.' });
    }

    const ackNumber = `MRI` + new Date().getFullYear() + String(new Date().getMonth() + 1).padStart(2, '0') + Math.floor(100000000 + Math.random() * 900000000);

    return NextResponse.json({
      success: true,
      acknowledgmentNo: ackNumber,
      filingDate: new Date().toISOString(),
      period,
      summary: {
        grossRent,
        taxRate: '7.5%',
        taxDue
      },
      message: `Residential Rental Income Tax Return for period ${period} submitted successfully to KRA iTax Portal.`
    });

  } catch (err: any) {
    return NextResponse.json({ success: false, error: 'iTax Gateway connection timeout. Please try again.' }, { status: 500 });
  }
}

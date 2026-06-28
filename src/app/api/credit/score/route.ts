import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { tenantName, unit, baseRent, reconciled, historyLengthMonths } = body;

    if (!tenantName || !unit) {
      return NextResponse.json({ success: false, error: 'Tenant name and Unit ID are required' });
    }

    // Simulate premium tenant scoring calculation delay
    await new Promise(r => setTimeout(r, 1200));

    // Calculate score logic based on M-Pesa payment history
    // 850 is max credit rating score limit
    let score = 700; 
    let grade = 'B';
    let status = 'Good Standing';
    let details = 'Consistent payments within standard contract terms.';
    
    if (reconciled) {
      if (baseRent > 30000) {
        score = 810;
        grade = 'A+';
        status = 'Excellent';
        details = 'Ultra low risk. Exemplary payment history for premium units.';
      } else {
        score = 740;
        grade = 'A';
        status = 'Excellent';
        details = 'Consistent payments on time.';
      }
    } else {
      score = 420;
      grade = 'D-';
      status = 'High Risk';
      details = 'Outstanding balances. Repetitive payment delays of 15+ days.';
    }

    const verificationHash = 'pass_hash_' + Math.random().toString(36).slice(2, 11);

    return NextResponse.json({
      success: true,
      score,
      grade,
      status,
      details,
      verificationHash,
      asOfDate: new Date().toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' }),
      recommendation: score > 700 ? 'Eligible for rent-to-own programs and cash advance deposits' : 'Requires security deposit match and upfront payment guarantees'
    });

  } catch (err: any) {
    return NextResponse.json({ success: false, error: 'Credit assessment computation failure' }, { status: 500 });
  }
}

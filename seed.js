const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

try {
  const envPath = path.resolve(__dirname, '.env.local');
  if (fs.existsSync(envPath)) {
    const envConfig = fs.readFileSync(envPath, 'utf-8');
    envConfig.split('\n').forEach(line => {
      const parts = line.split('=');
      if (parts.length >= 2) {
        const key = parts[0].trim();
        const value = parts.slice(1).join('=').trim().replace(/^['"]|['"]$/g, '');
        process.env[key] = value;
      }
    });
  }
} catch (e) {
  console.warn('Failed to parse .env.local manually', e);
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function runSeed() {
  console.log('Seeding Rent Receipt OS Database...');

  // 1. Create a dummy landlord user in auth schema if not exists
  const dummyEmail = 'landlord@rentreceipt.ke';
  const dummyPassword = 'SecureLandlordPassword123!';

  let landlordId;
  const { data: userList, error: listErr } = await supabase.auth.admin.listUsers();
  const existingUser = userList?.users.find(u => u.email === dummyEmail);

  if (existingUser) {
    landlordId = existingUser.id;
    console.log('Using existing landlord user ID:', landlordId);
  } else {
    const { data: newUser, error: createErr } = await supabase.auth.admin.createUser({
      email: dummyEmail,
      password: dummyPassword,
      email_confirm: true,
      user_metadata: { name: 'Ngong Road Rentals Admin' }
    });

    if (createErr) {
      console.error('Error creating landlord user:', createErr.message);
      process.exit(1);
    }
    landlordId = newUser.user.id;
    console.log('Created new landlord user ID:', landlordId);
  }

  // 2. Insert test property
  const { data: property, error: propErr } = await supabase
    .from('rent_properties')
    .insert({
      landlord_id: landlordId,
      name: 'Ngong Road Court A & B',
      county: 'Nairobi'
    })
    .select()
    .single();

  if (propErr) {
    console.error('Error inserting property:', propErr.message);
    process.exit(1);
  }
  console.log('Inserted property:', property.name);

  // 3. Insert occupied units
  const unitsToInsert = [
    { property_id: property.id, unit_name: 'A4 - Penthouse', tenant_name: 'John Kamau', tenant_phone: '0712345678', rent_amount: 35000, credit_score: 780 },
    { property_id: property.id, unit_name: 'B2 - Apartment', tenant_name: 'Mary Wanjiku', tenant_phone: '0722333444', rent_amount: 28000, credit_score: 720 },
    { property_id: property.id, unit_name: 'B5 - Studio', tenant_name: 'David Mutua', tenant_phone: '0733555666', rent_amount: 18000, credit_score: 450 }
  ];

  const { data: insertedUnits, error: unitsErr } = await supabase
    .from('rent_units')
    .insert(unitsToInsert)
    .select();

  if (unitsErr) {
    console.error('Error inserting units:', unitsErr.message);
    process.exit(1);
  }
  console.log(`Successfully seeded ${insertedUnits.length} occupied units.`);
  console.log('Database Seeding Complete!');
}

runSeed();

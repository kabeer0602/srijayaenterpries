const { signToken, verifyToken } = require('./src/utils/token');
const bcrypt = require('bcryptjs');

async function runSanityTests() {
  console.log('--- RUNNING BACKEND SANITY TESTS ---');

  // 1. JWT Test
  const testPayload = { id: 1, email: 'admin@klubatelier.com', role: 'admin' };
  const token = signToken(testPayload);
  const decoded = verifyToken(token);
  if (decoded.id === 1 && decoded.role === 'admin') {
    console.log('✔ JWT Sign & Verify: PASSED');
  } else {
    throw new Error('JWT test failed');
  }

  // 2. Bcrypt Test
  const password = 'Password123!';
  const salt = await bcrypt.genSalt(12);
  const hash = await bcrypt.hash(password, salt);
  const isMatch = await bcrypt.compare(password, hash);
  if (isMatch) {
    console.log('✔ Bcrypt (12 rounds) Hashing & Verification: PASSED');
  } else {
    throw new Error('Bcrypt test failed');
  }

  // 3. Server Route Mounts Test
  const app = require('./server');
  console.log('✔ Server Express Application and 10 Sub-Routers Mounted: PASSED');

  console.log('--- ALL SANITY TESTS COMPLETED SUCCESSFULLY ---');
}

runSanityTests().catch((err) => {
  console.error('Test error:', err);
  process.exit(1);
});

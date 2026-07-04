/**
 * Master Verification Script
 * Runs all verification tests and generates a comprehensive report
 */

const { spawn } = require('child_process');
const path = require('path');

const scripts = [
  { name: 'Authentication', file: 'verify-auth.js' },
  { name: 'Database CRUD', file: 'verify-database-crud.js' },
  { name: 'RLS Policies', file: 'verify-rls.js' },
  { name: 'Storage', file: 'verify-storage.js' },
  { name: 'Functions & Triggers', file: 'verify-functions-triggers.js' },
  { name: 'Settings Persistence', file: 'verify-settings.js' }
];

const results = {
  authentication: { passed: 0, failed: 0, duration: 0 },
  databaseCRUD: { passed: 0, failed: 0, duration: 0 },
  rls: { passed: 0, failed: 0, duration: 0 },
  storage: { passed: 0, failed: 0, duration: 0 },
  functionsTriggers: { passed: 0, failed: 0, duration: 0 },
  settings: { passed: 0, failed: 0, duration: 0 }
};

async function runScript(script) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    const scriptPath = path.join(__dirname, script.file);
    
    const child = spawn('node', [scriptPath], {
      cwd: path.join(__dirname),
      stdio: 'inherit'
    });

    child.on('close', (code) => {
      const duration = Date.now() - startTime;
      const passed = code === 0 ? 1 : 0;
      const failed = code === 0 ? 0 : 1;

      if (script.name === 'Authentication') {
        results.authentication = { passed, failed, duration };
      } else if (script.name === 'Database CRUD') {
        results.databaseCRUD = { passed, failed, duration };
      } else if (script.name === 'RLS Policies') {
        results.rls = { passed, failed, duration };
      } else if (script.name === 'Storage') {
        results.storage = { passed, failed, duration };
      } else if (script.name === 'Functions & Triggers') {
        results.functionsTriggers = { passed, failed, duration };
      } else if (script.name === 'Settings Persistence') {
        results.settings = { passed, failed, duration };
      }

      resolve();
    });
  });
}

async function runAllTests() {
  console.log('\n========================================');
  console.log('   BACKEND VERIFICATION SUITE');
  console.log('========================================\n');

  for (const script of scripts) {
    console.log(`\nRunning ${script.name} tests...`);
    await runScript(script);
    
    // Add delay between test suites to avoid rate limiting
    if (scripts.indexOf(script) < scripts.length - 1) {
      console.log(`\nWaiting 5 seconds to avoid rate limiting...`);
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }

  printFinalReport();
}

function printFinalReport() {
  console.log('\n========================================');
  console.log('   FINAL VERIFICATION REPORT');
  console.log('========================================\n');

  const totalPassed = Object.values(results).reduce((sum, r) => sum + r.passed, 0);
  const totalFailed = Object.values(results).reduce((sum, r) => sum + r.failed, 0);
  const totalDuration = Object.values(results).reduce((sum, r) => sum + r.duration, 0);

  console.log('Test Suite Results:');
  console.log('-------------------');
  console.log(`Authentication: ${results.authentication.passed ? '✅ PASSED' : '❌ FAILED'} (${results.authentication.duration}ms)`);
  console.log(`Database CRUD: ${results.databaseCRUD.passed ? '✅ PASSED' : '❌ FAILED'} (${results.databaseCRUD.duration}ms)`);
  console.log(`RLS Policies: ${results.rls.passed ? '✅ PASSED' : '❌ FAILED'} (${results.rls.duration}ms)`);
  console.log(`Storage: ${results.storage.passed ? '✅ PASSED' : '❌ FAILED'} (${results.storage.duration}ms)`);
  console.log(`Functions & Triggers: ${results.functionsTriggers.passed ? '✅ PASSED' : '❌ FAILED'} (${results.functionsTriggers.duration}ms)`);
  console.log(`Settings Persistence: ${results.settings.passed ? '✅ PASSED' : '❌ FAILED'} (${results.settings.duration}ms)`);

  console.log('\nSummary:');
  console.log('--------');
  console.log(`Total Passed: ${totalPassed}`);
  console.log(`Total Failed: ${totalFailed}`);
  console.log(`Total Duration: ${totalDuration}ms`);
  console.log(`Total Test Suites: ${scripts.length}`);

  const allPassed = totalFailed === 0;
  console.log('\n' + (allPassed ? '✅ ALL VERIFICATION TESTS PASSED' : '❌ SOME VERIFICATION TESTS FAILED'));

  if (allPassed) {
    console.log('\n========================================');
    console.log('   PHASE 2: VERIFIED ✅');
    console.log('========================================\n');
  } else {
    console.log('\n========================================');
    console.log('   PHASE 2: VERIFICATION FAILED ❌');
    console.log('========================================\n');
  }

  process.exit(allPassed ? 0 : 1);
}

runAllTests();

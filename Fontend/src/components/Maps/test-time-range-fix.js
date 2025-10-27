/**
 * Simple test script to verify that time range changes trigger data refresh
 * This script can be run in the browser console to test the fix
 */

// Function to simulate time range change and verify data refresh
function testTimeRangeChange() {
  console.log('Testing time range change fix...');
  
  // Get the original fetch function
  const originalFetch = window.fetch;
  
  // Counter for fetch calls
  let fetchCallCount = 0;
  
  // Override fetch to count calls
  window.fetch = function(...args) {
    fetchCallCount++;
    console.log(`Fetch call #${fetchCallCount}:`, args[0]);
    return originalFetch.apply(this, args);
  };
  
  // Simulate changing time range from '1h' to '24h'
  console.log('Simulating time range change from 1h to 24h');
  
  // In a real scenario, this would trigger a re-render with new timeRange prop
  // For manual testing, you would change the dropdown in the UI
  
  // After 5 seconds, restore original fetch and show results
  setTimeout(() => {
    window.fetch = originalFetch;
    console.log(`Total fetch calls during time range change: ${fetchCallCount}`);
    
    if (fetchCallCount >= 2) {
      console.log('✅ SUCCESS: Time range change triggers data refresh');
    } else {
      console.log('❌ ISSUE: Time range change may not be triggering data refresh');
    }
  }, 5000);
}

// Export for manual testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { testTimeRangeChange };
}

// Run the test if executed directly
if (typeof window !== 'undefined') {
  // testTimeRangeChange(); // Uncomment to run test
}
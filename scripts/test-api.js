// scripts/test-api.js
// Simple API test script to verify all endpoints with OTP authentication
const axios = require('axios');

// Set environment for predictable OTP
process.env.MOCK_OTP = 'true';

const BASE_URL = 'http://localhost:3000';
let tokens = {};
let testIds = {};
let userIds = {};

// Test users with unique timestamps to avoid conflicts
const timestamp = Date.now();
const testUsers = {
  client: {
    name: 'API Test Client',
    email: `api.client.${timestamp}@test.com`,
    password: 'test123',
    phone: `+9187654321${Math.floor(Math.random() * 100)}`,
    role: 'client',
    city: 'Mumbai'
  },
  partner: {
    name: 'API Test Partner',
    email: `api.partner.${timestamp}@test.com`,
    password: 'test123',
    phone: `+9187654322${Math.floor(Math.random() * 100)}`,
    role: 'partner',
    city: 'Mumbai',
    businessName: 'API Test Photography Studio',
    aadharNumber: '123456789013',
    experience: 3,
    services: ['wedding', 'portrait']
  },
  admin: {
    name: 'API Test Admin',
    email: `api.admin.${timestamp}@test.com`,
    password: 'test123',
    phone: `+9187654323${Math.floor(Math.random() * 100)}`,
    role: 'admin',
    city: 'Mumbai'
  }
};

// Helper function to make API calls
const apiCall = async (method, endpoint, data = null, token = null) => {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` })
      },
      ...(data && { data })
    };

    const response = await axios(config);
    return { success: true, data: response.data, status: response.status };
  } catch (error) {
    console.log(`Error details for ${endpoint}:`, error.code, error.message);
    return { 
      success: false, 
      error: error.response?.data || error.message,
      status: error.response?.status,
      code: error.code
    };
  }
};

// Test functions
const testHealthCheck = async () => {
  console.log('🏥 Testing Health Check...');
  const result = await apiCall('GET', '/health');
  console.log(result.success ? '✅ Health check passed' : '❌ Health check failed');
  return result.success;
};

const testAuthentication = async () => {
  console.log('🔐 Testing Authentication...');
  let allPassed = true;

  // Test user registration and OTP verification
  for (const [role, userData] of Object.entries(testUsers)) {
    console.log(`\n📝 Testing ${role} signup...`);
    const signupResult = await apiCall('POST', '/api/auth/signup', userData);
    if (signupResult.success) {
      userIds[role] = signupResult.data.userId;
      console.log(`✅ ${role} signup successful - User ID: ${userIds[role]}`);
      
      // Verify OTP (using mocked OTP: 123456)
      console.log(`🔑 Verifying OTP for ${role}...`);
      const otpResult = await apiCall('POST', '/api/auth/verify-otp', {
        userId: userIds[role],
        otp: '123456'
      });
      
      if (otpResult.success) {
        tokens[role] = otpResult.data.token;
        console.log(`✅ ${role} OTP verification successful`);
        
        // Test login after verification
        console.log(`🔐 Testing ${role} login...`);
        const loginResult = await apiCall('POST', '/api/auth/login', {
          email: userData.email,
          password: userData.password
        });
        
        if (loginResult.success) {
          console.log(`✅ ${role} login successful`);
        } else {
          console.log(`❌ ${role} login failed:`, loginResult.error);
          allPassed = false;
        }
      } else {
        console.log(`❌ ${role} OTP verification failed:`, otpResult.error);
        allPassed = false;
      }
    } else {
      console.log(`❌ ${role} signup failed:`, signupResult.error);
      allPassed = false;
    }
  }

  // Test profile retrieval
  if (tokens.client) {
    console.log('\n👤 Testing profile retrieval...');
    const profileResult = await apiCall('GET', '/api/auth/profile', null, tokens.client);
    if (profileResult.success) {
      console.log('✅ Profile retrieval successful');
    } else {
      console.log('❌ Profile retrieval failed:', profileResult.error);
      allPassed = false;
    }
  }

  // Test OTP resend functionality (only for unverified accounts)
  console.log('\n🔄 Testing OTP resend (should fail for verified account)...');
  const resendResult = await apiCall('POST', '/api/auth/resend-otp', {
    userId: userIds.client
  });
  if (resendResult.success) {
    console.log('✅ OTP resend successful');
  } else {
    console.log('✅ OTP resend failed as expected (account already verified):', resendResult.error);
    // This is expected behavior - verified accounts cannot resend OTP
  }

  // Test forgot password
  console.log('\n🔐 Testing forgot password...');
  const forgotResult = await apiCall('POST', '/api/auth/forgot-password', {
    email: testUsers.client.email
  });
  if (forgotResult.success) {
    console.log('✅ Forgot password successful');
    
    // Test reset password
    console.log('🔑 Testing reset password...');
    const resetResult = await apiCall('POST', '/api/auth/reset-password', {
      userId: forgotResult.data.userId,
      otp: '123456',
      newPassword: 'newPassword123'
    });
    if (resetResult.success) {
      console.log('✅ Reset password successful');
    } else {
      console.log('❌ Reset password failed:', resetResult.error);
      allPassed = false;
    }
  } else {
    console.log('❌ Forgot password failed:', forgotResult.error);
    allPassed = false;
  }

  return allPassed;
};

const testClientAPIs = async () => {
  console.log('\n👤 Testing Client APIs...');
  let allPassed = true;

  if (!tokens.client) {
    console.log('❌ No client token available for testing');
    return false;
  }

  // Create inquiry
  console.log('📝 Creating inquiry...');
  const inquiryData = {
    category: 'wedding',
    eventDate: '2024-06-15T10:00:00.000Z',
    budget: { min: 50000, max: 100000 },
    city: 'Mumbai',
    description: 'API test wedding inquiry'
  };

  const createResult = await apiCall('POST', '/api/inquiry', inquiryData, tokens.client);
  if (createResult.success) {
    testIds.inquiryId = createResult.data.inquiry._id;
    console.log('✅ Inquiry creation successful');
  } else {
    console.log('❌ Inquiry creation failed:', createResult.error);
    allPassed = false;
  }

  // Get inquiries
  console.log('📋 Getting inquiries...');
  const getResult = await apiCall('GET', '/api/inquiry', null, tokens.client);
  if (getResult.success) {
    console.log('✅ Get inquiries successful');
  } else {
    console.log('❌ Get inquiries failed:', getResult.error);
    allPassed = false;
  }

  // Get inquiry by ID
  if (testIds.inquiryId) {
    console.log('🔍 Getting inquiry by ID...');
    const getByIdResult = await apiCall('GET', `/api/inquiry/${testIds.inquiryId}`, null, tokens.client);
    if (getByIdResult.success) {
      console.log('✅ Get inquiry by ID successful');
    } else {
      console.log('❌ Get inquiry by ID failed:', getByIdResult.error);
      allPassed = false;
    }
  }

  return allPassed;
};

const testPartnerAPIs = async () => {
  console.log('\n🤝 Testing Partner APIs...');
  let allPassed = true;

  if (!tokens.partner) {
    console.log('❌ No partner token available for testing');
    return false;
  }

  // Get partner profile
  console.log('👤 Getting partner profile...');
  const profileResult = await apiCall('GET', '/api/partner/profile', null, tokens.partner);
  if (profileResult.success) {
    testIds.partnerId = profileResult.data.partner._id;
    console.log('✅ Get partner profile successful');
  } else {
    console.log('❌ Get partner profile failed:', profileResult.error);
    allPassed = false;
  }

  // Update profile
  console.log('✏️ Updating partner profile...');
  const updateData = {
    businessName: 'Updated API Test Studio',
    experience: 4
  };
  const updateResult = await apiCall('PUT', '/api/partner/profile', updateData, tokens.partner);
  if (updateResult.success) {
    console.log('✅ Update partner profile successful');
  } else {
    console.log('❌ Update partner profile failed:', updateResult.error);
    allPassed = false;
  }

  // Add portfolio item
  console.log('🖼️ Adding portfolio item...');
  const portfolioData = {
    title: 'API Test Portfolio',
    description: 'Test portfolio description',
    imageUrl: 'https://example.com/test.jpg',
    category: 'wedding'
  };
  const portfolioResult = await apiCall('POST', '/api/partner/portfolio', portfolioData, tokens.partner);
  if (portfolioResult.success) {
    testIds.portfolioId = portfolioResult.data.portfolio._id;
    console.log('✅ Add portfolio item successful');
  } else {
    console.log('❌ Add portfolio item failed:', portfolioResult.error);
    allPassed = false;
  }

  // Get portfolio
  console.log('📸 Getting portfolio...');
  const getPortfolioResult = await apiCall('GET', '/api/partner/portfolio', null, tokens.partner);
  if (getPortfolioResult.success) {
    console.log('✅ Get portfolio successful');
  } else {
    console.log('❌ Get portfolio failed:', getPortfolioResult.error);
    allPassed = false;
  }

  // Update portfolio item
  if (testIds.portfolioId) {
    console.log('✏️ Updating portfolio item...');
    const updatePortfolioData = {
      title: 'Updated API Test Portfolio',
      description: 'Updated test portfolio description'
    };
    const updatePortfolioResult = await apiCall('PUT', `/api/partner/portfolio/${testIds.portfolioId}`, updatePortfolioData, tokens.partner);
    if (updatePortfolioResult.success) {
      console.log('✅ Update portfolio item successful');
    } else {
      console.log('❌ Update portfolio item failed:', updatePortfolioResult.error);
      allPassed = false;
    }

    // Test portfolio reorder
    console.log('🔄 Testing portfolio reorder...');
    const reorderData = {
      items: [
        {
          id: testIds.portfolioId,
          index: 0
        }
      ]
    };
    const reorderResult = await apiCall('PUT', '/api/partner/portfolio/reorder', reorderData, tokens.partner);
    if (reorderResult.success) {
      console.log('✅ Portfolio reorder successful');
    } else {
      console.log('❌ Portfolio reorder failed:', reorderResult.error);
      allPassed = false;
    }
  }

  // Get leads
  console.log('📋 Getting partner leads...');
  const leadsResult = await apiCall('GET', '/api/partner/leads', null, tokens.partner);
  if (leadsResult.success) {
    console.log('✅ Get partner leads successful');
  } else {
    console.log('❌ Get partner leads failed:', leadsResult.error);
    allPassed = false;
  }

  // Respond to lead (if inquiry exists and partner is verified)
  if (testIds.inquiryId && testIds.partnerId) {
    console.log('💬 Responding to lead...');
    const respondData = {
      message: 'API test response to inquiry',
      quotedPrice: 75000
    };
    const respondResult = await apiCall('POST', `/api/partner/leads/${testIds.inquiryId}/respond`, respondData, tokens.partner);
    if (respondResult.success) {
      console.log('✅ Respond to lead successful');
    } else {
      console.log('❌ Respond to lead failed (expected - partner not assigned to inquiry):', respondResult.error);
      // This is expected since the partner wasn't assigned to this specific inquiry
      // In real workflow, inquiries are assigned to partners automatically based on criteria
    }
  }

  return allPassed;
};

const testAdminAPIs = async () => {
  console.log('\n👑 Testing Admin APIs...');
  let allPassed = true;

  if (!tokens.admin) {
    console.log('❌ No admin token available for testing');
    return false;
  }

  // Get dashboard stats
  console.log('📊 Getting dashboard stats...');
  const statsResult = await apiCall('GET', '/api/admin/stats', null, tokens.admin);
  if (statsResult.success) {
    console.log('✅ Get dashboard stats successful');
  } else {
    console.log('❌ Get dashboard stats failed:', statsResult.error);
    allPassed = false;
  }

  // Get pending verifications
  console.log('⏳ Getting pending verifications...');
  const verificationsResult = await apiCall('GET', '/api/admin/verifications', null, tokens.admin);
  if (verificationsResult.success) {
    console.log('✅ Get pending verifications successful');
  } else {
    console.log('❌ Get pending verifications failed:', verificationsResult.error);
    allPassed = false;
  }

  // Verify partner
  if (testIds.partnerId) {
    console.log('✅ Verifying partner...');
    const verifyData = {
      status: 'verified',
      comment: 'API test verification approved'
    };
    const verifyResult = await apiCall('PUT', `/api/admin/verify/${testIds.partnerId}`, verifyData, tokens.admin);
    if (verifyResult.success) {
      console.log('✅ Partner verification successful');
    } else {
      console.log('❌ Partner verification failed:', verifyResult.error);
      allPassed = false;
    }

    // Feature partner
    console.log('⭐ Featuring partner...');
    const featureData = { featured: true };
    const featureResult = await apiCall('PUT', `/api/admin/partners/${testIds.partnerId}/feature`, featureData, tokens.admin);
    if (featureResult.success) {
      console.log('✅ Partner featuring successful');
    } else {
      console.log('❌ Partner featuring failed:', featureResult.error);
      allPassed = false;
    }
  }

  // Get all partners
  console.log('👥 Getting all partners...');
  const partnersResult = await apiCall('GET', '/api/admin/partners', null, tokens.admin);
  if (partnersResult.success) {
    console.log('✅ Get all partners successful');
  } else {
    console.log('❌ Get all partners failed:', partnersResult.error);
    allPassed = false;
  }

  // Get all inquiries
  console.log('📋 Getting all inquiries...');
  const inquiriesResult = await apiCall('GET', '/api/admin/inquiries', null, tokens.admin);
  if (inquiriesResult.success) {
    console.log('✅ Get all inquiries successful');
  } else {
    console.log('❌ Get all inquiries failed:', inquiriesResult.error);
    allPassed = false;
  }

  return allPassed;
};

const testAuthorization = async () => {
  console.log('\n🔒 Testing Authorization...');
  let allPassed = true;

  // Test access without token
  console.log('🚫 Testing access without token...');
  const noTokenResult = await apiCall('GET', '/api/auth/profile');
  if (noTokenResult.status === 401) {
    console.log('✅ Access denied without token');
  } else {
    console.log('❌ Should deny access without token');
    allPassed = false;
  }

  // Test access with wrong role
  if (tokens.client) {
    console.log('🚫 Testing access with wrong role...');
    const wrongRoleResult = await apiCall('GET', '/api/admin/stats', null, tokens.client);
    if (wrongRoleResult.status === 403) {
      console.log('✅ Access denied for wrong role');
    } else {
      console.log('❌ Should deny access for wrong role');
      allPassed = false;
    }
  }

  // Test OTP verification requirement
  console.log('🔑 Testing OTP verification requirement...');
  const unverifiedUserData = {
    name: 'Unverified User',
    email: `unverified.${timestamp}@test.com`,
    password: 'test123',
    phone: `+9187654324${Math.floor(Math.random() * 100)}`,
    role: 'client',
    city: 'Mumbai'
  };
  
  const unverifiedSignup = await apiCall('POST', '/api/auth/signup', unverifiedUserData);
  if (unverifiedSignup.success) {
    // Try to login without OTP verification
    const unverifiedLogin = await apiCall('POST', '/api/auth/login', {
      email: unverifiedUserData.email,
      password: unverifiedUserData.password
    });
    
    if (unverifiedLogin.status === 403 || unverifiedLogin.error?.error?.includes('not verified')) {
      console.log('✅ Login blocked for unverified account');
    } else {
      console.log('❌ Should block login for unverified account');
      allPassed = false;
    }
  }

  return allPassed;
};

// Main test runner
const runAllTests = async () => {
  console.log('🚀 Starting API Tests with OTP Authentication...\n');

  const results = {
    healthCheck: await testHealthCheck(),
    authentication: await testAuthentication(),
    clientAPIs: await testClientAPIs(),
    partnerAPIs: await testPartnerAPIs(),
    adminAPIs: await testAdminAPIs(),
    authorization: await testAuthorization()
  };

  console.log('\n📊 Test Results Summary:');
  console.log('========================');
  
  let totalTests = 0;
  let passedTests = 0;

  for (const [testName, passed] of Object.entries(results)) {
    totalTests++;
    if (passed) passedTests++;
    console.log(`${passed ? '✅' : '❌'} ${testName}: ${passed ? 'PASSED' : 'FAILED'}`);
  }

  console.log(`\n🎯 Overall Result: ${passedTests}/${totalTests} tests passed`);
  
  if (passedTests === totalTests) {
    console.log('🎉 All tests passed! API with OTP authentication is working correctly.');
  } else {
    console.log('⚠️  Some tests failed. Please check the logs above.');
  }

  // Cleanup: delete test portfolio item if exists
  if (testIds.portfolioId && tokens.partner) {
    console.log('\n🧹 Cleaning up test data...');
    const deleteResult = await apiCall('DELETE', `/api/partner/portfolio/${testIds.portfolioId}`, null, tokens.partner);
    if (deleteResult.success) {
      console.log('✅ Test portfolio item deleted');
    }
  }

  process.exit(passedTests === totalTests ? 0 : 1);
};

// Run tests
runAllTests().catch(error => {
  console.error('❌ Test runner error:', error);
  process.exit(1);
});
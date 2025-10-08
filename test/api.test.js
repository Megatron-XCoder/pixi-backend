// test/api.test.js
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');

// Test tokens and IDs
let clientToken, partnerToken, adminToken;
let partnerId, inquiryId, portfolioId;

// Test data
const testUsers = {
  client: {
    name: 'Test Client',
    email: 'client@test.com',
    password: 'test123',
    phone: '+919876543210',
    role: 'client',
    city: 'Mumbai'
  },
  partner: {
    name: 'Test Partner',
    email: 'partner@test.com',
    password: 'test123',
    phone: '+919876543211',
    role: 'partner',
    city: 'Mumbai',
    businessName: 'Test Photography Studio',
    aadharNumber: '123456789012',
    experience: 5,
    services: ['wedding', 'portrait']
  },
  admin: {
    name: 'Test Admin',
    email: 'admin@test.com',
    password: 'test123',
    phone: '+919876543212',
    role: 'admin',
    city: 'Mumbai'
  }
};

// Connect to test database
beforeAll(async () => {
  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/pixisphere_test';
  await mongoose.connect(MONGODB_URI);
});

// Clean up after tests
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe('Authentication Endpoints', () => {
  test('POST /api/auth/signup - Client signup', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send(testUsers.client);
    
    expect(res.status).toBe(201);
    expect(res.body.message).toBe('User created successfully');
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('client');
  });

  test('POST /api/auth/signup - Partner signup', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send(testUsers.partner);
    
    expect(res.status).toBe(201);
    expect(res.body.message).toBe('User created successfully');
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('partner');
  });

  test('POST /api/auth/signup - Admin signup', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send(testUsers.admin);
    
    expect(res.status).toBe(201);
    expect(res.body.message).toBe('User created successfully');
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('admin');
  });

  test('POST /api/auth/login - Client login', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUsers.client.email,
        password: testUsers.client.password
      });
    
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Login successful');
    expect(res.body.token).toBeDefined();
    clientToken = res.body.token;
  });

  test('POST /api/auth/login - Partner login', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUsers.partner.email,
        password: testUsers.partner.password
      });
    
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    partnerToken = res.body.token;
  });

  test('POST /api/auth/login - Admin login', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUsers.admin.email,
        password: testUsers.admin.password
      });
    
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    adminToken = res.body.token;
  });

  test('GET /api/auth/profile - Get user profile', async () => {
    const res = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', `Bearer ${clientToken}`);
    
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(testUsers.client.email);
  });
});

describe('Client Endpoints', () => {
  test('POST /api/inquiry - Create inquiry', async () => {
    const inquiryData = {
      category: 'wedding',
      eventDate: '2024-06-15T10:00:00.000Z',
      budget: { min: 50000, max: 100000 },
      city: 'Mumbai',
      description: 'Test wedding inquiry'
    };

    const res = await request(app)
      .post('/api/inquiry')
      .set('Authorization', `Bearer ${clientToken}`)
      .send(inquiryData);
    
    expect(res.status).toBe(201);
    expect(res.body.message).toBe('Inquiry created successfully');
    inquiryId = res.body.inquiry._id;
  });

  test('GET /api/inquiry - Get client inquiries', async () => {
    const res = await request(app)
      .get('/api/inquiry')
      .set('Authorization', `Bearer ${clientToken}`);
    
    expect(res.status).toBe(200);
    expect(res.body.inquiries).toBeDefined();
    expect(Array.isArray(res.body.inquiries)).toBe(true);
  });

  test('GET /api/inquiry/:id - Get inquiry by ID', async () => {
    const res = await request(app)
      .get(`/api/inquiry/${inquiryId}`)
      .set('Authorization', `Bearer ${clientToken}`);
    
    expect(res.status).toBe(200);
    expect(res.body.inquiry._id).toBe(inquiryId);
  });
});

describe('Partner Endpoints', () => {
  test('GET /api/partner/profile - Get partner profile', async () => {
    const res = await request(app)
      .get('/api/partner/profile')
      .set('Authorization', `Bearer ${partnerToken}`);
    
    expect(res.status).toBe(200);
    expect(res.body.partner).toBeDefined();
    partnerId = res.body.partner._id;
  });

  test('PUT /api/partner/profile - Update partner profile', async () => {
    const updateData = {
      businessName: 'Updated Test Studio',
      experience: 6
    };

    const res = await request(app)
      .put('/api/partner/profile')
      .set('Authorization', `Bearer ${partnerToken}`)
      .send(updateData);
    
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Profile updated successfully');
  });

  test('GET /api/partner/leads - Get assigned leads', async () => {
    const res = await request(app)
      .get('/api/partner/leads')
      .set('Authorization', `Bearer ${partnerToken}`);
    
    expect(res.status).toBe(200);
    expect(res.body.leads).toBeDefined();
  });

  test('POST /api/partner/portfolio - Add portfolio item', async () => {
    const portfolioData = {
      title: 'Test Portfolio Item',
      description: 'Test description',
      imageUrl: 'https://example.com/test.jpg',
      category: 'wedding'
    };

    const res = await request(app)
      .post('/api/partner/portfolio')
      .set('Authorization', `Bearer ${partnerToken}`)
      .send(portfolioData);
    
    expect(res.status).toBe(201);
    expect(res.body.message).toBe('Portfolio item added successfully');
    portfolioId = res.body.portfolio._id;
  });

  test('GET /api/partner/portfolio - Get portfolio', async () => {
    const res = await request(app)
      .get('/api/partner/portfolio')
      .set('Authorization', `Bearer ${partnerToken}`);
    
    expect(res.status).toBe(200);
    expect(res.body.portfolio).toBeDefined();
    expect(Array.isArray(res.body.portfolio)).toBe(true);
  });
});

describe('Admin Endpoints', () => {
  test('GET /api/admin/stats - Get dashboard stats', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    
    expect(res.status).toBe(200);
    expect(res.body.stats).toBeDefined();
    expect(res.body.stats.totalClients).toBeDefined();
    expect(res.body.stats.totalPartners).toBeDefined();
  });

  test('GET /api/admin/verifications - Get pending verifications', async () => {
    const res = await request(app)
      .get('/api/admin/verifications')
      .set('Authorization', `Bearer ${adminToken}`);
    
    expect(res.status).toBe(200);
    expect(res.body.partners).toBeDefined();
  });

  test('PUT /api/admin/verify/:id - Verify partner', async () => {
    const verificationData = {
      status: 'verified',
      comment: 'Test verification approved'
    };

    const res = await request(app)
      .put(`/api/admin/verify/${partnerId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send(verificationData);
    
    expect(res.status).toBe(200);
    expect(res.body.message).toContain('verified successfully');
  });

  test('GET /api/admin/partners - Get all partners', async () => {
    const res = await request(app)
      .get('/api/admin/partners')
      .set('Authorization', `Bearer ${adminToken}`);
    
    expect(res.status).toBe(200);
    expect(res.body.partners).toBeDefined();
  });

  test('GET /api/admin/inquiries - Get all inquiries', async () => {
    const res = await request(app)
      .get('/api/admin/inquiries')
      .set('Authorization', `Bearer ${adminToken}`);
    
    expect(res.status).toBe(200);
    expect(res.body.inquiries).toBeDefined();
  });
});

describe('Authorization Tests', () => {
  test('Access denied without token', async () => {
    const res = await request(app)
      .get('/api/auth/profile');
    
    expect(res.status).toBe(401);
    expect(res.body.error).toContain('Access denied');
  });

  test('Access denied with invalid role', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${clientToken}`);
    
    expect(res.status).toBe(403);
    expect(res.body.error).toContain('Access denied');
  });
});

describe('Health Check', () => {
  test('GET /health - Server health check', async () => {
    const res = await request(app)
      .get('/health');
    
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Server is running!');
    expect(res.body.timestamp).toBeDefined();
  });
});
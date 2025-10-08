// MongoDB initialization script for Pixisphere database
// This script runs when the MongoDB container starts for the first time

// Switch to the pixisphere database
db = db.getSiblingDB('pixisphere');

// Create collections with validation schemas
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "email", "password", "role"],
      properties: {
        name: {
          bsonType: "string",
          description: "User's full name"
        },
        email: {
          bsonType: "string",
          pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
          description: "Valid email address"
        },
        role: {
          bsonType: "string",
          enum: ["client", "partner", "admin"],
          description: "User role"
        }
      }
    }
  }
});

db.createCollection('partners', {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "businessName"],
      properties: {
        businessName: {
          bsonType: "string",
          description: "Business name"
        },
        verificationStatus: {
          bsonType: "string",
          enum: ["pending", "verified", "rejected"],
          description: "Verification status"
        }
      }
    }
  }
});

db.createCollection('inquiries');
db.createCollection('portfolios');

// Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "role": 1 });
db.users.createIndex({ "otpVerified": 1 });

db.partners.createIndex({ "userId": 1 }, { unique: true });
db.partners.createIndex({ "verificationStatus": 1 });
db.partners.createIndex({ "city": 1 });
db.partners.createIndex({ "services": 1 });

db.inquiries.createIndex({ "clientId": 1 });
db.inquiries.createIndex({ "category": 1 });
db.inquiries.createIndex({ "city": 1 });
db.inquiries.createIndex({ "status": 1 });
db.inquiries.createIndex({ "assignedPartners": 1 });

db.portfolios.createIndex({ "partnerId": 1 });
db.portfolios.createIndex({ "category": 1 });

print("✅ Pixisphere database initialized successfully!");
print("📊 Collections created: users, partners, inquiries, portfolios");
print("🔍 Indexes created for optimized queries");
print("🚀 Database ready for Pixisphere backend!");
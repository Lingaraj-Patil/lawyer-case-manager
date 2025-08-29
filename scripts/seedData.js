// scripts/seedData.js
const mongoose = require('mongoose');
const User = require('../models/User');
const Case = require('../models/Case');
require('dotenv').config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/court-case-management');
    
    // Clear existing data
    await User.deleteMany({});
    await Case.deleteMany({});
    
    // Create sample lawyer
    const lawyer = new User({
      name: 'John Smith',
      email: 'john.smith@example.com',
      password: 'password123', // Will be hashed automatically
      licenseNumber: 'LAW123456',
      phone: '+1234567890',
      specialization: 'Civil Law'
    });
    
    await lawyer.save();
    
    // Create sample cases
    const sampleCases = [
      {
        title: 'Property Dispute - Smith vs Jones',
        description: 'Boundary dispute between neighboring properties',
        clientName: 'Robert Smith',
        clientEmail: 'robert.smith@email.com',
        clientPhone: '+1234567891',
        caseType: 'Property',
        priority: 'High',
        status: 'Active',
        courtName: 'District Court, Downtown',
        judgeAssigned: 'Hon. Justice Williams',
        nextHearingDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        nextHearingTime: '10:00 AM',
        opposingParty: 'Michael Jones',
        opposingCounsel: 'Jane Davis, Esq.',
        lawyer: lawyer._id,
        notes: 'Client has all property documents. Need to review survey maps.'
      },
      {
        title: 'Contract Breach - ABC Corp',
        description: 'Breach of service agreement case',
        clientName: 'ABC Corporation',
        clientEmail: 'legal@abccorp.com',
        clientPhone: '+1234567892',
        caseType: 'Corporate',
        priority: 'Medium',
        status: 'Active',
        courtName: 'Commercial Court',
        judgeAssigned: 'Hon. Justice Brown',
        nextHearingDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
        nextHearingTime: '2:00 PM',
        opposingParty: 'XYZ Services Ltd',
        opposingCounsel: 'Mark Johnson, Esq.',
        lawyer: lawyer._id,
        notes: 'Contract signed on March 15th, 2024. Breach occurred on August 1st, 2024.'
      }
    ];
    
    await Case.insertMany(sampleCases);
    
    console.log('Sample data seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

// Run: node scripts/seedData.js
if (require.main === module) {
  seedData();
}

module.exports = { seedData };

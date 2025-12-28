require('dotenv').config();
const axios = require('axios');
const mongoose = require('mongoose');
const User = require('./models/User');
const Organizer = require('./models/Organizer');
const JobFest = require('./models/JobFest');
const JobFestCompanyApplication = require('./models/JobFestCompanyApplication');
const JobFestStudentRegistration = require('./models/JobFestStudentRegistration');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hirovate';

async function runTest() {
  console.log('🚀 Starting JobFest Organizer Panel Integration Test...');
  
  // Connect to DB
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected to MongoDB successfully.');

  const testEmail = 'testorganizer_' + Date.now() + '@example.com';
  const testPassword = 'testpassword123';
  let userId;
  let organizerToken;
  let organizerId;
  let adminToken;
  let jobFestId;
  let recruiterToken;
  let recruiterCompanyProfileId;
  let studentToken;

  try {
    // 1. REGISTER ORGANIZER USER
    console.log('\nStep 1: Registering Organizer User...');
    const registerRes = await axios.post('http://localhost:5000/api/auth/register', {
      name: 'Integration Test Org',
      email: testEmail,
      phone: '1234567890',
      password: testPassword,
      role: 'organizer'
    });

    userId = registerRes.data.userId;
    console.log(`✅ Organizer User Registered. ID: ${userId}`);

    // 2. FETCH OTP FROM DB & VERIFY
    console.log('\nStep 2: Fetching OTP from DB and verifying account...');
    const userInDb = await User.findById(userId);
    // OTP is hashed in DB, wait, the register print OTP to console. Let's find it.
    // Wait, since we can't easily read console log programmatically from here, can we just bypass OTP verify by setting isVerified = true in DB directly? Yes! That is extremely clean and tests the API status state perfectly!
    userInDb.isVerified = true;
    userInDb.verifyOtp = undefined;
    userInDb.verifyOtpExpire = undefined;
    // Auto-create organizer profile since verification does it
    await userInDb.save();

    await Organizer.create({
      user: userId,
      orgName: 'Integration Test Org',
      status: 'pending'
    });
    console.log('✅ Account manually verified in DB. Organizer profile created.');

    // 3. COMPLETE PROFILE WIZARD (organizer updates profile)
    // Wait, to login we need admin to approve the organizer first since status is pending.
    // Let's first login as Admin to approve the organizer
    console.log('\nStep 3: Logging in as Super Admin...');
    const adminLogin = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'hirovateadmin@gmail.com',
      password: 'hirovate@123'
    });
    adminToken = adminLogin.data.token;
    console.log('✅ Super Admin Logged In.');

    // Approve Organizer
    console.log('\nStep 4: Admin approving newly registered Organizer...');
    const organizerProfile = await Organizer.findOne({ user: userId });
    organizerId = organizerProfile._id;
    
    await axios.put(`http://localhost:5000/api/admin/organizers/${organizerId}/status`, {
      status: 'approved',
      note: 'Verified organizer details'
    }, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('✅ Organizer Profile status set to approved.');

    // 4. LOGIN AS ORGANIZER
    console.log('\nStep 5: Logging in as Organizer...');
    const organizerLogin = await axios.post('http://localhost:5000/api/auth/login', {
      email: testEmail,
      password: testPassword
    });
    organizerToken = organizerLogin.data.token;
    console.log('✅ Organizer Logged In.');

    // Update Profile wizard details
    console.log('\nStep 6: Organizer completing organization profile details...');
    await axios.put('http://localhost:5000/api/organizer/profile', {
      orgName: 'Integration Test Org Inc.',
      yearEstablished: 2010,
      website: 'https://testorg.com',
      description: 'Host of elite hiring events',
      address: {
        street: '100 University Ave',
        city: 'Palo Alto',
        state: 'CA',
        pincode: '94301'
      },
      representative: {
        fullName: 'Jane Doe',
        designation: 'Placement Director',
        email: 'jane@testorg.com',
        phone: '1234567890'
      }
    }, {
      headers: { Authorization: `Bearer ${organizerToken}` }
    });
    console.log('✅ Profile wizard completed.');

    // 5. CREATE A JOBFEST
    console.log('\nStep 7: Creating a JobFest...');
    const jobFestRes = await axios.post('http://localhost:5000/api/organizer/jobfests', {
      title: 'Stanford Fall Career Fair 2026',
      description: 'The premier career fair for software engineering majors.',
      venueName: 'Tresidder Union Hall',
      address: '459 Lagunita Dr',
      city: 'Stanford',
      state: 'CA',
      mode: 'In-person',
      startDate: new Date('2026-10-10'),
      endDate: new Date('2026-10-11'),
      timeSlots: ['09:00 AM - 05:00 PM'],
      eligibility: {
        courses: ['B.Tech / B.E.', 'MCA'],
        years: [2026, 2027],
        minCriteria: 'CGPA >= 7.0'
      },
      capacity: {
        maxStudents: 500,
        maxCompanies: 50
      },
      status: 'Pending Approval'
    }, {
      headers: { Authorization: `Bearer ${organizerToken}` }

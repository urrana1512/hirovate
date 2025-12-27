require('dotenv').config();
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/jobfest';

const User = require('./models/User');
const StudentProfile = require('./models/StudentProfile');
const CompanyProfile = require('./models/CompanyProfile');
const Organizer = require('./models/Organizer');
const Job = require('./models/Job');
const Application = require('./models/Application');
const Slot = require('./models/Slot');
const Interview = require('./models/Interview');
const InterviewQueue = require('./models/InterviewQueue');
const QueueParticipant = require('./models/QueueParticipant');
const Notification = require('./models/Notification');
const InterviewNotification = require('./models/InterviewNotification');
const ActivityLog = require('./models/ActivityLog');
const Feedback = require('./models/Feedback');
const CallLog = require('./models/CallLog');
const Event = require('./models/Event');
const JobFest = require('./models/JobFest');
const JobFestCompanyApplication = require('./models/JobFestCompanyApplication');
const JobFestStudentRegistration = require('./models/JobFestStudentRegistration');
const SystemSetting = require('./models/SystemSetting');

async function clearDB() {
  try {
    console.log(`Connecting to MongoDB at: ${MONGODB_URI}...`);
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB.');

    // List of models to clear completely
    const modelsToClear = [
      User, StudentProfile, CompanyProfile, Organizer, Job, Application, Slot,
      Interview, InterviewQueue, QueueParticipant, Notification, InterviewNotification,
      ActivityLog, Feedback, CallLog, Event, JobFest, JobFestCompanyApplication,
      JobFestStudentRegistration
    ];

    console.log('Wiping collections...');
    for (const model of modelsToClear) {
      const deleted = await model.deleteMany({});
      console.log(`- Cleared collection for model: ${model.modelName} (${deleted.deletedCount} documents removed)`);
    }

    // Re-seed default Super Admin
    console.log('Seeding default Super Admin...');
    await User.create({
      name: 'Super Admin',
      email: 'hirovateadmin@gmail.com',
      phone: '0000000000',
      password: 'hirovate@123',
      role: 'admin',
      status: 'approved',
      isVerified: true
    });
    console.log('✅ Default Super Admin seeded successfully.');

    // Re-seed system date settings if missing
    let datesSetting = await SystemSetting.findOne({ key: 'hirovate_dates' });
    if (!datesSetting) {
      await SystemSetting.create({
        key: 'hirovate_dates',
        value: {
          startDate: '2027-03-30',
          endDate: '2027-03-31',
          eventName: 'Hirovate 2027',
          organizer: 'Hirovate Technologies'
        }
      });
      console.log('✅ Default system settings seeded.');
    }

    console.log('\n🎉 DATABASE CLEARED SUCCESSFULLY! READY FOR FRESH DATA.');
  } catch (error) {
    console.error('❌ Error clearing database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed.');
  }
}

clearDB();

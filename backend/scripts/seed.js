const dotenv = require('dotenv');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

dotenv.config();

const DOCTORS = [
  {
    name: 'Dr. Amit Patel',
    specialization: 'Cardiologist',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Neha Shah',
    specialization: 'Dermatologist',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Rahul Mehta',
    specialization: 'Neurologist',
    consultationFee: 1000,
    isAvailable: false,
  },
];

const DOCTOR_ACCOUNT = {
  name: 'Dr. Amit Patel',
  email: 'doctor@medislot.local',
  password: 'Doctor@123',
  phone: '9876543210',
  role: 'doctor',
};

const seed = async () => {
  try {
    await connectDB();

    let doctorUser = await User.findOne({ email: DOCTOR_ACCOUNT.email });
    if (!doctorUser) {
      const hashedPassword = await bcrypt.hash(DOCTOR_ACCOUNT.password, 10);
      doctorUser = await User.create({
        name: DOCTOR_ACCOUNT.name,
        email: DOCTOR_ACCOUNT.email,
        password: hashedPassword,
        phone: DOCTOR_ACCOUNT.phone,
        role: DOCTOR_ACCOUNT.role,
      });
      console.log('Seeded doctor login account.');
    } else {
      console.log(`Doctor account already exists: ${DOCTOR_ACCOUNT.email}`);
    }

    for (const docData of DOCTORS) {
      const existingDoctor = await Doctor.findOne({
        name: docData.name,
        specialization: docData.specialization,
      });

      const isPrimaryDoctor = docData.name === DOCTOR_ACCOUNT.name;

      if (!existingDoctor) {
        await Doctor.create({
          ...docData,
          userId: isPrimaryDoctor ? doctorUser._id : null,
        });
        console.log(`Seeded doctor: ${docData.name} (${docData.specialization})`);
      } else {
        if (isPrimaryDoctor && !existingDoctor.userId) {
          existingDoctor.userId = doctorUser._id;
          await existingDoctor.save();
          console.log(`Linked ${docData.name} to doctor user account.`);
        } else {
          console.log(`Doctor already exists: ${docData.name}`);
        }
      }
    }

    console.log('\n--- Demo Doctor Login Credentials ---');
    console.log(`Email:    ${DOCTOR_ACCOUNT.email}`);
    console.log(`Password: ${DOCTOR_ACCOUNT.password}`);
    console.log(`Role:     ${DOCTOR_ACCOUNT.role}`);
    console.log('-------------------------------------\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`Seeding failed: ${error.message}`);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seed();

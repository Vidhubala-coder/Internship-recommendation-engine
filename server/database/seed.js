require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');
const Student = require('../models/Student');
const Company = require('../models/Company');
const Internship = require('../models/Internship');
const Application = require('../models/Application');
const Resume = require('../models/Resume');
const Notification = require('../models/Notification');
const Recommendation = require('../models/Recommendation');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/internship_recommendation';

const seedData = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(MONGODB_URI);
    console.log('Database connected. Purging existing records...');

    // Clear old data
    await User.deleteMany();
    await Student.deleteMany();
    await Company.deleteMany();
    await Internship.deleteMany();
    await Application.deleteMany();
    await Resume.deleteMany();
    await Notification.deleteMany();
    await Recommendation.deleteMany();

    console.log('Inserting seed users...');

    // 1. Create Admin
    const adminUser = await User.create({
      email: 'admin@recommend.com',
      password: 'admin123',
      role: 'admin'
    });

    // 2. Create Companies
    const googleUser = await User.create({
      email: 'google@recommend.com',
      password: 'google123',
      role: 'company'
    });

    const googleProfile = await Company.create({
      userId: googleUser._id,
      companyName: 'Google LLC',
      website: 'https://careers.google.com',
      location: 'Mountain View, CA',
      industry: 'Technology / Search',
      description: 'Our mission is to organize the world’s information and make it universally accessible and useful.'
    });

    const microsoftUser = await User.create({
      email: 'microsoft@recommend.com',
      password: 'microsoft123',
      role: 'company'
    });

    const microsoftProfile = await Company.create({
      userId: microsoftUser._id,
      companyName: 'Microsoft Corporation',
      website: 'https://careers.microsoft.com',
      location: 'Redmond, WA',
      industry: 'Technology / Software',
      description: 'We enable people and businesses throughout the world to realize their full potential.'
    });

    // 3. Create Student
    const studentUser = await User.create({
      email: 'student@recommend.com',
      password: 'student123',
      role: 'student'
    });

    const studentProfile = await Student.create({
      userId: studentUser._id,
      fullName: 'John Doe',
      cgpa: 8.5,
      skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Tailwind', 'Git'],
      interests: ['Software Engineering', 'Frontend Development', 'Web Development'],
      location: 'New York, NY',
      education: [
        {
          institution: 'New York University',
          degree: 'B.Sc.',
          fieldOfStudy: 'Computer Science',
          gradYear: '2026'
        }
      ],
      experience: [
        {
          title: 'Web Developer',
          company: 'NYU Dev Club',
          duration: '6 Months',
          description: 'Developed and optimized client-facing components for NYU Dev Club portal.'
        }
      ],
      profileCompletion: 85
    });

    console.log('Inserting seed internship listings...');

    // 4. Create Internships
    const listings = [
      {
        companyId: googleProfile._id,
        title: 'Frontend Engineering Intern',
        description: 'Join the Google Workspace team to build high-performance web components using modern frontend tooling. You will collaborate on web app interfaces, optimize page load times, and implement glassmorphic UI designs.',
        skillsRequired: ['React', 'JavaScript', 'CSS', 'Tailwind'],
        location: 'Remote',
        type: 'remote',
        duration: '3 Months',
        stipend: '$2500/Month',
        cgpaCutoff: 7.5
      },
      {
        companyId: microsoftProfile._id,
        title: 'Full Stack Web Intern',
        description: 'Build robust end-to-end features on Azure Cloud using React, Node.js, Express, and MongoDB. Learn cloud scaling, write unit tests, and design schema models.',
        skillsRequired: ['Node.js', 'React', 'MongoDB', 'JavaScript'],
        location: 'Redmond, WA',
        type: 'hybrid',
        duration: '6 Months',
        stipend: '$3000/Month',
        cgpaCutoff: 8.0
      },
      {
        companyId: googleProfile._id,
        title: 'Python AI & ML Intern',
        description: 'Collaborate with Google AI research teams. Train machine learning models, analyze dataset vectors, run python scripts, and calculate TF-IDF or Cosine Similarity algorithms at scale.',
        skillsRequired: ['Python', 'Machine Learning', 'SQL', 'NLP'],
        location: 'Mountain View, CA',
        type: 'on-site',
        duration: '6 Months',
        stipend: '$3500/Month',
        cgpaCutoff: 8.5
      },
      {
        companyId: microsoftProfile._id,
        title: 'Cloud Backend Developer Intern',
        description: 'Implement distributed systems on Microsoft Azure using .NET, C#, and SQL. Write security endpoints, test APIs, and design database structures.',
        skillsRequired: ['C#', 'SQL', 'Git'],
        location: 'Remote',
        type: 'remote',
        duration: '3 Months',
        stipend: '$2200/Month',
        cgpaCutoff: 7.0
      },
      {
        companyId: googleProfile._id,
        title: 'UI/UX Design Intern',
        description: 'Work with the Pixel Design team to design screen layouts, responsive mobile widgets, and clean CSS templates. Turn Figma styles into fully working component prototypes.',
        skillsRequired: ['Figma', 'CSS', 'HTML'],
        location: 'Mountain View, CA',
        type: 'hybrid',
        duration: '3 Months',
        stipend: '$1800/Month',
        cgpaCutoff: 6.0
      }
    ];

    await Internship.create(listings);

    console.log('Seeding process completed successfully!');
    mongoose.disconnect();
  } catch (error) {
    console.error(`Database seeding failed: ${error.message}`);
    mongoose.disconnect();
  }
};

seedData();

const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');
const Grade = require('../models/Grade');
const Attendance = require('../models/Attendance');
require('dotenv').config();

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/student_management');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Course.deleteMany({});
    await Grade.deleteMany({});
    await Attendance.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const users = [
      {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin',
        profile: {
          phone: '+1234567890',
          address: '123 Admin St, Admin City, AC 12345'
        },
        isActive: true
      },
      {
        name: 'John Teacher',
        email: 'teacher@example.com',
        password: 'teacher123',
        role: 'teacher',
        profile: {
          phone: '+1234567891',
          address: '456 Teacher Ave, Teacher City, TC 12346'
        },
        isActive: true
      },
      {
        name: 'Jane Teacher',
        email: 'jane.teacher@example.com',
        password: 'teacher123',
        role: 'teacher',
        profile: {
          phone: '+1234567892',
          address: '789 Teacher Blvd, Teacher City, TC 12347'
        },
        isActive: true
      },
      {
        name: 'Alice Student',
        email: 'alice@example.com',
        password: 'student123',
        role: 'student',
        profile: {
          phone: '+1234567893',
          address: '101 Student St, Student City, SC 12348'
        },
        isActive: true
      },
      {
        name: 'Bob Student',
        email: 'bob@example.com',
        password: 'student123',
        role: 'student',
        profile: {
          phone: '+1234567894',
          address: '202 Student Ave, Student City, SC 12349'
        },
        isActive: true
      },
      {
        name: 'Charlie Student',
        email: 'charlie@example.com',
        password: 'student123',
        role: 'student',
        profile: {
          phone: '+1234567895',
          address: '303 Student Blvd, Student City, SC 12350'
        },
        isActive: true
      },
      {
        name: 'Diana Student',
        email: 'diana@example.com',
        password: 'student123',
        role: 'student',
        profile: {
          phone: '+1234567896',
          address: '404 Student St, Student City, SC 12351'
        },
        isActive: true
      },
      {
        name: 'Eve Student',
        email: 'eve@example.com',
        password: 'student123',
        role: 'student',
        profile: {
          phone: '+1234567897',
          address: '505 Student Ave, Student City, SC 12352'
        },
        isActive: true
      }
    ];

    const createdUsers = await User.insertMany(users);
    console.log('Created users:', createdUsers.length);

    // Get user IDs
    const admin = createdUsers.find(u => u.role === 'admin');
    const teachers = createdUsers.filter(u => u.role === 'teacher');
    const students = createdUsers.filter(u => u.role === 'student');

    // Create courses
    const courses = [
      {
        courseCode: 'MATH101',
        title: 'Introduction to Mathematics',
        description: 'Basic concepts in mathematics including algebra, geometry, and calculus fundamentals.',
        credits: 3,
        teacher: teachers[0]._id,
        schedule: {
          days: ['Monday', 'Wednesday', 'Friday'],
          time: '09:00',
          room: 'Room 101'
        },
        isActive: true
      },
      {
        courseCode: 'CS201',
        title: 'Computer Science Fundamentals',
        description: 'Introduction to programming, algorithms, and data structures.',
        credits: 4,
        teacher: teachers[0]._id,
        schedule: {
          days: ['Tuesday', 'Thursday'],
          time: '10:30',
          room: 'Lab 201'
        },
        isActive: true
      },
      {
        courseCode: 'ENG102',
        title: 'English Literature',
        description: 'Study of classic and contemporary English literature.',
        credits: 3,
        teacher: teachers[1]._id,
        schedule: {
          days: ['Monday', 'Wednesday'],
          time: '14:00',
          room: 'Room 102'
        },
        isActive: true
      },
      {
        courseCode: 'PHY301',
        title: 'Physics I',
        description: 'Mechanics, thermodynamics, and wave motion.',
        credits: 4,
        teacher: teachers[1]._id,
        schedule: {
          days: ['Tuesday', 'Thursday', 'Friday'],
          time: '11:00',
          room: 'Lab 301'
        },
        isActive: true
      }
    ];

    const createdCourses = await Course.insertMany(courses);
    console.log('Created courses:', createdCourses.length);

    // Enroll students in courses
    for (const course of createdCourses) {
      // Randomly enroll 3-5 students per course
      const enrolledStudents = students
        .sort(() => 0.5 - Math.random())
        .slice(0, Math.floor(Math.random() * 3) + 3);

      course.enrolledStudents = enrolledStudents.map(s => s._id);
      await course.save();
    }

    // Create grades
    const grades = [];
    const assignments = [
      'Homework 1', 'Quiz 1', 'Midterm Exam', 'Homework 2',
      'Project 1', 'Quiz 2', 'Final Exam', 'Homework 3'
    ];

    for (const course of createdCourses) {
      for (const student of course.enrolledStudents) {
        // Create 3-6 grades per student per course
        const numGrades = Math.floor(Math.random() * 4) + 3;
        const studentGrades = assignments
          .sort(() => 0.5 - Math.random())
          .slice(0, numGrades);

        for (const assignment of studentGrades) {
          const maxScore = assignment.includes('Exam') ? 100 :
                          assignment.includes('Quiz') ? 20 :
                          assignment.includes('Project') ? 50 : 25;

          const score = Math.floor(Math.random() * (maxScore + 1));

          grades.push({
            student: student,
            course: course._id,
            assignment: assignment,
            type: assignment.includes('Exam') ? 'exam' :
                  assignment.includes('Quiz') ? 'quiz' :
                  assignment.includes('Project') ? 'project' : 'homework',
            score: score,
            maxScore: maxScore,
            gradedBy: course.teacher,
            createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000) // Random date within last 30 days
          });
        }
      }
    }

    await Grade.insertMany(grades);
    console.log('Created grades:', grades.length);

    // Create attendance records
    const attendanceRecords = [];
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    for (const course of createdCourses) {
      const courseStartDate = new Date(thirtyDaysAgo);

      // Generate attendance for each scheduled day in the last 30 days
      for (let date = new Date(courseStartDate); date <= today; date.setDate(date.getDate() + 1)) {
        const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });

        if (course.schedule.days.includes(dayName)) {
          for (const student of course.enrolledStudents) {
            // 80% chance of being present, 15% late, 5% absent
            const rand = Math.random();
            let status;
            if (rand < 0.05) status = 'absent';
            else if (rand < 0.20) status = 'late';
            else status = 'present';

            attendanceRecords.push({
              student: student,
              course: course._id,
              date: new Date(date),
              status: status,
              recordedBy: course.teacher,
              createdAt: new Date(date.getTime() + Math.random() * 24 * 60 * 60 * 1000) // Random time during the day
            });
          }
        }
      }
    }

    await Attendance.insertMany(attendanceRecords);
    console.log('Created attendance records:', attendanceRecords.length);

    console.log('\n=== SEEDING COMPLETED SUCCESSFULLY ===');
    console.log('\nLogin Credentials:');
    console.log('Admin: admin@example.com / admin123');
    console.log('Teacher: teacher@example.com / teacher123');
    console.log('Student: alice@example.com / student123');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();

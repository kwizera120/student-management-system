const express = require('express');
const Course = require('../models/Course');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all courses (Admin/Teacher can see all, Students see enrolled)
router.get('/', protect, async (req, res) => {
  try {
    let courses;
    
    if (req.user.role === 'admin') {
      courses = await Course.find()
        .populate('teacher', 'name email')
        .populate('students', 'name email');
    } else if (req.user.role === 'teacher') {
      courses = await Course.find({ teacher: req.user.id })
        .populate('teacher', 'name email')
        .populate('students', 'name email');
    } else {
      // Student - only enrolled courses
      courses = await Course.find({ students: req.user.id })
        .populate('teacher', 'name email');
    }

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get single course
router.get('/:id', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('teacher', 'name email profile')
      .populate('students', 'name email profile');

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if user has access to this course
    if (req.user.role === 'student' && !course.students.some(s => s._id.toString() === req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this course'
      });
    }

    if (req.user.role === 'teacher' && course.teacher._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this course'
      });
    }

    res.status(200).json({
      success: true,
      data: course
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Create course (Admin/Teacher)
router.post('/', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    // If teacher, automatically assign themselves as teacher
    if (req.user.role === 'teacher') {
      req.body.teacher = req.user.id;
    }

    const course = await Course.create(req.body);
    
    // Populate the created course
    const populatedCourse = await Course.findById(course._id)
      .populate('teacher', 'name email')
      .populate('students', 'name email');

    res.status(201).json({
      success: true,
      data: populatedCourse
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Course code already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Update course
router.put('/:id', protect, async (req, res) => {
  try {
    let course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check authorization
    if (req.user.role === 'teacher' && course.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this course'
      });
    }

    // Teachers can't change teacher assignment
    if (req.user.role === 'teacher' && req.body.teacher) {
      delete req.body.teacher;
    }

    course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    })
    .populate('teacher', 'name email')
    .populate('students', 'name email');

    res.status(200).json({
      success: true,
      data: course
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Delete course (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    await Course.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Course deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Enroll student in course
// Admin/Teacher can enroll any student by passing { studentId }.
// Students can self-enroll without passing a body; they will be enrolled as themselves.
router.post('/:id/enroll', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Prevent enrolling into inactive courses
    if (course.isActive === false) {
      return res.status(400).json({
        success: false,
        message: 'Course is inactive'
      });
    }

    let targetStudentId;
    // If student, they can only enroll themselves
    if (req.user.role === 'student') {
      targetStudentId = req.user.id;
    } else {
      // Admin/Teacher flow requires explicit studentId
      const { studentId } = req.body;
      if (!studentId) {
        return res.status(400).json({
          success: false,
          message: 'Student ID is required'
        });
      }
      targetStudentId = studentId;
    }

    // Check if student exists and is actually a student
    const student = await User.findById(targetStudentId);
    if (!student || student.role !== 'student') {
      return res.status(400).json({
        success: false,
        message: 'Invalid student ID'
      });
    }

    // Check if already enrolled
    if (course.students.includes(targetStudentId)) {
      return res.status(400).json({
        success: false,
        message: 'Student already enrolled in this course'
      });
    }

    course.students.push(targetStudentId);
    await course.save();

    const updatedCourse = await Course.findById(req.params.id)
      .populate('teacher', 'name email')
      .populate('students', 'name email');

    res.status(200).json({
      success: true,
      data: updatedCourse
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Browse available courses for students (active and not already enrolled)
router.get('/browse', protect, authorize('student'), async (req, res) => {
  try {
    const courses = await Course.find({
      // active courses (isActive not explicitly set to false)
      $or: [{ isActive: { $exists: false } }, { isActive: { $ne: false } }],
      // exclude courses where the user is already enrolled
      students: { $ne: req.user.id }
    })
      .populate('teacher', 'name email');

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Remove student from course
router.delete('/:id/students/:studentId', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    course.students = course.students.filter(
      studentId => studentId.toString() !== req.params.studentId
    );

    await course.save();

    const updatedCourse = await Course.findById(req.params.id)
      .populate('teacher', 'name email')
      .populate('students', 'name email');

    res.status(200).json({
      success: true,
      data: updatedCourse
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get available students for enrollment (not already enrolled)
router.get('/:id/available-students', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    const availableStudents = await User.find({
      role: 'student',
      _id: { $nin: course.students },
      isActive: true
    }).select('name email profile');

    res.status(200).json({
      success: true,
      data: availableStudents
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
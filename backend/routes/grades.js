const express = require('express');
const Grade = require('../models/Grade');
const Course = require('../models/Course');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all grades with filters
router.get('/', protect, async (req, res) => {
  try {
    const { course, student, type, assignment } = req.query;
    let query = {};

    // Role-based filtering
    if (req.user.role === 'teacher') {
      // Teachers can only see grades for their courses
      const teacherCourses = await Course.find({ teacher: req.user.id });
      query.course = { $in: teacherCourses.map(c => c._id) };
    } else if (req.user.role === 'student') {
      // Students can only see their own grades
      query.student = req.user.id;
    }

    // Additional filters
    if (course) query.course = course;
    if (student) query.student = student;
    if (type) query.type = type;
    if (assignment) query.assignment = { $regex: assignment, $options: 'i' };

    const grades = await Grade.find(query)
      .populate('student', 'name email')
      .populate('course', 'courseCode title')
      .populate('gradedBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: grades.length,
      data: grades
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get grades for a specific course
router.get('/course/:courseId', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Authorization check
    if (req.user.role === 'student' && !course.students.includes(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view grades for this course'
      });
    }

    if (req.user.role === 'teacher' && course.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view grades for this course'
      });
    }

    const grades = await Grade.find({ course: req.params.courseId })
      .populate('student', 'name email')
      .populate('gradedBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: grades
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get student's grades
router.get('/student/:studentId', protect, async (req, res) => {
  try {
    // Students can only see their own grades, teachers/admins can see any student's grades
    if (req.user.role === 'student' && req.user.id !== req.params.studentId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view these grades'
      });
    }

    const grades = await Grade.find({ student: req.params.studentId })
      .populate('course', 'courseCode title credits teacher')
      .populate('gradedBy', 'name')
      .sort({ createdAt: -1 });

    // Calculate statistics
    const statistics = {
      totalGrades: grades.length,
      averageGrade: grades.length > 0 ? 
        (grades.reduce((acc, grade) => acc + (grade.score / grade.maxScore) * 100, 0) / grades.length).toFixed(1) : 0,
      byType: {}
    };

    grades.forEach(grade => {
      if (!statistics.byType[grade.type]) {
        statistics.byType[grade.type] = { count: 0, average: 0, total: 0 };
      }
      statistics.byType[grade.type].count++;
      statistics.byType[grade.type].total += (grade.score / grade.maxScore) * 100;
    });

    // Calculate averages for each type
    Object.keys(statistics.byType).forEach(type => {
      statistics.byType[type].average = 
        (statistics.byType[type].total / statistics.byType[type].count).toFixed(1);
    });

    res.status(200).json({
      success: true,
      data: grades,
      statistics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Submit/Update grade
router.post('/', protect, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { student, course, assignment, type, score, maxScore = 100 } = req.body;

    // Validate course ownership for teachers
    if (req.user.role === 'teacher') {
      const courseDoc = await Course.findById(course);
      if (!courseDoc || courseDoc.teacher.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to submit grades for this course'
        });
      }
    }

    // Check if grade already exists for this assignment and student
    const existingGrade = await Grade.findOne({
      student,
      course,
      assignment
    });

    let grade;

    if (existingGrade) {
      // Update existing grade
      grade = await Grade.findByIdAndUpdate(
        existingGrade._id,
        {
          score,
          maxScore,
          type,
          gradedBy: req.user.id
        },
        { new: true, runValidators: true }
      ).populate('student', 'name email')
       .populate('course', 'courseCode title')
       .populate('gradedBy', 'name');
    } else {
      // Create new grade
      grade = await Grade.create({
        student,
        course,
        assignment,
        type,
        score,
        maxScore,
        gradedBy: req.user.id
      });

      grade = await Grade.findById(grade._id)
        .populate('student', 'name email')
        .populate('course', 'courseCode title')
        .populate('gradedBy', 'name');
    }

    res.status(200).json({
      success: true,
      data: grade
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Bulk grade submission
router.post('/bulk', protect, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { grades } = req.body;

    if (!grades || !Array.isArray(grades)) {
      return res.status(400).json({
        success: false,
        message: 'Grades array is required'
      });
    }

    const results = [];
    const errors = [];

    for (const gradeData of grades) {
      try {
        const { student, course, assignment, type, score, maxScore = 100 } = gradeData;

        // Validate course ownership for teachers
        if (req.user.role === 'teacher') {
          const courseDoc = await Course.findById(course);
          if (!courseDoc || courseDoc.teacher.toString() !== req.user.id) {
            errors.push(`Not authorized to submit grades for course: ${course}`);
            continue;
          }
        }

        const existingGrade = await Grade.findOne({
          student,
          course,
          assignment
        });

        let grade;

        if (existingGrade) {
          grade = await Grade.findByIdAndUpdate(
            existingGrade._id,
            {
              score,
              maxScore,
              type,
              gradedBy: req.user.id
            },
            { new: true, runValidators: true }
          );
        } else {
          grade = await Grade.create({
            student,
            course,
            assignment,
            type,
            score,
            maxScore,
            gradedBy: req.user.id
          });
        }

        results.push(grade);
      } catch (error) {
        errors.push(`Error processing grade for student ${gradeData.student}: ${error.message}`);
      }
    }

    res.status(200).json({
      success: true,
      data: results,
      errors: errors.length > 0 ? errors : undefined,
      message: `Processed ${results.length} grades${errors.length > 0 ? ` with ${errors.length} errors` : ''}`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Delete grade
router.delete('/:id', protect, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const grade = await Grade.findById(req.params.id);

    if (!grade) {
      return res.status(404).json({
        success: false,
        message: 'Grade not found'
      });
    }

    // Authorization check for teachers
    if (req.user.role === 'teacher') {
      const course = await Course.findById(grade.course);
      if (!course || course.teacher.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to delete this grade'
        });
      }
    }

    await Grade.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Grade deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get grade statistics for a course
router.get('/course/:courseId/statistics', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Authorization check
    if (req.user.role === 'student' && !course.students.includes(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view statistics for this course'
      });
    }

    const grades = await Grade.find({ course: req.params.courseId });

    const statistics = {
      totalGrades: grades.length,
      averageGrade: grades.length > 0 ? 
        (grades.reduce((acc, grade) => acc + (grade.score / grade.maxScore) * 100, 0) / grades.length).toFixed(1) : 0,
      gradeDistribution: {
        A: 0, B: 0, C: 0, D: 0, F: 0
      },
      byType: {},
      byAssignment: {}
    };

    grades.forEach(grade => {
      // Calculate letter grade
      const percentage = (grade.score / grade.maxScore) * 100;
      let letterGrade = 'F';
      if (percentage >= 90) letterGrade = 'A';
      else if (percentage >= 80) letterGrade = 'B';
      else if (percentage >= 70) letterGrade = 'C';
      else if (percentage >= 60) letterGrade = 'D';

      statistics.gradeDistribution[letterGrade]++;

      // Group by type
      if (!statistics.byType[grade.type]) {
        statistics.byType[grade.type] = { count: 0, average: 0, total: 0 };
      }
      statistics.byType[grade.type].count++;
      statistics.byType[grade.type].total += percentage;

      // Group by assignment
      if (!statistics.byAssignment[grade.assignment]) {
        statistics.byAssignment[grade.assignment] = { count: 0, average: 0, total: 0 };
      }
      statistics.byAssignment[grade.assignment].count++;
      statistics.byAssignment[grade.assignment].total += percentage;
    });

    // Calculate averages
    Object.keys(statistics.byType).forEach(type => {
      statistics.byType[type].average = 
        (statistics.byType[type].total / statistics.byType[type].count).toFixed(1);
    });

    Object.keys(statistics.byAssignment).forEach(assignment => {
      statistics.byAssignment[assignment].average = 
        (statistics.byAssignment[assignment].total / statistics.byAssignment[assignment].count).toFixed(1);
    });

    res.status(200).json({
      success: true,
      data: statistics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
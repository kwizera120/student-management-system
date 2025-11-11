const express = require('express');
const Attendance = require('../models/Attendance');
const Course = require('../models/Course');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Get attendance records with filters
router.get('/', protect, async (req, res) => {
  try {
    const { course, student, date, status } = req.query;
    let query = {};

    // Role-based filtering
    if (req.user.role === 'teacher') {
      // Teachers can only see attendance for their courses
      const teacherCourses = await Course.find({ teacher: req.user.id });
      query.course = { $in: teacherCourses.map(c => c._id) };
    } else if (req.user.role === 'student') {
      // Students can only see their own attendance
      query.student = req.user.id;
    }

    // Additional filters
    if (course) query.course = course;
    if (student) query.student = student;
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }
    if (status) query.status = status;

    const attendance = await Attendance.find(query)
      .populate('student', 'name email')
      .populate('course', 'courseCode title')
      .populate('recordedBy', 'name')
      .sort({ date: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: attendance.length,
      data: attendance
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get attendance for a specific course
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
        message: 'Not authorized to view attendance for this course'
      });
    }

    if (req.user.role === 'teacher' && course.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view attendance for this course'
      });
    }

    const { startDate, endDate, student } = req.query;
    let query = { course: req.params.courseId };

    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    if (student) {
      query.student = student;
    }

    const attendance = await Attendance.find(query)
      .populate('student', 'name email')
      .populate('recordedBy', 'name')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      data: attendance
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Record attendance (single or bulk)
router.post('/', protect, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { records, course, date } = req.body;

    // Validate course ownership for teachers
    if (req.user.role === 'teacher') {
      const courseDoc = await Course.findById(course);
      if (!courseDoc || courseDoc.teacher.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to record attendance for this course'
        });
      }
    }

    const results = [];
    const errors = [];

    // Handle bulk records
    if (records && Array.isArray(records)) {
      for (const record of records) {
        try {
          const { student, status } = record;

          // Check if attendance already exists for this student, course, and date
          const existingAttendance = await Attendance.findOne({
            student,
            course,
            date: new Date(date)
          });

          let attendance;

          if (existingAttendance) {
            // Update existing record
            attendance = await Attendance.findByIdAndUpdate(
              existingAttendance._id,
              {
                status,
                recordedBy: req.user.id
              },
              { new: true, runValidators: true }
            ).populate('student', 'name email')
             .populate('recordedBy', 'name');
          } else {
            // Create new record
            attendance = await Attendance.create({
              student,
              course,
              date: new Date(date),
              status,
              recordedBy: req.user.id
            });

            attendance = await Attendance.findById(attendance._id)
              .populate('student', 'name email')
              .populate('recordedBy', 'name');
          }

          results.push(attendance);
        } catch (error) {
          errors.push(`Error processing attendance for student ${record.student}: ${error.message}`);
        }
      }
    } else {
      // Single record
      const { student, status } = req.body;

      const existingAttendance = await Attendance.findOne({
        student,
        course,
        date: new Date(date)
      });

      let attendance;

      if (existingAttendance) {
        attendance = await Attendance.findByIdAndUpdate(
          existingAttendance._id,
          {
            status,
            recordedBy: req.user.id
          },
          { new: true, runValidators: true }
        ).populate('student', 'name email')
         .populate('recordedBy', 'name');
      } else {
        attendance = await Attendance.create({
          student,
          course,
          date: new Date(date),
          status,
          recordedBy: req.user.id
        });

        attendance = await Attendance.findById(attendance._id)
          .populate('student', 'name email')
          .populate('recordedBy', 'name');
      }

      results.push(attendance);
    }

    res.status(200).json({
      success: true,
      data: results,
      errors: errors.length > 0 ? errors : undefined,
      message: `Processed ${results.length} attendance records${errors.length > 0 ? ` with ${errors.length} errors` : ''}`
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

// Get attendance statistics for a course
router.get('/course/:courseId/statistics', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId)
      .populate('students', 'name email');
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Authorization check
    if (req.user.role === 'student' && !course.students.some(s => s._id.toString() === req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view statistics for this course'
      });
    }

    if (req.user.role === 'teacher' && course.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view statistics for this course'
      });
    }

    const { startDate, endDate } = req.query;
    let dateFilter = {};

    if (startDate && endDate) {
      dateFilter = {
        date: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    }

    const attendanceRecords = await Attendance.find({
      course: req.params.courseId,
      ...dateFilter
    });

    const statistics = {
      totalRecords: attendanceRecords.length,
      attendanceByStatus: {
        present: 0,
        absent: 0,
        late: 0,
        excused: 0
      },
      studentStatistics: {},
      dailyStatistics: {},
      overallAttendanceRate: 0
    };

    // Calculate statistics by status
    attendanceRecords.forEach(record => {
      statistics.attendanceByStatus[record.status]++;
    });

    // Calculate student-specific statistics
    course.students.forEach(student => {
      const studentRecords = attendanceRecords.filter(record => 
        record.student.toString() === student._id.toString()
      );

      if (studentRecords.length > 0) {
        const presentCount = studentRecords.filter(record => 
          record.status === 'present' || record.status === 'late'
        ).length;

        statistics.studentStatistics[student._id] = {
          name: student.name,
          email: student.email,
          totalClasses: studentRecords.length,
          presentCount,
          attendanceRate: Math.round((presentCount / studentRecords.length) * 100),
          statusBreakdown: {
            present: studentRecords.filter(r => r.status === 'present').length,
            absent: studentRecords.filter(r => r.status === 'absent').length,
            late: studentRecords.filter(r => r.status === 'late').length,
            excused: studentRecords.filter(r => r.status === 'excused').length
          }
        };
      }
    });

    // Calculate daily statistics
    const uniqueDates = [...new Set(attendanceRecords.map(record => 
      record.date.toISOString().split('T')[0]
    ))];

    uniqueDates.forEach(date => {
      const dateRecords = attendanceRecords.filter(record => 
        record.date.toISOString().split('T')[0] === date
      );
      
      const presentCount = dateRecords.filter(record => 
        record.status === 'present' || record.status === 'late'
      ).length;

      statistics.dailyStatistics[date] = {
        totalStudents: dateRecords.length,
        presentCount,
        attendanceRate: Math.round((presentCount / dateRecords.length) * 100),
        statusBreakdown: {
          present: dateRecords.filter(r => r.status === 'present').length,
          absent: dateRecords.filter(r => r.status === 'absent').length,
          late: dateRecords.filter(r => r.status === 'late').length,
          excused: dateRecords.filter(r => r.status === 'excused').length
        }
      };
    });

    // Calculate overall attendance rate
    const totalPresent = attendanceRecords.filter(record => 
      record.status === 'present' || record.status === 'late'
    ).length;
    
    statistics.overallAttendanceRate = attendanceRecords.length > 0 ? 
      Math.round((totalPresent / attendanceRecords.length) * 100) : 0;

    res.status(200).json({
      success: true,
      data: statistics,
      course: {
        id: course._id,
        code: course.courseCode,
        title: course.title,
        totalStudents: course.students.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get student's attendance
router.get('/student/:studentId', protect, async (req, res) => {
  try {
    // Students can only see their own attendance, teachers/admins can see any student's attendance
    if (req.user.role === 'student' && req.user.id !== req.params.studentId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this attendance'
      });
    }

    const { course, startDate, endDate } = req.query;
    let query = { student: req.params.studentId };

    if (course) query.course = course;
    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const attendance = await Attendance.find(query)
      .populate('course', 'courseCode title teacher')
      .populate('recordedBy', 'name')
      .sort({ date: -1 });

    // Calculate statistics
    const statistics = {
      totalClasses: attendance.length,
      presentCount: attendance.filter(record => 
        record.status === 'present' || record.status === 'late'
      ).length,
      attendanceRate: attendance.length > 0 ? 
        Math.round((attendance.filter(record => 
          record.status === 'present' || record.status === 'late'
        ).length / attendance.length) * 100) : 0,
      byStatus: {
        present: attendance.filter(record => record.status === 'present').length,
        absent: attendance.filter(record => record.status === 'absent').length,
        late: attendance.filter(record => record.status === 'late').length,
        excused: attendance.filter(record => record.status === 'excused').length
      },
      byCourse: {}
    };

    // Group by course
    attendance.forEach(record => {
      const courseId = record.course._id.toString();
      if (!statistics.byCourse[courseId]) {
        statistics.byCourse[courseId] = {
          course: record.course,
          total: 0,
          presentCount: 0,
          attendanceRate: 0,
          byStatus: {
            present: 0,
            absent: 0,
            late: 0,
            excused: 0
          }
        };
      }

      statistics.byCourse[courseId].total++;
      if (record.status === 'present' || record.status === 'late') {
        statistics.byCourse[courseId].presentCount++;
      }
      statistics.byCourse[courseId].byStatus[record.status]++;
    });

    // Calculate rates for each course
    Object.values(statistics.byCourse).forEach(courseStats => {
      courseStats.attendanceRate = Math.round(
        (courseStats.presentCount / courseStats.total) * 100
      );
    });

    res.status(200).json({
      success: true,
      data: attendance,
      statistics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Delete attendance record
router.delete('/:id', protect, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found'
      });
    }

    // Authorization check for teachers
    if (req.user.role === 'teacher') {
      const course = await Course.findById(attendance.course);
      if (!course || course.teacher.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to delete this attendance record'
        });
      }
    }

    await Attendance.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Attendance record deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
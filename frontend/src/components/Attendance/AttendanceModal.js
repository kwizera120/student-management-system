import React, { useState, useEffect, useCallback } from 'react';
import { attendanceService } from '../../services/attendanceService';
import styles from './AttendanceModal.module.css';

const AttendanceModal = ({ course, onClose, onSubmit, courses }) => {
  const [selectedCourse, setSelectedCourse] = useState(course?._id || '');
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchCourseStudents = useCallback(async () => {
    try {
      setLoading(true);
      const courseData = courses.find(c => c._id === selectedCourse);
      if (courseData && courseData.students) {
        setStudents(courseData.students);

        // Check for existing attendance records for this date
        const existingRecords = await attendanceService.getCourseAttendance(selectedCourse, {
          date: attendanceDate
        });

        if (existingRecords.data.length > 0) {
          const existingRecordsMap = {};
          existingRecords.data.forEach(record => {
            existingRecordsMap[record.student._id] = record.status;
          });
          setAttendanceRecords(existingRecordsMap);
        }
      }
    } catch (error) {
      console.error('Error fetching course students:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedCourse, attendanceDate, courses]);

  useEffect(() => {
    if (selectedCourse) {
      fetchCourseStudents();
    }
  }, [selectedCourse, fetchCourseStudents]);

  useEffect(() => {
    // Initialize attendance records with default status
    const initialRecords = {};
    students.forEach(student => {
      initialRecords[student._id] = 'present';
    });
    setAttendanceRecords(initialRecords);
  }, [students]);

  const handleCourseChange = (courseId) => {
    setSelectedCourse(courseId);
    setStudents([]);
    setAttendanceRecords({});
  };

  const handleStatusChange = (studentId, status) => {
    setAttendanceRecords(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleBulkStatusChange = (status) => {
    const newRecords = { ...attendanceRecords };
    students.forEach(student => {
      newRecords[student._id] = status;
    });
    setAttendanceRecords(newRecords);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedCourse) {
      setError('Please select a course');
      return;
    }

    if (students.length === 0) {
      setError('No students found in this course');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const records = students.map(student => ({
        student: student._id,
        status: attendanceRecords[student._id] || 'present'
      }));

      await attendanceService.recordAttendance({
        course: selectedCourse,
        date: attendanceDate,
        records
      });

      onSubmit();
    } catch (error) {
      setError(error.response?.data?.message || 'Error recording attendance');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusCount = (status) => {
    return Object.values(attendanceRecords).filter(s => s === status).length;
  };

  const getStatusColor = (status) => {
    const colors = {
      present: styles.statusPresent,
      absent: styles.statusAbsent,
      late: styles.statusLate,
      excused: styles.statusExcused
    };
    return colors[status] || '';
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2>Take Attendance</h2>
          <button onClick={onClose} className={styles.closeBtn}>×</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && (
            <div className={styles.errorMessage}>
              {error}
            </div>
          )}

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label htmlFor="course" className={styles.formLabel}>
                Course *
              </label>
              <select
                id="course"
                value={selectedCourse}
                onChange={(e) => handleCourseChange(e.target.value)}
                className={styles.formInput}
                required
                disabled={!!course}
              >
                <option value="">Select a course</option>
                {courses.map(course => (
                  <option key={course._id} value={course._id}>
                    {course.courseCode} - {course.title}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="date" className={styles.formLabel}>
                Date *
              </label>
              <input
                type="date"
                id="date"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className={styles.formInput}
                required
              />
            </div>
          </div>

          {/* Bulk Actions */}
          {students.length > 0 && (
            <div className={styles.bulkActions}>
              <h4>Quick Actions</h4>
              <div className={styles.bulkButtons}>
                <button
                  type="button"
                  onClick={() => handleBulkStatusChange('present')}
                  className={`${styles.bulkBtn} ${styles.bulkPresent}`}
                >
                  Mark All Present
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkStatusChange('absent')}
                  className={`${styles.bulkBtn} ${styles.bulkAbsent}`}
                >
                  Mark All Absent
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkStatusChange('late')}
                  className={`${styles.bulkBtn} ${styles.bulkLate}`}
                >
                  Mark All Late
                </button>
              </div>
            </div>
          )}

          {/* Attendance Summary */}
          {students.length > 0 && (
            <div className={styles.attendanceSummary}>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Total Students:</span>
                <span className={styles.summaryValue}>{students.length}</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={`${styles.summaryLabel} ${styles.statusPresent}`}>Present:</span>
                <span className={styles.summaryValue}>{getStatusCount('present')}</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={`${styles.summaryLabel} ${styles.statusAbsent}`}>Absent:</span>
                <span className={styles.summaryValue}>{getStatusCount('absent')}</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={`${styles.summaryLabel} ${styles.statusLate}`}>Late:</span>
                <span className={styles.summaryValue}>{getStatusCount('late')}</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={`${styles.summaryLabel} ${styles.statusExcused}`}>Excused:</span>
                <span className={styles.summaryValue}>{getStatusCount('excused')}</span>
              </div>
            </div>
          )}

          {/* Students List */}
          <div className={styles.studentsSection}>
            <h3>Student Attendance</h3>
            
            {loading ? (
              <div className={styles.loading}>Loading students...</div>
            ) : students.length > 0 ? (
              <div className={styles.studentsList}>
                {students.map(student => (
                  <div key={student._id} className={styles.studentRow}>
                    <div className={styles.studentInfo}>
                      <div className={styles.studentAvatar}>
                        {student.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className={styles.studentName}>{student.name}</div>
                        <div className={styles.studentEmail}>{student.email}</div>
                      </div>
                    </div>
                    
                    <div className={styles.statusOptions}>
                      {['present', 'late', 'absent', 'excused'].map(status => (
                        <label key={status} className={styles.statusOption}>
                          <input
                            type="radio"
                            name={`attendance-${student._id}`}
                            value={status}
                            checked={attendanceRecords[student._id] === status}
                            onChange={() => handleStatusChange(student._id, status)}
                            className={styles.statusRadio}
                          />
                          <span className={`${styles.statusLabel} ${getStatusColor(status)}`}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : selectedCourse ? (
              <div className={styles.emptyState}>
                No students enrolled in this course.
              </div>
            ) : (
              <div className={styles.emptyState}>
                Please select a course to view students.
              </div>
            )}
          </div>

          <div className={styles.formActions}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-outline"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || students.length === 0}
              className="btn btn-primary"
            >
              {submitting ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AttendanceModal;
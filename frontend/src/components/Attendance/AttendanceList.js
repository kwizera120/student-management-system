import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { attendanceService } from '../../services/attendanceService';
import { courseService } from '../../services/courseService';
import DataTable from '../common/DataTable';
import FilterDropdown from '../common/FilterDropdown';
import DatePicker from '../common/DatePicker';
import AttendanceModal from './AttendanceModal';
import styles from './AttendanceList.module.css';

const AttendanceList = () => {
  const { user, isAdmin, isTeacher } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [attendance, setAttendance] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);

  // Filters
  const [courseFilter, setCourseFilter] = useState(searchParams.get('course') || '');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [dateFilter, setDateFilter] = useState(searchParams.get('date') || '');

  const fetchCourses = useCallback(async () => {
    try {
      const response = await courseService.getCourses();
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  }, []);

  const fetchAttendance = useCallback(async () => {
    try {
      const filters = {};
      if (courseFilter) filters.course = courseFilter;
      if (statusFilter) filters.status = statusFilter;
      if (dateFilter) filters.date = dateFilter;

      const response = await attendanceService.getAttendance(filters);
      setAttendance(response.data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  }, [courseFilter, statusFilter, dateFilter]);

  useEffect(() => {
    fetchCourses();
    fetchAttendance();
  }, [fetchCourses, fetchAttendance]);

  const updateSearchParams = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const handleCourseFilter = (value) => {
    setCourseFilter(value);
    updateSearchParams('course', value);
  };

  const handleStatusFilter = (value) => {
    setStatusFilter(value);
    updateSearchParams('status', value);
  };

  const handleDateFilter = (value) => {
    setDateFilter(value);
    updateSearchParams('date', value);
  };

  const handleTakeAttendance = (course) => {
    setSelectedCourse(course);
    setShowAttendanceModal(true);
  };

  const handleDeleteAttendance = async (attendanceId) => {
    if (window.confirm('Are you sure you want to delete this attendance record?')) {
      try {
        await attendanceService.deleteAttendance(attendanceId);
        setAttendance(attendance.filter(record => record._id !== attendanceId));
      } catch (error) {
        console.error('Error deleting attendance:', error);
        alert('Error deleting attendance record');
      }
    }
  };

  const handleAttendanceSubmit = () => {
    setShowAttendanceModal(false);
    setSelectedCourse(null);
    fetchAttendance();
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      present: { label: 'Present', class: styles.statusPresent },
      absent: { label: 'Absent', class: styles.statusAbsent },
      late: { label: 'Late', class: styles.statusLate },
      excused: { label: 'Excused', class: styles.statusExcused }
    };

    const config = statusConfig[status] || { label: status, class: styles.statusUnknown };
    
    return (
      <span className={`${styles.statusBadge} ${config.class}`}>
        {config.label}
      </span>
    );
  };

  const columns = [
    { 
      key: 'date', 
      label: 'Date',
      format: (value) => new Date(value).toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    },
    { 
      key: 'course', 
      label: 'Course',
      format: (value) => value?.courseCode || 'N/A'
    },
    { 
      key: 'student', 
      label: user.role === 'student' ? '' : 'Student',
      format: (value) => value?.name || 'N/A',
      hide: user.role === 'student'
    },
    {
      key: 'status',
      label: 'Status',
      format: (value) => getStatusBadge(value)
    },
    {
      key: 'recordedBy',
      label: 'Recorded By',
      format: (value) => value?.name || 'N/A',
      hide: user.role === 'student'
    },
    {
      key: 'createdAt',
      label: 'Recorded At',
      format: (value) => new Date(value).toLocaleString()
    }
  ];

  // Add actions column for teachers/admins
  if (isAdmin || isTeacher) {
    columns.push({
      key: 'actions',
      label: 'Actions',
      format: (value, row) => (
        <div className={styles.actionButtons}>
          <button
            onClick={() => handleDeleteAttendance(row._id)}
            className={styles.deleteBtn}
          >
            Delete
          </button>
        </div>
      )
    });
  }

  if (loading) {
    return <div className={styles.loading}>Loading attendance records...</div>;
  }

  return (
    <div className={styles.attendanceList}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1>Attendance Records</h1>
          <p>View and manage student attendance</p>
        </div>
        {(isAdmin || isTeacher) && (
          <div className={styles.headerRight}>
            <button 
              onClick={() => setShowAttendanceModal(true)}
              className="btn btn-primary"
            >
              Take Attendance
            </button>
            <Link to="/attendance/reports" className="btn btn-secondary">
              Generate Reports
            </Link>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <DatePicker
          value={dateFilter}
          onChange={handleDateFilter}
          placeholder="Filter by date..."
        />
        
        <FilterDropdown
          value={courseFilter}
          onChange={handleCourseFilter}
          options={[
            { value: '', label: 'All Courses' },
            ...courses.map(course => ({
              value: course._id,
              label: `${course.courseCode} - ${course.title}`
            }))
          ]}
        />

        <FilterDropdown
          value={statusFilter}
          onChange={handleStatusFilter}
          options={[
            { value: '', label: 'All Statuses' },
            { value: 'present', label: 'Present' },
            { value: 'absent', label: 'Absent' },
            { value: 'late', label: 'Late' },
            { value: 'excused', label: 'Excused' }
          ]}
        />

        <button 
          onClick={() => {
            setCourseFilter('');
            setStatusFilter('');
            setDateFilter('');
          }}
          className="btn btn-outline"
        >
          Clear Filters
        </button>
      </div>

      {/* Quick Actions for Teachers */}
      {(isAdmin || isTeacher) && courses.length > 0 && (
        <div className={styles.quickActions}>
          <h3>Quick Attendance</h3>
          <div className={styles.courseGrid}>
            {courses.slice(0, 4).map(course => (
              <div key={course._id} className={styles.courseCard}>
                <div className={styles.courseInfo}>
                  <h4>{course.courseCode}</h4>
                  <p>{course.title}</p>
                  <span className={styles.studentCount}>
                    {course.students?.length || 0} students
                  </span>
                </div>
                <button
                  onClick={() => handleTakeAttendance(course)}
                  className="btn btn-primary"
                >
                  Take Attendance
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Statistics Summary */}
      {attendance.length > 0 && (
        <div className={styles.statisticsSummary}>
          <div className={styles.statCard}>
            <h3>Total Records</h3>
            <div className={styles.statValue}>{attendance.length}</div>
          </div>
          <div className={styles.statCard}>
            <h3>Present Rate</h3>
            <div className={styles.statValue}>
              {Math.round(
                (attendance.filter(record => 
                  record.status === 'present' || record.status === 'late'
                ).length / attendance.length) * 100
              )}%
            </div>
          </div>
          <div className={styles.statCard}>
            <h3>Recent Activity</h3>
            <div className={styles.statValue}>
              {new Date(attendance[0]?.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
      )}

      {/* Attendance Table */}
      <div className={styles.tableCard}>
        <DataTable
          columns={columns.filter(col => !col.hide)}
          data={attendance}
          keyField="_id"
        />
      </div>

      {attendance.length === 0 && !loading && (
        <div className={styles.emptyState}>
          <h3>No attendance records found</h3>
          <p>Try adjusting your filters or take new attendance</p>
          {(isAdmin || isTeacher) && (
            <button 
              onClick={() => setShowAttendanceModal(true)}
              className="btn btn-primary"
            >
              Take Your First Attendance
            </button>
          )}
        </div>
      )}

      {/* Attendance Modal */}
      {showAttendanceModal && (
        <AttendanceModal
          course={selectedCourse}
          onClose={() => {
            setShowAttendanceModal(false);
            setSelectedCourse(null);
          }}
          onSubmit={handleAttendanceSubmit}
          courses={courses}
        />
      )}
    </div>
  );
};

export default AttendanceList;
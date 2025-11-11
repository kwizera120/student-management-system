import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { courseService } from '../../services/courseService';
import EnrollmentModal from './EnrollmentModal';
import styles from './CourseDetail.module.css';

const CourseDetail = () => {
  const { user, isAdmin, isTeacher } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showEnrollmentModal, setShowEnrollmentModal] = useState(false);

  useEffect(() => {
    fetchCourse();
  }, [id]);

  const fetchCourse = async () => {
    try {
      const response = await courseService.getCourse(id);
      setCourse(response.data);
    } catch (error) {
      console.error('Error fetching course:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveStudent = async (studentId) => {
    if (window.confirm('Are you sure you want to remove this student from the course?')) {
      try {
        await courseService.removeStudent(id, studentId);
        fetchCourse(); // Refresh course data
      } catch (error) {
        console.error('Error removing student:', error);
        alert('Error removing student');
      }
    }
  };

  const canManageCourse = isAdmin || (isTeacher && course?.teacher?._id === user.id);

  if (loading) {
    return <div className={styles.loading}>Loading course details...</div>;
  }

  if (!course) {
    return (
      <div className={styles.errorState}>
        <h2>Course not found</h2>
        <p>The course you're looking for doesn't exist.</p>
        <Link to="/courses" className="btn btn-primary">
          Back to Courses
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.courseDetail}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerInfo}>
          <div className={styles.courseCode}>{course.courseCode}</div>
          <h1>{course.title}</h1>
          <p className={styles.description}>{course.description}</p>
          
          <div className={styles.metaInfo}>
            <div className={styles.metaItem}>
              <strong>Teacher:</strong> {course.teacher?.name}
            </div>
            <div className={styles.metaItem}>
              <strong>Credits:</strong> {course.credits}
            </div>
            <div className={styles.metaItem}>
              <strong>Status:</strong> 
              <span className={course.isActive ? styles.statusActive : styles.statusInactive}>
                {course.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>

          {course.schedule && (
            <div className={styles.schedule}>
              <h4>Schedule</h4>
              <div className={styles.scheduleDetails}>
                <span><strong>Days:</strong> {course.schedule.days?.join(', ') || 'N/A'}</span>
                <span><strong>Time:</strong> {course.schedule.time || 'N/A'}</span>
                <span><strong>Room:</strong> {course.schedule.room || 'N/A'}</span>
              </div>
            </div>
          )}
        </div>

        <div className={styles.headerActions}>
          {canManageCourse && (
            <>
              <Link to={`/courses/${id}/edit`} className="btn btn-secondary">
                Edit Course
              </Link>
              <button 
                onClick={() => setShowEnrollmentModal(true)}
                className="btn btn-primary"
              >
                Manage Enrollment
              </button>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'overview' ? styles.active : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'students' ? styles.active : ''}`}
          onClick={() => setActiveTab('students')}
        >
          Students ({course.students?.length || 0})
        </button>
        {canManageCourse && (
          <button
            className={`${styles.tab} ${activeTab === 'management' ? styles.active : ''}`}
            onClick={() => setActiveTab('management')}
          >
            Management
          </button>
        )}
      </div>

      {/* Tab Content */}
      <div className={styles.tabContent}>
        {activeTab === 'overview' && (
          <div className={styles.overview}>
            <div className={styles.overviewGrid}>
              <div className={styles.overviewCard}>
                <h3>Course Information</h3>
                <div className={styles.infoList}>
                  <div className={styles.infoItem}>
                    <strong>Course Code:</strong> {course.courseCode}
                  </div>
                  <div className={styles.infoItem}>
                    <strong>Title:</strong> {course.title}
                  </div>
                  <div className={styles.infoItem}>
                    <strong>Credits:</strong> {course.credits}
                  </div>
                  <div className={styles.infoItem}>
                    <strong>Teacher:</strong> {course.teacher?.name}
                  </div>
                  <div className={styles.infoItem}>
                    <strong>Email:</strong> {course.teacher?.email}
                  </div>
                </div>
              </div>

              <div className={styles.overviewCard}>
                <h3>Schedule</h3>
                {course.schedule ? (
                  <div className={styles.scheduleCard}>
                    <div className={styles.scheduleItem}>
                      <span className={styles.scheduleLabel}>Days:</span>
                      <span className={styles.scheduleValue}>{course.schedule.days?.join(', ') || 'N/A'}</span>
                    </div>
                    <div className={styles.scheduleItem}>
                      <span className={styles.scheduleLabel}>Time:</span>
                      <span className={styles.scheduleValue}>{course.schedule.time || 'N/A'}</span>
                    </div>
                    <div className={styles.scheduleItem}>
                      <span className={styles.scheduleLabel}>Room:</span>
                      <span className={styles.scheduleValue}>{course.schedule.room || 'N/A'}</span>
                    </div>
                  </div>
                ) : (
                  <p>No schedule information available.</p>
                )}
              </div>
            </div>

            {course.description && (
              <div className={styles.overviewCard}>
                <h3>Course Description</h3>
                <p>{course.description}</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'students' && (
          <div className={styles.studentsTab}>
            <div className={styles.studentsHeader}>
              <h3>Enrolled Students ({course.students?.length || 0})</h3>
              {canManageCourse && (
                <button 
                  onClick={() => setShowEnrollmentModal(true)}
                  className="btn btn-primary"
                >
                  Add Students
                </button>
              )}
            </div>

            {course.students && course.students.length > 0 ? (
              <div className={styles.studentsGrid}>
                {course.students.map(student => (
                  <div key={student._id} className={styles.studentCard}>
                    <div className={styles.studentAvatar}>
                      {student.name.charAt(0).toUpperCase()}
                    </div>
                    <div className={styles.studentInfo}>
                      <h4>{student.name}</h4>
                      <p>{student.email}</p>
                      {student.profile?.phone && (
                        <p className={styles.studentPhone}>{student.profile.phone}</p>
                      )}
                    </div>
                    {canManageCourse && (
                      <button
                        onClick={() => handleRemoveStudent(student._id)}
                        className={styles.removeBtn}
                        title="Remove from course"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <p>No students enrolled in this course.</p>
                {canManageCourse && (
                  <button 
                    onClick={() => setShowEnrollmentModal(true)}
                    className="btn btn-primary"
                  >
                    Enroll Students
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'management' && canManageCourse && (
          <div className={styles.managementTab}>
            <h3>Course Management</h3>
            <div className={styles.managementActions}>
              <Link to={`/courses/${id}/grades`} className={styles.managementCard}>
                <div className={styles.managementIcon}>📊</div>
                <h4>Grade Management</h4>
                <p>View and manage student grades</p>
              </Link>

              <Link to={`/courses/${id}/attendance`} className={styles.managementCard}>
                <div className={styles.managementIcon}>✅</div>
                <h4>Attendance</h4>
                <p>Track student attendance</p>
              </Link>

              <Link to={`/courses/${id}/assignments`} className={styles.managementCard}>
                <div className={styles.managementIcon}>📝</div>
                <h4>Assignments</h4>
                <p>Create and manage assignments</p>
              </Link>

              <div className={styles.managementCard}>
                <div className={styles.managementIcon}>📋</div>
                <h4>Reports</h4>
                <p>Generate course reports</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Enrollment Modal */}
      {showEnrollmentModal && (
        <EnrollmentModal
          course={course}
          onClose={() => setShowEnrollmentModal(false)}
          onEnrollmentUpdate={fetchCourse}
        />
      )}
    </div>
  );
};

export default CourseDetail;
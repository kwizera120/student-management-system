import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { courseService } from '../../services/courseService';
import DataTable from '../common/DataTable';
import SearchBar from '../common/SearchBar';
import FilterDropdown from '../common/FilterDropdown';
import styles from './CourseList.module.css';

const CourseList = () => {
  const { user, isAdmin, isTeacher } = useAuth();
  const [courses, setCourses] = useState([]); // enrolled courses or all (admin/teacher)
  const [availableCourses, setAvailableCourses] = useState([]); // for students to enroll
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [filteredAvailable, setFilteredAvailable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingAvailable, setLoadingAvailable] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    filterCourses();
  }, [courses, searchTerm, statusFilter]);

  useEffect(() => {
    if (user?.role === 'student') {
      filterAvailable();
    }
  }, [availableCourses, searchTerm, statusFilter, user]);

  const fetchCourses = async () => {
    try {
      const response = await courseService.getCourses();
      setCourses(response.data);
      // If student, also fetch available courses to enroll
      if (user?.role === 'student') {
        setLoadingAvailable(true);
        try {
          const browseRes = await courseService.getBrowseCoursesForStudent();
          setAvailableCourses(browseRes.data);
        } catch (err) {
          console.error('Error fetching available courses:', err);
        } finally {
          setLoadingAvailable(false);
        }
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterCourses = () => {
    let filtered = courses;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.courseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.teacher?.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(course => 
        statusFilter === 'active' ? course.isActive !== false : course.isActive === false
      );
    }

    setFilteredCourses(filtered);
  };

  const filterAvailable = () => {
    let filtered = availableCourses;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.courseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.teacher?.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(course => 
        statusFilter === 'active' ? course.isActive !== false : course.isActive === false
      );
    }

    setFilteredAvailable(filtered);
  };

  const handleDeleteCourse = async (courseId) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await courseService.deleteCourse(courseId);
        setCourses(courses.filter(course => course._id !== courseId));
      } catch (error) {
        console.error('Error deleting course:', error);
        alert('Error deleting course');
      }
    }
  };

  const handleEnrollCourse = async (courseId) => {
    try {
      await courseService.selfEnroll(courseId);
      // Refresh both lists
      await fetchCourses();
    } catch (error) {
      console.error('Error enrolling in course:', error);
      alert('Error enrolling in course');
    }
  };

  const columns = [
    { key: 'courseCode', label: 'Course Code' },
    { key: 'title', label: 'Title' },
    { key: 'teacher', label: 'Teacher', format: (value) => value?.name || 'N/A' },
    { key: 'students', label: 'Students', format: (value) => value?.length || 0 },
    { key: 'credits', label: 'Credits' },
    { key: 'schedule', label: 'Schedule', format: (value) => value ? `${value.days?.join(', ')} ${value.time}` : 'N/A' }
  ];

  // Add action column for admin/teacher
  if (isAdmin || isTeacher) {
    columns.push({
      key: 'actions',
      label: 'Actions',
      format: (value, row) => (
        <div className={styles.actionButtons}>
          <Link to={`/courses/${row._id}`} className={styles.viewBtn}>
            View
          </Link>
          <Link to={`/courses/${row._id}/edit`} className={styles.editBtn}>
            Edit
          </Link>
          {isAdmin && (
            <button
              onClick={() => handleDeleteCourse(row._id)}
              className={styles.deleteBtn}
            >
              Delete
            </button>
          )}
        </div>
      )
    });
  }

  if (loading) {
    return <div className={styles.loading}>Loading courses...</div>;
  }

  return (
    <div className={styles.courseList}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1>Courses</h1>
          <p>Manage and view all courses</p>
        </div>
        {(isAdmin || isTeacher) && (
          <div className={styles.headerRight}>
            <Link to="/courses/new" className="btn btn-primary">
              Create New Course
            </Link>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <SearchBar
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Search courses..."
        />
        <FilterDropdown
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: 'All Courses' },
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' }
          ]}
        />
      </div>

      {/* Course Grid/Table */}
      {user.role === 'student' ? (
        <>
          <h2 className={styles.sectionTitle}>My Courses</h2>
          <div className={styles.courseGrid}>
            {filteredCourses.map(course => (
              <div key={course._id} className={styles.courseCard}>
                <div className={styles.courseHeader}>
                  <h3>{course.courseCode}</h3>
                  <span className={styles.creditsBadge}>{course.credits} credits</span>
                </div>
                <h4 className={styles.courseTitle}>{course.title}</h4>
                <p className={styles.courseDescription}>{course.description}</p>
                
                <div className={styles.courseInfo}>
                  <div className={styles.infoItem}>
                    <strong>Teacher:</strong> {course.teacher?.name}
                  </div>
                  <div className={styles.infoItem}>
                    <strong>Schedule:</strong> {course.schedule ? `${course.schedule.days?.join(', ')} ${course.schedule.time}` : 'N/A'}
                  </div>
                  <div className={styles.infoItem}>
                    <strong>Room:</strong> {course.schedule?.room || 'N/A'}
                  </div>
                </div>

                <div className={styles.courseFooter}>
                  <span className={styles.studentCount}>
                    {course.students?.length || 0} students
                  </span>
                  <Link to={`/courses/${course._id}`} className={styles.viewDetailsBtn}>
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <h2 className={styles.sectionTitle}>Available Courses</h2>
          {loadingAvailable ? (
            <div className={styles.loading}>Loading available courses...</div>
          ) : (
            <div className={styles.courseGrid}>
              {filteredAvailable.map(course => (
                <div key={course._id} className={styles.courseCard}>
                  <div className={styles.courseHeader}>
                    <h3>{course.courseCode}</h3>
                    <span className={styles.creditsBadge}>{course.credits} credits</span>
                  </div>
                  <h4 className={styles.courseTitle}>{course.title}</h4>
                  <p className={styles.courseDescription}>{course.description}</p>

                  <div className={styles.courseInfo}>
                    <div className={styles.infoItem}>
                      <strong>Teacher:</strong> {course.teacher?.name}
                    </div>
                    <div className={styles.infoItem}>
                      <strong>Schedule:</strong> {course.schedule ? `${course.schedule.days?.join(', ')} ${course.schedule.time}` : 'N/A'}
                    </div>
                    <div className={styles.infoItem}>
                      <strong>Room:</strong> {course.schedule?.room || 'N/A'}
                    </div>
                  </div>

                  <div className={styles.courseFooter}>
                    <span className={styles.studentCount}>
                      {course.students?.length || 0} students
                    </span>
                    <button
                      onClick={() => handleEnrollCourse(course._id)}
                      className="btn btn-primary"
                      title="Enroll in this course"
                    >
                      Enroll
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className={styles.tableCard}>
          <DataTable
            columns={columns}
            data={filteredCourses}
            keyField="_id"
          />
        </div>
      )}

      {filteredCourses.length === 0 && !loading && (
        <div className={styles.emptyState}>
          <h3>No courses found</h3>
          <p>Try adjusting your search or filters</p>
          {(isAdmin || isTeacher) && (
            <Link to="/courses/new" className="btn btn-primary">
              Create Your First Course
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default CourseList;
import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { gradeService } from '../../services/gradeService';
import { courseService } from '../../services/courseService';
import DataTable from '../common/DataTable';
import SearchBar from '../common/SearchBar';
import FilterDropdown from '../common/FilterDropdown';
import GradeModal from './GradeModal';
import styles from './GradeList.module.css';

const GradeList = () => {
  const { user, isAdmin, isTeacher } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [grades, setGrades] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState(null);

  // Filters
  const [courseFilter, setCourseFilter] = useState(searchParams.get('course') || '');
  const [typeFilter, setTypeFilter] = useState(searchParams.get('type') || '');
  const [assignmentFilter, setAssignmentFilter] = useState(searchParams.get('assignment') || '');

  useEffect(() => {
    fetchCourses();
    fetchGrades();
  }, [courseFilter, typeFilter, assignmentFilter]);

  const fetchCourses = async () => {
    try {
      const response = await courseService.getCourses();
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const fetchGrades = async () => {
    try {
      const filters = {};
      if (courseFilter) filters.course = courseFilter;
      if (typeFilter) filters.type = typeFilter;
      if (assignmentFilter) filters.assignment = assignmentFilter;

      const response = await gradeService.getGrades(filters);
      setGrades(response.data);
    } catch (error) {
      console.error('Error fetching grades:', error);
    } finally {
      setLoading(false);
    }
  };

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

  const handleTypeFilter = (value) => {
    setTypeFilter(value);
    updateSearchParams('type', value);
  };

  const handleAssignmentFilter = (value) => {
    setAssignmentFilter(value);
    updateSearchParams('assignment', value);
  };

  const handleEditGrade = (grade) => {
    setSelectedGrade(grade);
    setShowGradeModal(true);
  };

  const handleDeleteGrade = async (gradeId) => {
    if (window.confirm('Are you sure you want to delete this grade?')) {
      try {
        await gradeService.deleteGrade(gradeId);
        setGrades(grades.filter(grade => grade._id !== gradeId));
      } catch (error) {
        console.error('Error deleting grade:', error);
        alert('Error deleting grade');
      }
    }
  };

  const handleGradeSubmit = () => {
    setShowGradeModal(false);
    setSelectedGrade(null);
    fetchGrades();
  };

  const getGradeColor = (score, maxScore) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 90) return styles.gradeA;
    if (percentage >= 80) return styles.gradeB;
    if (percentage >= 70) return styles.gradeC;
    if (percentage >= 60) return styles.gradeD;
    return styles.gradeF;
  };

  const getLetterGrade = (score, maxScore) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 90) return 'A';
    if (percentage >= 80) return 'B';
    if (percentage >= 70) return 'C';
    if (percentage >= 60) return 'D';
    return 'F';
  };

  const columns = [
    { 
      key: 'assignment', 
      label: 'Assignment',
      format: (value, row) => (
        <div className={styles.assignmentCell}>
          <strong>{value}</strong>
          <span className={styles.assignmentType}>{row.type}</span>
        </div>
      )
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
      key: 'score',
      label: 'Score',
      format: (value, row) => (
        <div className={styles.gradeCell}>
          <span className={`${styles.gradeScore} ${getGradeColor(value, row.maxScore)}`}>
            {value}/{row.maxScore}
          </span>
          <span className={styles.letterGrade}>
            {getLetterGrade(value, row.maxScore)}
          </span>
        </div>
      )
    },
    {
      key: 'percentage',
      label: 'Percentage',
      format: (value, row) => (
        <span className={styles.percentage}>
          {Math.round((row.score / row.maxScore) * 100)}%
        </span>
      )
    },
    {
      key: 'gradedBy',
      label: 'Graded By',
      format: (value) => value?.name || 'N/A',
      hide: user.role === 'student'
    },
    {
      key: 'createdAt',
      label: 'Date',
      format: (value) => new Date(value).toLocaleDateString()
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
            onClick={() => handleEditGrade(row)}
            className={styles.editBtn}
          >
            Edit
          </button>
          <button
            onClick={() => handleDeleteGrade(row._id)}
            className={styles.deleteBtn}
          >
            Delete
          </button>
        </div>
      )
    });
  }

  if (loading) {
    return <div className={styles.loading}>Loading grades...</div>;
  }

  return (
    <div className={styles.gradeList}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1>Grades</h1>
          <p>View and manage student grades</p>
        </div>
        {(isAdmin || isTeacher) && (
          <div className={styles.headerRight}>
            <button 
              onClick={() => setShowGradeModal(true)}
              className="btn btn-primary"
            >
              Add Grade
            </button>
            <Link to="/grades/bulk" className="btn btn-secondary">
              Bulk Upload
            </Link>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <SearchBar
          value={assignmentFilter}
          onChange={handleAssignmentFilter}
          placeholder="Search assignments..."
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
          value={typeFilter}
          onChange={handleTypeFilter}
          options={[
            { value: '', label: 'All Types' },
            { value: 'homework', label: 'Homework' },
            { value: 'quiz', label: 'Quiz' },
            { value: 'exam', label: 'Exam' },
            { value: 'project', label: 'Project' }
          ]}
        />

        <button 
          onClick={() => {
            setCourseFilter('');
            setTypeFilter('');
            setAssignmentFilter('');
          }}
          className="btn btn-outline"
        >
          Clear Filters
        </button>
      </div>

      {/* Statistics Summary */}
      {grades.length > 0 && (
        <div className={styles.statisticsSummary}>
          <div className={styles.statCard}>
            <h3>Total Grades</h3>
            <div className={styles.statValue}>{grades.length}</div>
          </div>
          <div className={styles.statCard}>
            <h3>Average Score</h3>
            <div className={styles.statValue}>
              {Math.round(
                (grades.reduce((acc, grade) => acc + (grade.score / grade.maxScore) * 100, 0) / grades.length)
              )}%
            </div>
          </div>
          <div className={styles.statCard}>
            <h3>Recent Activity</h3>
            <div className={styles.statValue}>
              {new Date(grades[0]?.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
      )}

      {/* Grades Table */}
      <div className={styles.tableCard}>
        <DataTable
          columns={columns.filter(col => !col.hide)}
          data={grades}
          keyField="_id"
        />
      </div>

      {grades.length === 0 && !loading && (
        <div className={styles.emptyState}>
          <h3>No grades found</h3>
          <p>Try adjusting your filters or add new grades</p>
          {(isAdmin || isTeacher) && (
            <button 
              onClick={() => setShowGradeModal(true)}
              className="btn btn-primary"
            >
              Add Your First Grade
            </button>
          )}
        </div>
      )}

      {/* Grade Modal */}
      {showGradeModal && (
        <GradeModal
          grade={selectedGrade}
          onClose={() => {
            setShowGradeModal(false);
            setSelectedGrade(null);
          }}
          onSubmit={handleGradeSubmit}
          courses={courses}
        />
      )}
    </div>
  );
};

export default GradeList;
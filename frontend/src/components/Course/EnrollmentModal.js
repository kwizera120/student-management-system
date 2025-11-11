import React, { useState, useEffect } from 'react';
import { courseService } from '../../services/courseService';
import DataTable from '../common/DataTable';
import SearchBar from '../common/SearchBar';
import styles from './EnrollmentModal.module.css';

const EnrollmentModal = ({ course, onClose, onEnrollmentUpdate }) => {
  const [availableStudents, setAvailableStudents] = useState([]);
  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    fetchData();
  }, [course]);

  const fetchData = async () => {
    try {
      const [availableRes] = await Promise.all([
        courseService.getAvailableStudents(course._id)
      ]);
      
      setAvailableStudents(availableRes.data);
      setEnrolledStudents(course.students || []);
    } catch (error) {
      console.error('Error fetching enrollment data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollStudent = async (studentId) => {
    setEnrolling(true);
    try {
      await courseService.enrollStudent(course._id, studentId);
      await fetchData();
      onEnrollmentUpdate();
    } catch (error) {
      console.error('Error enrolling student:', error);
      alert('Error enrolling student');
    } finally {
      setEnrolling(false);
    }
  };

  const handleRemoveStudent = async (studentId) => {
    if (window.confirm('Are you sure you want to remove this student?')) {
      try {
        await courseService.removeStudent(course._id, studentId);
        await fetchData();
        onEnrollmentUpdate();
      } catch (error) {
        console.error('Error removing student:', error);
        alert('Error removing student');
      }
    }
  };

  const filteredAvailableStudents = availableStudents.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const enrolledColumns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    {
      key: 'actions',
      label: 'Actions',
      format: (value, row) => (
        <button
          onClick={() => handleRemoveStudent(row._id)}
          className={styles.removeBtn}
          disabled={enrolling}
        >
          Remove
        </button>
      )
    }
  ];

  const availableColumns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    {
      key: 'actions',
      label: 'Actions',
      format: (value, row) => (
        <button
          onClick={() => handleEnrollStudent(row._id)}
          className={styles.enrollBtn}
          disabled={enrolling}
        >
          Enroll
        </button>
      )
    }
  ];

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2>Manage Enrollment - {course.courseCode}</h2>
          <button onClick={onClose} className={styles.closeBtn}>×</button>
        </div>

        <div className={styles.modalContent}>
          {/* Enrolled Students */}
          <div className={styles.section}>
            <h3>Enrolled Students ({enrolledStudents.length})</h3>
            {enrolledStudents.length > 0 ? (
              <DataTable
                columns={enrolledColumns}
                data={enrolledStudents}
                keyField="_id"
              />
            ) : (
              <p className={styles.emptyMessage}>No students enrolled in this course.</p>
            )}
          </div>

          {/* Available Students */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h3>Available Students</h3>
              <SearchBar
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="Search students..."
                size="small"
              />
            </div>

            {filteredAvailableStudents.length > 0 ? (
              <DataTable
                columns={availableColumns}
                data={filteredAvailableStudents}
                keyField="_id"
              />
            ) : (
              <p className={styles.emptyMessage}>
                {availableStudents.length === 0 
                  ? 'No available students found.' 
                  : 'No students match your search.'}
              </p>
            )}
          </div>
        </div>

        <div className={styles.modalFooter}>
          <button onClick={onClose} className="btn btn-outline">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default EnrollmentModal;
import React, { useState, useEffect } from 'react';
import { gradeService } from '../../services/gradeService';
import styles from './GradeModal.module.css';

const GradeModal = ({ grade, onClose, onSubmit, courses }) => {
  const isEdit = Boolean(grade);
  
  const [formData, setFormData] = useState({
    student: '',
    course: '',
    assignment: '',
    type: 'homework',
    score: '',
    maxScore: 100
  });

  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) {
      setFormData({
        student: grade.student._id,
        course: grade.course._id,
        assignment: grade.assignment,
        type: grade.type,
        score: grade.score,
        maxScore: grade.maxScore
      });
    }
  }, [grade, isEdit]);

  useEffect(() => {
    if (formData.course) {
      fetchCourseStudents();
    }
  }, [formData.course]);

  const fetchCourseStudents = async () => {
    try {
      const course = courses.find(c => c._id === formData.course);
      if (course && course.students) {
        setStudents(course.students);
        setFilteredStudents(course.students);
      }
    } catch (error) {
      console.error('Error fetching course students:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleStudentSearch = (searchTerm) => {
    const filtered = students.filter(student =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredStudents(filtered);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isEdit) {
        await gradeService.submitGrade({
          ...formData,
          // For edits, we need to include the original assignment name to find the existing grade
          originalAssignment: grade.assignment
        });
      } else {
        await gradeService.submitGrade(formData);
      }
      onSubmit();
    } catch (error) {
      setError(error.response?.data?.message || 'Error saving grade');
    } finally {
      setLoading(false);
    }
  };

  const calculatePercentage = () => {
    if (!formData.score || !formData.maxScore) return 0;
    return Math.round((formData.score / formData.maxScore) * 100);
  };

  const getGradeColor = (percentage) => {
    if (percentage >= 90) return styles.gradeA;
    if (percentage >= 80) return styles.gradeB;
    if (percentage >= 70) return styles.gradeC;
    if (percentage >= 60) return styles.gradeD;
    return styles.gradeF;
  };

  const getLetterGrade = (percentage) => {
    if (percentage >= 90) return 'A';
    if (percentage >= 80) return 'B';
    if (percentage >= 70) return 'C';
    if (percentage >= 60) return 'D';
    return 'F';
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2>{isEdit ? 'Edit Grade' : 'Add New Grade'}</h2>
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
                name="course"
                value={formData.course}
                onChange={handleChange}
                className={styles.formInput}
                required
                disabled={isEdit}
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
              <label htmlFor="type" className={styles.formLabel}>
                Type *
              </label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                className={styles.formInput}
                required
              >
                <option value="homework">Homework</option>
                <option value="quiz">Quiz</option>
                <option value="exam">Exam</option>
                <option value="project">Project</option>
              </select>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="assignment" className={styles.formLabel}>
              Assignment Name *
            </label>
            <input
              type="text"
              id="assignment"
              name="assignment"
              value={formData.assignment}
              onChange={handleChange}
              className={styles.formInput}
              required
              placeholder="e.g., Chapter 1 Homework"
            />
          </div>

          {formData.course && (
            <div className={styles.formGroup}>
              <label htmlFor="student" className={styles.formLabel}>
                Student *
              </label>
              <select
                id="student"
                name="student"
                value={formData.student}
                onChange={handleChange}
                className={styles.formInput}
                required
                disabled={isEdit}
              >
                <option value="">Select a student</option>
                {filteredStudents.map(student => (
                  <option key={student._id} value={student._id}>
                    {student.name} ({student.email})
                  </option>
                ))}
              </select>
              {students.length > 5 && (
                <div className={styles.studentSearch}>
                  <input
                    type="text"
                    placeholder="Search students..."
                    onChange={(e) => handleStudentSearch(e.target.value)}
                    className={styles.searchInput}
                  />
                </div>
              )}
            </div>
          )}

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label htmlFor="score" className={styles.formLabel}>
                Score *
              </label>
              <input
                type="number"
                id="score"
                name="score"
                value={formData.score}
                onChange={handleChange}
                className={styles.formInput}
                required
                min="0"
                step="0.1"
                placeholder="0-100"
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="maxScore" className={styles.formLabel}>
                Max Score *
              </label>
              <input
                type="number"
                id="maxScore"
                name="maxScore"
                value={formData.maxScore}
                onChange={handleChange}
                className={styles.formInput}
                required
                min="1"
                step="1"
                placeholder="100"
              />
            </div>
          </div>

          {/* Grade Preview */}
          {formData.score && formData.maxScore && (
            <div className={styles.gradePreview}>
              <h4>Grade Preview</h4>
              <div className={styles.previewContent}>
                <div className={`${styles.gradeDisplay} ${getGradeColor(calculatePercentage())}`}>
                  <span className={styles.percentage}>{calculatePercentage()}%</span>
                  <span className={styles.letterGrade}>
                    {getLetterGrade(calculatePercentage())}
                  </span>
                </div>
                <div className={styles.scoreBreakdown}>
                  <span>{formData.score} / {formData.maxScore}</span>
                </div>
              </div>
            </div>
          )}

          <div className={styles.formActions}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-outline"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? 'Saving...' : (isEdit ? 'Update Grade' : 'Add Grade')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GradeModal;
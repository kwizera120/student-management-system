import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { gradeService } from '../../services/gradeService';
import DataTable from '../common/DataTable';
import styles from './GradeList.module.css';

const StudentGradeView = () => {
  const { studentId } = useParams();
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGrades();
  }, [studentId]);

  const fetchGrades = async () => {
    try {
      const response = await gradeService.getStudentGrades(studentId);
      setGrades(response.data);
    } catch (error) {
      console.error('Error fetching student grades:', error);
    } finally {
      setLoading(false);
    }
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
      format: (value) => value?.name || 'N/A'
    },
    {
      key: 'createdAt',
      label: 'Date',
      format: (value) => new Date(value).toLocaleDateString()
    }
  ];

  if (loading) {
    return <div className={styles.loading}>Loading grades...</div>;
  }

  return (
    <div className={styles.gradeList}>
      <div className={styles.header}>
        <h1>Student Grades</h1>
        <p>View all grades for this student</p>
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
          columns={columns}
          data={grades}
          keyField="_id"
        />
      </div>

      {grades.length === 0 && !loading && (
        <div className={styles.emptyState}>
          <h3>No grades found</h3>
          <p>This student has not received any grades yet</p>
        </div>
      )}
    </div>
  );
};

export default StudentGradeView;

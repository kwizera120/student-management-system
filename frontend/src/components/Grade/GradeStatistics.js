import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { gradeService } from '../../services/gradeService';
import BarChart from '../charts/BarChart';
import PieChart from '../charts/PieChart';
import styles from './GradeStatistics.module.css';

const GradeStatistics = () => {
  const { courseId } = useParams();
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatistics();
  }, [courseId]);

  const fetchStatistics = async () => {
    try {
      const response = await gradeService.getCourseStatistics(courseId);
      setStatistics(response.data);
    } catch (error) {
      console.error('Error fetching grade statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading statistics...</div>;
  }

  if (!statistics) {
    return <div className={styles.error}>Error loading statistics</div>;
  }

  const gradeDistributionData = {
    labels: ['A', 'B', 'C', 'D', 'F'],
    datasets: [
      {
        label: 'Number of Grades',
        data: [
          statistics.gradeDistribution.A,
          statistics.gradeDistribution.B,
          statistics.gradeDistribution.C,
          statistics.gradeDistribution.D,
          statistics.gradeDistribution.F
        ],
        backgroundColor: [
          'rgba(39, 174, 96, 0.8)',  // A - Green
          'rgba(45, 156, 219, 0.8)', // B - Blue
          'rgba(242, 201, 76, 0.8)', // C - Yellow
          'rgba(242, 153, 74, 0.8)', // D - Orange
          'rgba(235, 87, 87, 0.8)'   // F - Red
        ],
        borderWidth: 2,
        borderColor: '#fff'
      }
    ]
  };

  const typeDistributionData = {
    labels: Object.keys(statistics.byType),
    datasets: [
      {
        label: 'Average Score by Type',
        data: Object.values(statistics.byType).map(type => type.average),
        backgroundColor: 'rgba(47, 128, 237, 0.8)',
        borderColor: 'rgba(47, 128, 237, 1)',
        borderWidth: 2
      }
    ]
  };

  return (
    <div className={styles.statistics}>
      <div className={styles.header}>
        <h1>Grade Statistics</h1>
        <p>Comprehensive analysis of course grades</p>
      </div>

      {/* Summary Cards */}
      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <div className={styles.summaryIcon}>📊</div>
          <div className={styles.summaryInfo}>
            <h3>Total Grades</h3>
            <div className={styles.summaryValue}>{statistics.totalGrades}</div>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.summaryIcon}>⭐</div>
          <div className={styles.summaryInfo}>
            <h3>Average Grade</h3>
            <div className={styles.summaryValue}>{statistics.averageGrade}%</div>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.summaryIcon}>📝</div>
          <div className={styles.summaryInfo}>
            <h3>Assignment Types</h3>
            <div className={styles.summaryValue}>{Object.keys(statistics.byType).length}</div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className={styles.chartsGrid}>
        <div className={styles.chartCard}>
          <h3>Grade Distribution</h3>
          <PieChart data={gradeDistributionData} />
          <div className={styles.distributionDetails}>
            {Object.entries(statistics.gradeDistribution).map(([grade, count]) => (
              <div key={grade} className={styles.distributionItem}>
                <span className={styles.gradeLabel}>Grade {grade}:</span>
                <span className={styles.gradeCount}>{count}</span>
                <span className={styles.gradePercentage}>
                  ({Math.round((count / statistics.totalGrades) * 100)}%)
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.chartCard}>
          <h3>Performance by Assignment Type</h3>
          <BarChart data={typeDistributionData} />
          <div className={styles.typeDetails}>
            {Object.entries(statistics.byType).map(([type, data]) => (
              <div key={type} className={styles.typeItem}>
                <span className={styles.typeLabel}>{type}:</span>
                <span className={styles.typeAverage}>{data.average}%</span>
                <span className={styles.typeCount}>({data.count})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Assignment Breakdown */}
      {Object.keys(statistics.byAssignment).length > 0 && (
        <div className={styles.assignmentBreakdown}>
          <h3>Assignment Breakdown</h3>
          <div className={styles.assignmentList}>
            {Object.entries(statistics.byAssignment).map(([assignment, data]) => (
              <div key={assignment} className={styles.assignmentItem}>
                <div className={styles.assignmentHeader}>
                  <h4>{assignment}</h4>
                  <span className={styles.assignmentAverage}>{data.average}%</span>
                </div>
                <div className={styles.assignmentDetails}>
                  <span>{data.count} submissions</span>
                  <div className={styles.progressBar}>
                    <div 
                      className={styles.progressFill}
                      style={{ width: `${data.average}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default GradeStatistics;
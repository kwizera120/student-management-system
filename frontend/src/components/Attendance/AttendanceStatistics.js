import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { attendanceService } from '../../services/attendanceService';
import BarChart from '../charts/BarChart';
import PieChart from '../charts/PieChart';
import styles from './AttendanceStatistics.module.css';

const AttendanceStatistics = () => {
  const { courseId } = useParams();
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStatistics = useCallback(async () => {
    try {
      const response = await attendanceService.getCourseAttendanceStatistics(courseId);
      setStatistics(response.data);
    } catch (error) {
      console.error('Error fetching attendance statistics:', error);
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  if (loading) {
    return <div className={styles.loading}>Loading statistics...</div>;
  }

  if (!statistics) {
    return <div className={styles.error}>Error loading statistics</div>;
  }

  const statusDistributionData = {
    labels: ['Present', 'Absent', 'Late', 'Excused'],
    datasets: [
      {
        label: 'Number of Records',
        data: [
          statistics.statusDistribution.present,
          statistics.statusDistribution.absent,
          statistics.statusDistribution.late,
          statistics.statusDistribution.excused
        ],
        backgroundColor: [
          'rgba(39, 174, 96, 0.8)',  // Present - Green
          'rgba(235, 87, 87, 0.8)',  // Absent - Red
          'rgba(242, 201, 76, 0.8)', // Late - Yellow
          'rgba(45, 156, 219, 0.8)'  // Excused - Blue
        ],
        borderWidth: 2,
        borderColor: '#fff'
      }
    ]
  };

  const weeklyAttendanceData = {
    labels: statistics.weeklyData.map(week => `Week ${week.week}`),
    datasets: [
      {
        label: 'Attendance Rate (%)',
        data: statistics.weeklyData.map(week => week.attendanceRate),
        backgroundColor: 'rgba(47, 128, 237, 0.8)',
        borderColor: 'rgba(47, 128, 237, 1)',
        borderWidth: 2
      }
    ]
  };

  return (
    <div className={styles.statistics}>
      <div className={styles.header}>
        <h1>Attendance Statistics</h1>
        <p>Comprehensive analysis of course attendance</p>
      </div>

      {/* Summary Cards */}
      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <div className={styles.summaryIcon}>≡ƒôè</div>
          <div className={styles.summaryInfo}>
            <h3>Total Records</h3>
            <div className={styles.summaryValue}>{statistics.totalRecords}</div>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.summaryIcon}>Γ¡É</div>
          <div className={styles.summaryInfo}>
            <h3>Overall Rate</h3>
            <div className={styles.summaryValue}>{statistics.overallAttendanceRate}%</div>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.summaryIcon}>≡ƒô¥</div>
          <div className={styles.summaryInfo}>
            <h3>Active Students</h3>
            <div className={styles.summaryValue}>{statistics.activeStudents}</div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className={styles.chartsGrid}>
        <div className={styles.chartCard}>
          <h3>Attendance Status Distribution</h3>
          <PieChart data={statusDistributionData} />
          <div className={styles.distributionDetails}>
            {Object.entries(statistics.statusDistribution).map(([status, count]) => (
              <div key={status} className={styles.distributionItem}>
                <span className={styles.statusLabel}>{status.charAt(0).toUpperCase() + status.slice(1)}:</span>
                <span className={styles.statusCount}>{count}</span>
                <span className={styles.statusPercentage}>
                  ({Math.round((count / statistics.totalRecords) * 100)}%)
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.chartCard}>
          <h3>Weekly Attendance Trend</h3>
          <BarChart data={weeklyAttendanceData} />
          <div className={styles.trendDetails}>
            <div className={styles.trendItem}>
              <span className={styles.trendLabel}>Best Week:</span>
              <span className={styles.trendValue}>
                Week {statistics.bestWeek} ({statistics.bestWeekRate}%)
              </span>
            </div>
            <div className={styles.trendItem}>
              <span className={styles.trendLabel}>Worst Week:</span>
              <span className={styles.trendValue}>
                Week {statistics.worstWeek} ({statistics.worstWeekRate}%)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Student Breakdown */}
      {statistics.studentBreakdown.length > 0 && (
        <div className={styles.studentBreakdown}>
          <h3>Student Attendance Breakdown</h3>
          <div className={styles.studentList}>
            {statistics.studentBreakdown.map(student => (
              <div key={student.studentId} className={styles.studentItem}>
                <div className={styles.studentHeader}>
                  <h4>{student.name}</h4>
                  <span className={styles.studentRate}>{student.attendanceRate}%</span>
                </div>
                <div className={styles.studentDetails}>
                  <span>{student.present} present, {student.absent} absent</span>
                  <div className={styles.progressBar}>
                    <div
                      className={styles.progressFill}
                      style={{ width: `${student.attendanceRate}%` }}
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

export default AttendanceStatistics;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { courseService } from '../../services/courseService';
import { gradeService } from '../../services/gradeService';
import StatCard from '../common/StatCard';
import DataTable from '../common/DataTable';
import ProgressChart from '../charts/ProgressChart';
import styles from './StudentDashboard.module.css';

const StudentDashboard = () => {
  const [stats, setStats] = useState({
    enrolledCourses: 0,
    assignmentsDue: 0,
    averageGrade: 0,
    attendanceRate: 0
  });
  const [upcomingAssignments, setUpcomingAssignments] = useState([]);
  const [recentGrades, setRecentGrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [coursesRes, gradesRes] = await Promise.all([
        courseService.getCourses(),
        gradeService.getGrades()
      ]);

      const courses = coursesRes.data;
      const grades = gradesRes.data;

      const averageGrade = grades.length > 0 
        ? (grades.reduce((acc, grade) => acc + (grade.score / grade.maxScore) * 100, 0) / grades.length).toFixed(1)
        : 0;

      setStats({
        enrolledCourses: courses.length,
        assignmentsDue: 3, // This would come from assignments API
        averageGrade,
        attendanceRate: 95 // This would come from attendance API
      });

      // Sample upcoming assignments
      setUpcomingAssignments([
        {
          id: 1,
          course: 'Mathematics 101',
          assignment: 'Linear Algebra Homework',
          dueDate: '2024-01-15',
          priority: 'High'
        },
        {
          id: 2,
          course: 'Physics 201',
          assignment: 'Lab Report - Mechanics',
          dueDate: '2024-01-18',
          priority: 'Medium'
        },
        {
          id: 3,
          course: 'Computer Science 101',
          assignment: 'Programming Project',
          dueDate: '2024-01-20',
          priority: 'High'
        }
      ]);

      setRecentGrades(grades.slice(0, 5).map(grade => ({
        id: grade._id,
        course: grade.course?.title || 'N/A',
        assignment: grade.assignment,
        score: `${grade.score}/${grade.maxScore}`,
        percentage: `${Math.round((grade.score / grade.maxScore) * 100)}%`,
        type: grade.type
      })));

    } catch (error) {
      console.error('Error fetching student dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const gradeDistributionData = {
    labels: ['A', 'B', 'C', 'D', 'F'],
    datasets: [
      {
        label: 'Your Grades',
        data: [85, 75, 65, 55, 45],
        backgroundColor: 'rgba(47, 128, 237, 0.8)',
        borderColor: 'rgba(47, 128, 237, 1)',
        borderWidth: 2
      }
    ]
  };

  const assignmentColumns = [
    { key: 'course', label: 'Course' },
    { key: 'assignment', label: 'Assignment' },
    { key: 'dueDate', label: 'Due Date' },
    { key: 'priority', label: 'Priority' }
  ];

  const gradeColumns = [
    { key: 'course', label: 'Course' },
    { key: 'assignment', label: 'Assignment' },
    { key: 'score', label: 'Score' },
    { key: 'percentage', label: 'Percentage' },
    { key: 'type', label: 'Type' }
  ];

  if (loading) {
    return <div className={styles.loading}>Loading dashboard...</div>;
  }

  return (
    <div className={styles.studentDashboard}>
      {/* Statistics Cards */}
      <div className={styles.statsGrid}>
        <StatCard
          title="Enrolled Courses"
          value={stats.enrolledCourses}
          change="Full time"
          changeType="positive"
          icon="📚"
        />
        <StatCard
          title="Assignments Due"
          value={stats.assignmentsDue}
          change="2 this week"
          changeType="warning"
          icon="⏰"
        />
        <StatCard
          title="Average Grade"
          value={`${stats.averageGrade}%`}
          change="+2% from last term"
          changeType="positive"
          icon="📊"
        />
        <StatCard
          title="Attendance Rate"
          value={`${stats.attendanceRate}%`}
          change="Perfect this month!"
          changeType="positive"
          icon="✅"
        />
      </div>

      {/* Charts and Upcoming Assignments */}
      <div className={styles.chartsGrid}>
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3>Grade Distribution</h3>
          </div>
          <ProgressChart data={gradeDistributionData} />
        </div>

        <div className={styles.tableCard}>
          <div className={styles.tableHeader}>
            <h3>Upcoming Assignments</h3>
            <Link to="/grades" className={styles.viewAllBtn}>View All</Link>
          </div>
          <DataTable
            columns={assignmentColumns}
            data={upcomingAssignments}
            keyField="id"
          />
        </div>
      </div>

      {/* Recent Grades */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <h3>Recent Grades</h3>
          <Link to="/grades" className={styles.viewAllBtn}>View All</Link>
        </div>
        <DataTable
          columns={gradeColumns}
          data={recentGrades}
          keyField="id"
        />
      </div>

      {/* Today's Schedule */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <h3>Today's Schedule</h3>
        </div>
        <div className={styles.scheduleList}>
          <div className={styles.scheduleItem}>
            <div className={styles.scheduleTime}>09:00 - 10:30</div>
            <div className={styles.scheduleDetails}>
              <strong>Mathematics 101</strong>
              <span>Room 201 - Prof. Smith</span>
            </div>
          </div>
          <div className={styles.scheduleItem}>
            <div className={styles.scheduleTime}>11:00 - 12:30</div>
            <div className={styles.scheduleDetails}>
              <strong>Computer Science 101</strong>
              <span>Lab 105 - Prof. Johnson</span>
            </div>
          </div>
          <div className={styles.scheduleItem}>
            <div className={styles.scheduleTime}>14:00 - 15:30</div>
            <div className={styles.scheduleDetails}>
              <strong>Physics 201</strong>
              <span>Room 305 - Prof. Wilson</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;  // DEFAULT export
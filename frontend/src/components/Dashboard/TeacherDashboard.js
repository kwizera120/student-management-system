import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { courseService } from '../../services/courseService';
import { gradeService } from '../../services/gradeService';
import StatCard from '../common/StatCard';
import DataTable from '../common/DataTable';
import LineChart from '../charts/LineChart';
import styles from './TeacherDashboard.module.css';

const TeacherDashboard = () => {
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    assignmentsGraded: 0,
    averageGrade: 0
  });
  const [upcomingClasses, setUpcomingClasses] = useState([]);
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

      const totalStudents = courses.reduce((acc, course) => acc + (course.students?.length || 0), 0);
      const assignmentsGraded = grades.length;
      const averageGrade = grades.length > 0 
        ? (grades.reduce((acc, grade) => acc + (grade.score / grade.maxScore) * 100, 0) / grades.length).toFixed(1)
        : 0;

      setStats({
        totalCourses: courses.length,
        totalStudents,
        assignmentsGraded,
        averageGrade
      });

      // Sample upcoming classes
      setUpcomingClasses([
        {
          id: 1,
          course: 'Mathematics 101',
          time: '10:00 AM',
          room: 'Room 201',
          students: 24
        },
        {
          id: 2,
          course: 'Physics 201',
          time: '2:00 PM',
          room: 'Lab 105',
          students: 18
        }
      ]);

      setRecentGrades(grades.slice(0, 5).map(grade => ({
        id: grade._id,
        student: grade.student?.name || 'N/A',
        course: grade.course?.title || 'N/A',
        assignment: grade.assignment,
        score: `${grade.score}/${grade.maxScore}`,
        type: grade.type,
        date: new Date(grade.createdAt).toLocaleDateString()
      })));

    } catch (error) {
      console.error('Error fetching teacher dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const performanceData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
    datasets: [
      {
        label: 'Class Average',
        data: [72, 75, 78, 82, 85, 88],
        borderColor: 'rgba(47, 128, 237, 1)',
        backgroundColor: 'rgba(47, 128, 237, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  };

  const classColumns = [
    { key: 'course', label: 'Course' },
    { key: 'time', label: 'Time' },
    { key: 'room', label: 'Room' },
    { key: 'students', label: 'Students' }
  ];

  const gradeColumns = [
    { key: 'student', label: 'Student' },
    { key: 'course', label: 'Course' },
    { key: 'assignment', label: 'Assignment' },
    { key: 'score', label: 'Score' },
    { key: 'type', label: 'Type' },
    { key: 'date', label: 'Date' }
  ];

  if (loading) {
    return <div className={styles.loading}>Loading dashboard...</div>;
  }

  return (
    <div className={styles.teacherDashboard}>
      {/* Statistics Cards */}
      <div className={styles.statsGrid}>
        <StatCard
          title="My Courses"
          value={stats.totalCourses}
          change="2 this semester"
          changeType="positive"
          icon="📚"
        />
        <StatCard
          title="Total Students"
          value={stats.totalStudents}
          change="+5 from last term"
          changeType="positive"
          icon="👥"
        />
        <StatCard
          title="Assignments Graded"
          value={stats.assignmentsGraded}
          change="15 this week"
          changeType="positive"
          icon="📝"
        />
        <StatCard
          title="Average Grade"
          value={`${stats.averageGrade}%`}
          change="+3% improvement"
          changeType="positive"
          icon="📊"
        />
      </div>

      {/* Charts and Upcoming Classes */}
      <div className={styles.chartsGrid}>
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3>Class Performance Trend</h3>
          </div>
          <LineChart data={performanceData} />
        </div>

        <div className={styles.tableCard}>
          <div className={styles.tableHeader}>
            <h3>Today's Classes</h3>
          </div>
          <DataTable
            columns={classColumns}
            data={upcomingClasses}
            keyField="id"
          />
        </div>
      </div>

      {/* Recent Grades */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <h3>Recently Graded Assignments</h3>
          <Link to="/grades" className={styles.viewAllBtn}>View All</Link>
        </div>
        <DataTable
          columns={gradeColumns}
          data={recentGrades}
          keyField="id"
        />
      </div>

      {/* Quick Actions */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <h3>Quick Actions</h3>
        </div>
        <div className={styles.quickActions}>
          <Link to="/grades" className="btn btn-primary">Grade Assignments</Link>
          <Link to="/attendance" className="btn btn-outline">Take Attendance</Link>
          <button className="btn btn-outline">Create Assignment</button>
          <button className="btn btn-outline">Send Announcement</button>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;  // DEFAULT export
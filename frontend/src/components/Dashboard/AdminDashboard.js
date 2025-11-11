import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { userService } from '../../services/userService';
import { courseService } from '../../services/courseService';
import StatCard from '../common/StatCard';
import DataTable from '../common/DataTable';
import BarChart from '../charts/BarChart';
import PieChart from '../charts/PieChart';
import styles from './AdminDashboard.module.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalTeachers: 0,
    totalCourses: 0,
    activeCourses: 0
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [usersRes, coursesRes] = await Promise.all([
        userService.getUsers(),
        courseService.getCourses()
      ]);

      const users = usersRes.data;
      const courses = coursesRes.data;

      const students = users.filter(user => user.role === 'student');
      const teachers = users.filter(user => user.role === 'teacher');
      const activeCourses = courses.filter(course => course.isActive);

      setStats({
        totalUsers: users.length,
        totalStudents: students.length,
        totalTeachers: teachers.length,
        totalCourses: courses.length,
        activeCourses: activeCourses.length
      });

      setRecentUsers(users.slice(0, 5).map(user => ({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.isActive ? 'Active' : 'Inactive',
        joinDate: new Date(user.createdAt).toLocaleDateString()
      })));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Sample chart data
  const enrollmentData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Student Enrollment',
        data: [65, 78, 90, 81, 86, 95],
        backgroundColor: 'rgba(47, 128, 237, 0.8)',
        borderColor: 'rgba(47, 128, 237, 1)',
        borderWidth: 2
      }
    ]
  };

  const roleDistributionData = {
    labels: ['Students', 'Teachers', 'Admins'],
    datasets: [
      {
        data: [stats.totalStudents, stats.totalTeachers, 1],
        backgroundColor: [
          'rgba(47, 128, 237, 0.8)',
          'rgba(86, 204, 242, 0.8)',
          'rgba(39, 174, 96, 0.8)'
        ],
        borderWidth: 2,
        borderColor: '#fff'
      }
    ]
  };

  const userColumns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    { key: 'status', label: 'Status' },
    { key: 'joinDate', label: 'Join Date' }
  ];

  if (loading) {
    return <div className={styles.loading}>Loading dashboard...</div>;
  }

  return (
    <div className={styles.adminDashboard}>
      {/* Statistics Cards */}
      <div className={styles.statsGrid}>
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          change="+12%"
          changeType="positive"
          icon="👥"
        />
        <StatCard
          title="Students"
          value={stats.totalStudents}
          change="+8%"
          changeType="positive"
          icon="🎓"
        />
        <StatCard
          title="Teachers"
          value={stats.totalTeachers}
          change="+2"
          changeType="positive"
          icon="👨‍🏫"
        />
        <StatCard
          title="Active Courses"
          value={stats.activeCourses}
          change={`${Math.round((stats.activeCourses / stats.totalCourses) * 100)}%`}
          changeType="positive"
          icon="📚"
        />
      </div>

      {/* Charts */}
      <div className={styles.chartsGrid}>
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3>Student Enrollment Trend</h3>
          </div>
          <BarChart data={enrollmentData} />
        </div>

        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3>User Distribution</h3>
          </div>
          <PieChart data={roleDistributionData} />
        </div>
      </div>

      {/* Recent Users Table */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <h3>Recent Users</h3>
          <Link to="/users" className={styles.viewAllBtn}>View All</Link>
        </div>
        <DataTable
          columns={userColumns}
          data={recentUsers}
          keyField="id"
        />
      </div>

      {/* Quick Actions */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <h3>Quick Actions</h3>
        </div>
        <div className={styles.quickActions}>
          <Link to="/users" className="btn btn-primary">Add New User</Link>
          <Link to="/courses/new" className="btn btn-outline">Create Course</Link>
          <button className="btn btn-outline">Generate Reports</button>
          <button className="btn btn-outline">System Settings</button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;  // DEFAULT export
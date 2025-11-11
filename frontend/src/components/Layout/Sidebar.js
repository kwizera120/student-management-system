import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Sidebar.module.css';

const Sidebar = () => {
  const { isAdmin, isTeacher } = useAuth();

  return (
    <aside className={styles.sidebar}>
      <nav className={styles.navigation}>
        <ul>
          <li>
            <NavLink to="/" end className={({ isActive }) => isActive ? styles.active : ''}>
              Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink to="/courses" className={({ isActive }) => isActive ? styles.active : ''}>
              Courses
            </NavLink>
          </li>
          <li>
            <NavLink to="/grades" className={({ isActive }) => isActive ? styles.active : ''}>
              Grades
            </NavLink>
          </li>
          <li>
            <NavLink to="/attendance" className={({ isActive }) => isActive ? styles.active : ''}>
              Attendance
            </NavLink>
          </li>
          {(isAdmin || isTeacher) && (
            <li>
              <NavLink to="/users" className={({ isActive }) => isActive ? styles.active : ''}>
                Users
              </NavLink>
            </li>
          )}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
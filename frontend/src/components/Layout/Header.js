import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Header.module.css';

const Header = () => {
  const { user, logout } = useAuth();

  return (
    <header className={styles.header}>
      <div className={styles.logo}>
        <Link to="/">Student Portal</Link>
      </div>
      <div className={styles.userActions}>
        {user && (
          <span className={styles.welcomeMessage}>
            Welcome, {user.firstName} {user.lastName} ({user.role})
          </span>
        )}
        <button onClick={logout} className={styles.logoutButton}>
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;
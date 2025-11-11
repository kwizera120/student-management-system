import React from 'react';
import styles from './StatCard.module.css';

const StatCard = ({ title, value, change, changeType, icon }) => {
  return (
    <div className={styles.statCard}>
      <div className={styles.statHeader}>
        <h3>{title}</h3>
        <span className={styles.statIcon}>{icon}</span>
      </div>
      <div className={styles.statValue}>{value}</div>
      <div className={`${styles.statChange} ${styles[changeType]}`}>
        {change}
      </div>
    </div>
  );
};

export default StatCard;  // DEFAULT export
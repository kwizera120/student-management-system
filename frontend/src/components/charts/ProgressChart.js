import React from 'react';
import styles from './Charts.module.css';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

// Register required Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

// A simple Doughnut-based progress/chart component
// Used by StudentDashboard to display grade distribution
const ProgressChart = ({ data, options }) => {
  const defaultOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom' },
      tooltip: { enabled: true },
    },
    cutout: '60%',
  };

  // Ensure dataset has colors; provide theme-aligned defaults if missing
  const normalizedData = data && data.datasets ? {
    ...data,
    datasets: data.datasets.map((ds) => ({
      backgroundColor:
        ds.backgroundColor || [
          'rgba(135, 206, 235, 0.8)',  // Sky Blue
          'rgba(30, 58, 138, 0.8)',    // Navy Blue
          'rgba(255, 127, 80, 0.8)',   // Coral
          'rgba(245, 158, 11, 0.8)',   // Amber
          'rgba(16, 185, 129, 0.8)',   // Modern Green
        ],
      borderColor: ds.borderColor || '#FFFFFF',
      borderWidth: ds.borderWidth ?? 1,
      ...ds,
    })),
  } : {
    labels: [],
    datasets: [],
  };

  return (
    <div className={styles.progressChart}>
      <Doughnut data={normalizedData} options={options || defaultOptions} />
    </div>
  );
};

export default ProgressChart;
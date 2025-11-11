import React from 'react';
import styles from './Charts.module.css';

// Simple bar chart implementation using CSS
// In a real app, you'd use Chart.js or similar
const BarChart = ({ data }) => {
  const maxValue = Math.max(...data.datasets[0].data);
  
  return (
    <div className={styles.barChart}>
      <div className={styles.barChartBars}>
        {data.datasets[0].data.map((value, index) => (
          <div key={index} className={styles.barChartItem}>
            <div
              className={styles.barChartBar}
              style={{
                height: `${(value / maxValue) * 100}%`,
                backgroundColor: data.datasets[0].backgroundColor
              }}
            >
              <span className={styles.barChartValue}>{value}</span>
            </div>
            <div className={styles.barChartLabel}>
              {data.labels[index]}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BarChart;
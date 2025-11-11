import React from 'react';
import styles from './Charts.module.css';

// Simple pie chart implementation using CSS
// In a real app, you'd use Chart.js or similar
const PieChart = ({ data }) => {
  const total = data.datasets[0].data.reduce((sum, value) => sum + value, 0);
  let cumulativePercentage = 0;

  return (
    <div className={styles.pieChart}>
      <div className={styles.pieChartContainer}>
        <svg viewBox="0 0 100 100" className={styles.pieChartSvg}>
          {data.datasets[0].data.map((value, index) => {
            const percentage = (value / total) * 100;
            const startAngle = (cumulativePercentage / 100) * 360;
            const endAngle = ((cumulativePercentage + percentage) / 100) * 360;
            cumulativePercentage += percentage;

            const largeArcFlag = percentage > 50 ? 1 : 0;
            const startX = 50 + 40 * Math.cos((startAngle * Math.PI) / 180);
            const startY = 50 + 40 * Math.sin((startAngle * Math.PI) / 180);
            const endX = 50 + 40 * Math.cos((endAngle * Math.PI) / 180);
            const endY = 50 + 40 * Math.sin((endAngle * Math.PI) / 180);

            const pathData = [
              `M 50 50`,
              `L ${startX} ${startY}`,
              `A 40 40 0 ${largeArcFlag} 1 ${endX} ${endY}`,
              'Z'
            ].join(' ');

            return (
              <path
                key={index}
                d={pathData}
                fill={data.datasets[0].backgroundColor[index]}
                stroke="#fff"
                strokeWidth="1"
              />
            );
          })}
        </svg>
      </div>
      <div className={styles.pieChartLegend}>
        {data.labels.map((label, index) => (
          <div key={index} className={styles.legendItem}>
            <div
              className={styles.legendColor}
              style={{ backgroundColor: data.datasets[0].backgroundColor[index] }}
            ></div>
            <span className={styles.legendLabel}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PieChart;

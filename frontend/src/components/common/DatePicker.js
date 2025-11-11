import React from 'react';
import styles from './DatePicker.module.css';

const DatePicker = ({ value, onChange, placeholder = "Select date...", size = "medium" }) => {
  return (
    <div className={`${styles.datePicker} ${styles[size]}`}>
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={styles.dateInput}
        placeholder={placeholder}
      />
    </div>
  );
};

export default DatePicker;
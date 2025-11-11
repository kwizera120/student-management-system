import React from 'react';
import styles from './FilterDropdown.module.css';

const FilterDropdown = ({ value, onChange, options, placeholder = "Filter..." }) => {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={styles.filterDropdown}
    >
      {placeholder && (
        <option value="">{placeholder}</option>
      )}
      {options.map(option => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
};

export default FilterDropdown;
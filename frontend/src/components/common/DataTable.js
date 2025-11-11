import React from 'react';
import styles from './DataTable.module.css';

const DataTable = ({ columns, data, keyField, onRowClick }) => {
  return (
    <div className={styles.tableContainer}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map(column => (
              <th key={column.key} className={styles.th}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map(row => (
            <tr 
              key={row[keyField]} 
              className={styles.tr}
              onClick={() => onRowClick && onRowClick(row)}
            >
              {columns.map(column => (
                <td key={column.key} className={styles.td}>
                  {column.format ? column.format(row[column.key], row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {data.length === 0 && (
        <div className={styles.emptyState}>
          No data available
        </div>
      )}
    </div>
  );
};

export default DataTable;  // DEFAULT export
import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { attendanceService } from '../../services/attendanceService';
import DataTable from '../common/DataTable';
import styles from './AttendanceList.module.css';

const StudentAttendanceView = () => {
  const { studentId } = useParams();
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAttendance = useCallback(async () => {
    try {
      const response = await attendanceService.getStudentAttendance(studentId);
      setAttendance(response.data);
    } catch (error) {
      console.error('Error fetching student attendance:', error);
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  const getStatusBadge = (status) => {
    const statusConfig = {
      present: { label: 'Present', class: styles.statusPresent },
      absent: { label: 'Absent', class: styles.statusAbsent },
      late: { label: 'Late', class: styles.statusLate },
      excused: { label: 'Excused', class: styles.statusExcused }
    };

    const config = statusConfig[status] || { label: status, class: styles.statusUnknown };

    return (
      <span className={`${styles.statusBadge} ${config.class}`}>
        {config.label}
      </span>
    );
  };

  const columns = [
    {
      key: 'date',
      label: 'Date',
      format: (value) => new Date(value).toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    },
    {
      key: 'course',
      label: 'Course',
      format: (value) => value?.courseCode || 'N/A'
    },
    {
      key: 'status',
      label: 'Status',
      format: (value) => getStatusBadge(value)
    },
    {
      key: 'recordedBy',
      label: 'Recorded By',
      format: (value) => value?.name || 'N/A'
    },
    {
      key: 'createdAt',
      label: 'Recorded At',
      format: (value) => new Date(value).toLocaleString()
    }
  ];

  if (loading) {
    return <div className={styles.loading}>Loading attendance records...</div>;
  }

  return (
    <div className={styles.attendanceList}>
      <div className={styles.header}>
        <h1>Student Attendance</h1>
        <p>View all attendance records for this student</p>
      </div>

      {/* Statistics Summary */}
      {attendance.length > 0 && (
        <div className={styles.statisticsSummary}>
          <div className={styles.statCard}>
            <h3>Total Records</h3>
            <div className={styles.statValue}>{attendance.length}</div>
          </div>
          <div className={styles.statCard}>
            <h3>Present Rate</h3>
            <div className={styles.statValue}>
              {Math.round(
                (attendance.filter(record =>
                  record.status === 'present' || record.status === 'late'
                ).length / attendance.length) * 100
              )}%
            </div>
          </div>
          <div className={styles.statCard}>
            <h3>Recent Activity</h3>
            <div className={styles.statValue}>
              {new Date(attendance[0]?.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
      )}

      {/* Attendance Table */}
      <div className={styles.tableCard}>
        <DataTable
          columns={columns}
          data={attendance}
          keyField="_id"
        />
      </div>

      {attendance.length === 0 && !loading && (
        <div className={styles.emptyState}>
          <h3>No attendance records found</h3>
          <p>This student has no attendance records yet</p>
        </div>
      )}
    </div>
  );
};

export default StudentAttendanceView;

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { courseService } from '../../services/courseService';
import { userService } from '../../services/userService';
import styles from './CourseForm.module.css';

const CourseForm = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    courseCode: '',
    title: '',
    description: '',
    credits: 3,
    teacher: user.role === 'teacher' ? user.id : '',
    schedule: {
      days: [],
      time: '',
      room: ''
    },
    isActive: true
  });

  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const daysOptions = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  useEffect(() => {
    if (isAdmin) {
      fetchTeachers();
    }
    
    if (isEdit) {
      fetchCourse();
    }
  }, [id, isAdmin]);

  const fetchTeachers = async () => {
    try {
      const response = await userService.getUsers();
      const teachers = response.data.filter(u => u.role === 'teacher' && u.isActive);
      setTeachers(teachers);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  const fetchCourse = async () => {
    try {
      setLoading(true);
      const response = await courseService.getCourse(id);
      setFormData(response.data);
    } catch (error) {
      console.error('Error fetching course:', error);
      setError('Error loading course data');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.startsWith('schedule.')) {
      const scheduleField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        schedule: {
          ...prev.schedule,
          [scheduleField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleDayChange = (day) => {
    setFormData(prev => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        days: prev.schedule.days.includes(day)
          ? prev.schedule.days.filter(d => d !== day)
          : [...prev.schedule.days, day]
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      if (isEdit) {
        await courseService.updateCourse(id, formData);
      } else {
        await courseService.createCourse(formData);
      }
      navigate('/courses');
    } catch (error) {
      setError(error.response?.data?.message || 'Error saving course');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading course data...</div>;
  }

  return (
    <div className={styles.courseForm}>
      <div className={styles.header}>
        <h1>{isEdit ? 'Edit Course' : 'Create New Course'}</h1>
        <p>{isEdit ? 'Update course information' : 'Add a new course to the system'}</p>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        {error && (
          <div className={styles.errorMessage}>
            {error}
          </div>
        )}

        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label htmlFor="courseCode" className={styles.formLabel}>
              Course Code *
            </label>
            <input
              type="text"
              id="courseCode"
              name="courseCode"
              value={formData.courseCode}
              onChange={handleChange}
              className={styles.formInput}
              required
              placeholder="e.g., MATH101"
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="credits" className={styles.formLabel}>
              Credits *
            </label>
            <select
              id="credits"
              name="credits"
              value={formData.credits}
              onChange={handleChange}
              className={styles.formInput}
              required
            >
              {[1, 2, 3, 4, 5].map(credit => (
                <option key={credit} value={credit}>
                  {credit} credit{credit !== 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="title" className={styles.formLabel}>
            Course Title *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className={styles.formInput}
            required
            placeholder="e.g., Introduction to Mathematics"
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="description" className={styles.formLabel}>
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            className={styles.formTextarea}
            rows="4"
            placeholder="Course description and objectives..."
          />
        </div>

        {isAdmin && (
          <div className={styles.formGroup}>
            <label htmlFor="teacher" className={styles.formLabel}>
              Teacher *
            </label>
            <select
              id="teacher"
              name="teacher"
              value={formData.teacher}
              onChange={handleChange}
              className={styles.formInput}
              required
            >
              <option value="">Select a teacher</option>
              {teachers.map(teacher => (
                <option key={teacher._id} value={teacher._id}>
                  {teacher.name} ({teacher.email})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className={styles.scheduleSection}>
          <h3>Schedule Information</h3>
          
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Days *</label>
            <div className={styles.daysGrid}>
              {daysOptions.map(day => (
                <label key={day} className={styles.dayCheckbox}>
                  <input
                    type="checkbox"
                    checked={formData.schedule.days.includes(day)}
                    onChange={() => handleDayChange(day)}
                  />
                  <span>{day.substring(0, 3)}</span>
                </label>
              ))}
            </div>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label htmlFor="time" className={styles.formLabel}>
                Time *
              </label>
              <input
                type="time"
                id="time"
                name="schedule.time"
                value={formData.schedule.time}
                onChange={handleChange}
                className={styles.formInput}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="room" className={styles.formLabel}>
                Room
              </label>
              <input
                type="text"
                id="room"
                name="schedule.room"
                value={formData.schedule.room}
                onChange={handleChange}
                className={styles.formInput}
                placeholder="e.g., Room 201"
              />
            </div>
          </div>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
            />
            <span>Active Course</span>
          </label>
        </div>

        <div className={styles.formActions}>
          <button
            type="button"
            onClick={() => navigate('/courses')}
            className="btn btn-outline"
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary"
          >
            {submitting ? 'Saving...' : (isEdit ? 'Update Course' : 'Create Course')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CourseForm;
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import Layout from '../components/Layout/Layout';
import styles from './Profile.module.css';

const Profile = () => {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      setProfile(user);
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.profile?.phone || '',
        address: user.profile?.address || '',
        dateOfBirth: user.profile?.dateOfBirth ? 
          new Date(user.profile.dateOfBirth).toISOString().split('T')[0] : ''
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const updateData = {
        name: formData.name,
        profile: {
          phone: formData.phone,
          address: formData.address,
          dateOfBirth: formData.dateOfBirth
        }
      };

      await userService.updateUser(user.id, updateData);
      setMessage('Profile updated successfully!');
      setIsEditing(false);
      
      // Refresh user data
      const updatedUser = await userService.getUsers();
      const currentUser = updatedUser.data.find(u => u.id === user.id);
      setProfile(currentUser);
      
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error updating profile');
    } finally {
      setLoading(false);
    }
  };

  if (!profile) {
    return (
      <Layout>
        <div className={styles.loading}>Loading profile...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className={styles.profile}>
        <div className={styles.header}>
          <h1>My Profile</h1>
          <p>Manage your account information and preferences</p>
        </div>

        <div className={styles.profileContent}>
          <div className={styles.profileCard}>
            <div className={styles.profileHeader}>
              <div className={styles.avatar}>
                {profile.name?.charAt(0).toUpperCase()}
              </div>
              <div className={styles.profileInfo}>
                <h2>{profile.name}</h2>
                <p>{profile.email}</p>
                <span className={`${styles.role} ${styles[profile.role]}`}>
                  {profile.role}
                </span>
              </div>
              <div className={styles.profileActions}>
                {!isEditing ? (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="btn btn-primary"
                  >
                    Edit Profile
                  </button>
                ) : (
                  <button 
                    onClick={() => setIsEditing(false)}
                    className="btn btn-outline"
                  >
                    Cancel
                  </button>
                )}
                <button 
                  onClick={logout}
                  className="btn btn-outline"
                  style={{ color: 'var(--error)' }}
                >
                  Logout
                </button>
              </div>
            </div>

            {message && (
              <div className={`${styles.message} ${message.includes('Error') ? styles.error : styles.success}`}>
                {message}
              </div>
            )}

            {!isEditing ? (
              <div className={styles.profileDetails}>
                <div className={styles.detailSection}>
                  <h3>Personal Information</h3>
                  <div className={styles.detailGrid}>
                    <div className={styles.detailItem}>
                      <label>Full Name</label>
                      <p>{profile.name}</p>
                    </div>
                    <div className={styles.detailItem}>
                      <label>Email Address</label>
                      <p>{profile.email}</p>
                    </div>
                    <div className={styles.detailItem}>
                      <label>Phone Number</label>
                      <p>{profile.profile?.phone || 'Not provided'}</p>
                    </div>
                    <div className={styles.detailItem}>
                      <label>Date of Birth</label>
                      <p>
                        {profile.profile?.dateOfBirth ? 
                          new Date(profile.profile.dateOfBirth).toLocaleDateString() : 
                          'Not provided'
                        }
                      </p>
                    </div>
                  </div>
                </div>

                <div className={styles.detailSection}>
                  <h3>Contact Information</h3>
                  <div className={styles.detailItem}>
                    <label>Address</label>
                    <p>{profile.profile?.address || 'Not provided'}</p>
                  </div>
                </div>

                <div className={styles.detailSection}>
                  <h3>Account Information</h3>
                  <div className={styles.detailGrid}>
                    <div className={styles.detailItem}>
                      <label>User Role</label>
                      <p className={`${styles.role} ${styles[profile.role]}`}>
                        {profile.role}
                      </p>
                    </div>
                    <div className={styles.detailItem}>
                      <label>Account Status</label>
                      <p className={profile.isActive ? styles.active : styles.inactive}>
                        {profile.isActive ? 'Active' : 'Inactive'}
                      </p>
                    </div>
                    <div className={styles.detailItem}>
                      <label>Member Since</label>
                      <p>
                        {profile.createdAt ? 
                          new Date(profile.createdAt).toLocaleDateString() : 
                          'N/A'
                        }
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className={styles.profileForm}>
                <div className={styles.formSection}>
                  <h3>Personal Information</h3>
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label htmlFor="name" className={styles.formLabel}>
                        Full Name *
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className={styles.formInput}
                        required
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="email" className={styles.formLabel}>
                        Email Address
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        className={styles.formInput}
                        disabled
                      />
                      <small>Email cannot be changed</small>
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="phone" className={styles.formLabel}>
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className={styles.formInput}
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="dateOfBirth" className={styles.formLabel}>
                        Date of Birth
                      </label>
                      <input
                        type="date"
                        id="dateOfBirth"
                        name="dateOfBirth"
                        value={formData.dateOfBirth}
                        onChange={handleChange}
                        className={styles.formInput}
                      />
                    </div>
                  </div>
                </div>

                <div className={styles.formSection}>
                  <h3>Contact Information</h3>
                  <div className={styles.formGroup}>
                    <label htmlFor="address" className={styles.formLabel}>
                      Address
                    </label>
                    <textarea
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      className={styles.formTextarea}
                      rows="3"
                    />
                  </div>
                </div>

                <div className={styles.formActions}>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary"
                  >
                    {loading ? 'Updating...' : 'Update Profile'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="btn btn-outline"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;
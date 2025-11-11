import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/userService';
import DataTable from '../common/DataTable';
import SearchBar from '../common/SearchBar';
import FilterDropdown from '../common/FilterDropdown';
import styles from './UserList.module.css';

const UserList = () => {
  const { user, isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, searchTerm, roleFilter, statusFilter]);

  const fetchUsers = async () => {
    try {
      const response = await userService.getUsers();
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = users;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Role filter
    if (roleFilter !== 'all') {
      filtered = filtered.filter(user => user.role === roleFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(user =>
        statusFilter === 'active' ? user.isActive !== false : user.isActive === false
      );
    }

    setFilteredUsers(filtered);
  };

  const handleToggleUserStatus = async (userId, currentStatus) => {
    try {
      await userService.updateUser(userId, { isActive: !currentStatus });
      setUsers(users.map(u =>
        u._id === userId ? { ...u, isActive: !currentStatus } : u
      ));
    } catch (error) {
      console.error('Error updating user status:', error);
      alert('Error updating user status');
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role', format: (value) => value.charAt(0).toUpperCase() + value.slice(1) },
    { key: 'isActive', label: 'Status', format: (value) => value ? 'Active' : 'Inactive' },
    { key: 'createdAt', label: 'Created', format: (value) => new Date(value).toLocaleDateString() }
  ];

  // Add action column for admin
  if (isAdmin) {
    columns.push({
      key: 'actions',
      label: 'Actions',
      format: (value, row) => (
        <div className={styles.actionButtons}>
          <Link to={`/users/${row._id}`} className={styles.viewBtn}>
            View
          </Link>
          <Link to={`/users/${row._id}/edit`} className={styles.editBtn}>
            Edit
          </Link>
          <button
            onClick={() => handleToggleUserStatus(row._id, row.isActive)}
            className={row.isActive ? styles.deactivateBtn : styles.activateBtn}
          >
            {row.isActive ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      )
    });
  }

  if (loading) {
    return <div className={styles.loading}>Loading users...</div>;
  }

  return (
    <div className={styles.userList}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1>Users</h1>
          <p>Manage and view all users</p>
        </div>
        {isAdmin && (
          <div className={styles.headerRight}>
            <Link to="/users/new" className="btn btn-primary">
              Create New User
            </Link>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <SearchBar
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Search users..."
        />
        <FilterDropdown
          value={roleFilter}
          onChange={setRoleFilter}
          options={[
            { value: 'all', label: 'All Roles' },
            { value: 'admin', label: 'Admin' },
            { value: 'teacher', label: 'Teacher' },
            { value: 'student', label: 'Student' }
          ]}
        />
        <FilterDropdown
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: 'All Status' },
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' }
          ]}
        />
      </div>

      {/* Users Table */}
      <div className={styles.tableCard}>
        <DataTable
          columns={columns}
          data={filteredUsers}
          keyField="_id"
        />
      </div>

      {filteredUsers.length === 0 && !loading && (
        <div className={styles.emptyState}>
          <h3>No users found</h3>
          <p>Try adjusting your search or filters</p>
          {isAdmin && (
            <Link to="/users/new" className="btn btn-primary">
              Create Your First User
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default UserList;

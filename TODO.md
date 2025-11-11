# Student Management System Theme Update Plan

## Overview
Update the student management system to use a sky-blue dominant theme with navy secondary, coral/amber accents, and structured card layouts.

## Color Scheme (Already Defined in global.css)
- Primary: Sky Blue (#87CEEB) - headers, buttons, highlights
- Secondary: Navy Blue (#1E3A8A) - secondary elements
- Accent: Coral (#FF7F50) / Amber (#F59E0B) - alerts, registration buttons
- Background: Soft White (#FFFFFF)
- Text: Charcoal (#374151)
- Text Light: Cool Gray (#6B7280)

## Tasks

### 1. Update Global Styles
- [ ] Ensure .card-grid uses consistent spacing and sizing
- [ ] Verify .card class has proper rounded corners (16px) and shadows

### 2. Update Dashboard Components
- [ ] AdminDashboard.module.css - Update statsGrid, chartsGrid, tableCard to use consistent card styling and grid layout
- [ ] Dashboard.module.css - Ensure statsGrid, chartsGrid use card-grid class
- [ ] StudentDashboard.module.css - Apply consistent card layouts
- [ ] TeacherDashboard.module.css - Apply consistent card layouts

### 3. Update Common Components
- [ ] StatCard.module.css - Ensure cards have even sizing, rounded corners, shadows
- [ ] CourseList.module.css - Update courseGrid to use card-grid class for left-to-right alignment
- [ ] Update other component CSS files (UserList, Attendance, Grade components) to use consistent card styling

### 4. Update Button and Accent Styling
- [ ] Ensure primary buttons use sky blue
- [ ] Use coral/amber for accent buttons (alerts, registration)
- [ ] Update any hardcoded colors to use CSS variables

### 5. Testing and Verification
- [ ] Test grid layouts on different screen sizes
- [ ] Verify color consistency across components
- [ ] Check rounded corners and shadows on all cards
- [ ] Ensure modern, educational, welcoming appearance

## Files to Edit
- frontend/src/styles/global.css
- frontend/src/components/Dashboard/AdminDashboard.module.css
- frontend/src/components/Dashboard/Dashboard.module.css
- frontend/src/components/Dashboard/StudentDashboard.module.css
- frontend/src/components/Dashboard/TeacherDashboard.module.css
- frontend/src/components/common/StatCard.module.css
- frontend/src/components/Course/CourseList.module.css
- frontend/src/components/User/UserList.module.css
- frontend/src/components/Attendance/AttendanceList.module.css
- frontend/src/components/Grade/GradeList.module.css
- And other component CSS files as needed

# Hostel Management System

A comprehensive web-based hostel management system built with HTML, CSS, and JavaScript. This system provides a complete solution for managing students, staff, rooms, fees, and attendance in a hostel environment.

## Features

### 🏠 Dashboard
- Overview of key metrics (student count, staff count, available rooms, pending fees)
- Quick action buttons for common tasks
- Recent activities feed
- Responsive design with modern UI

### 👨‍🎓 Student Management
- Add, edit, and delete student records
- Track student information (ID, Name, Roll No, Department, Year, Room No, Contact)
- Monitor fees status (Paid/Unpaid)
- Search and filter students by various criteria

### 👥 Staff Management
- Manage staff members (Warden, Cook, Security, Cleaner, Maintenance)
- Track staff information (ID, Name, Role, Contact, Salary)
- Add, edit, and delete staff records
- Search functionality

### 🏘️ Room Management
- Add and manage different room types (Single, Double, Triple)
- Track room capacity and occupancy
- Automatic status updates (Available/Full)
- Room allocation to students

### 💰 Fee Management
- Track student fee payments
- Monitor due dates and payment status
- Link fees to specific students
- Generate fee reports

### 📅 Attendance Management
- Mark daily attendance for students
- Track present/absent status
- Date-based attendance records
- Quick attendance marking interface

### 🎨 Additional Features
- **Dark/Light Theme Toggle**: Switch between light and dark themes
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Search Functionality**: Search across all sections
- **Data Persistence**: All data stored in localStorage
- **Modern UI**: Clean, intuitive interface with smooth animations

## Technology Stack

- **HTML5**: Semantic markup and structure
- **CSS3**: Modern styling with CSS Grid, Flexbox, and CSS Variables
- **JavaScript (ES6+)**: Vanilla JavaScript with modern features
- **Font Awesome**: Icons for better user experience
- **localStorage**: Client-side data persistence

## Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- No additional software installation required

### Installation
1. Download or clone the repository
2. Extract the files to a folder
3. Open `index.html` in your web browser
4. The system is ready to use!

### File Structure
```
HOSTEL33/
├── index.html          # Main HTML file
├── styles.css          # CSS styles and responsive design
├── script.js           # JavaScript functionality
└── README.md           # This file
```

## Usage Guide

### Dashboard
- View key statistics at a glance
- Use quick action buttons to navigate to different sections
- Monitor recent activities

### Adding Students
1. Navigate to the Students section
2. Click "Add Student" button
3. Fill in the required information:
   - Name
   - Roll Number
   - Department
   - Year
   - Room Number (select from available rooms)
   - Contact Number
4. Click "Save" to add the student

### Managing Staff
1. Go to the Staff section
2. Click "Add Staff" to add new staff members
3. Select role from predefined options
4. Enter contact information and salary
5. Save the record

### Room Management
1. Access the Rooms section
2. Add new rooms with type and capacity
3. System automatically tracks occupancy
4. Rooms show status (Available/Full)

### Fee Tracking
1. Navigate to the Fees section
2. Add fee records for students
3. Set due dates and payment status
4. Monitor pending payments

### Attendance
1. Go to the Attendance section
2. Select a date
3. Mark students as Present or Absent
4. View attendance history

### Search and Filter
- Use the search box in the header to find specific records
- Search works across all sections
- Results update in real-time

### Theme Switching
- Click the moon/sun icon in the sidebar to toggle between light and dark themes
- Theme preference is saved automatically

## Data Management

### Data Storage
- All data is stored in the browser's localStorage
- Data persists between browser sessions
- No server required

### Sample Data
The system comes with sample data to demonstrate functionality:
- 3 sample students
- 2 sample staff members
- 4 sample rooms
- 2 sample fee records

### Data Export
- Data can be exported manually from browser developer tools
- Copy localStorage data for backup purposes

## Browser Compatibility

- **Chrome**: 60+
- **Firefox**: 55+
- **Safari**: 12+
- **Edge**: 79+

## Features in Detail

### Responsive Design
- Mobile-first approach
- Adaptive layouts for different screen sizes
- Touch-friendly interface on mobile devices

### Accessibility
- Semantic HTML structure
- Keyboard navigation support
- Screen reader friendly
- High contrast themes

### Performance
- Lightweight and fast loading
- Efficient data management
- Smooth animations and transitions

## Customization

### Adding New Fields
To add new fields to any entity:
1. Update the HTML form in `index.html`
2. Modify the JavaScript functions in `script.js`
3. Update the table display functions

### Styling Changes
- Modify CSS variables in `styles.css` for theme colors
- Update component styles as needed
- Add new CSS classes for custom styling

### Adding New Features
- Extend the JavaScript functionality
- Add new sections to the HTML
- Update the navigation and routing

## Troubleshooting

### Common Issues

**Data not saving:**
- Check if localStorage is enabled in your browser
- Ensure sufficient storage space

**Interface not loading properly:**
- Clear browser cache
- Check for JavaScript errors in console
- Ensure all files are in the same directory

**Search not working:**
- Verify the search input is properly connected
- Check for JavaScript errors

### Browser Console Errors
- Open browser developer tools (F12)
- Check the Console tab for error messages
- Common issues include missing files or JavaScript syntax errors

## Future Enhancements

Potential features for future versions:
- Data export to CSV/PDF
- Advanced reporting and analytics
- Email notifications
- Multi-language support
- Offline functionality
- Data backup and restore
- User authentication and roles
- Advanced search filters
- Bulk operations
- Attendance percentage calculations

## Contributing

To contribute to this project:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For support or questions:
- Check the troubleshooting section
- Review the code comments
- Test in different browsers
- Ensure all files are properly loaded

## Version History

- **v1.0.0**: Initial release with core functionality
- Basic CRUD operations for all entities
- Responsive design
- Dark/light theme support
- Search functionality
- Data persistence with localStorage

---

**Note**: This is a client-side application. For production use with multiple users, consider implementing a backend server and database for data persistence and user management.


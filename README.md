# Complaint Management System POC

This is a proof of concept for a complaint management system using HTML, CSS, and Firebase with role-based access.

## Features

- **Customer**: Create complaints, view status, provide feedback on resolved complaints.
- **Help Desk Agent**: View all complaints, assign to support persons, create complaints on behalf of customers (e.g., from phone calls).
- **Support Person**: View assigned complaints, mark as resolved.

## Testing

Extensive unit tests are available for all JavaScript services, covering success cases, error handling, and edge cases.

To run the tests:

```bash
npm install
npm test
```

Tests use Vitest with jsdom environment to simulate the browser and mock Firebase interactions. Currently includes 24 tests across 4 test files:

- `tests/user.test.js`: User management functions
- `tests/auth.test.js`: Authentication functions
- `tests/audit.test.js`: Audit logging functions
- `tests/complaints.test.js`: Complaint management functions
  - `complaints.js`: Complaints management
  - `app.js`: Main application logic

## Setup

1. Create a Firebase project at https://console.firebase.google.com/
2. Enable Authentication (Email/Password) and Firestore
3. Update `js/config.js` with your Firebase config
4. In Firestore, create a `users` collection with documents (document ID can be auto-generated):
   - Fields: role ('customer', 'agent', 'support'), email, firstName
5. The agent dashboard will automatically fetch support user emails from Firestore.
6. Run with Live Server: Right-click `index.html` > Open with Live Server

## Usage

- Register/login users in Firebase Auth
- Add user profiles in Firestore with roles and firstName
- Login redirects to role-specific dashboard
- **Customers**: Submit complaints, view status, provide feedback
- **Agents**: Use Create Ticket page to create complaints for customers, View Tickets page to see all tickets and click to open details for assignment
- **Support**: View Tickets page to see all tickets, click to open assigned tickets for resolution
..
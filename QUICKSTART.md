# Quick Start Guide - Library Management Mobile App

## Getting Started in 5 Minutes

### Step 1: Install Dependencies

```bash
cd library
npm install
```

### Step 2: Configure Backend URL

Edit `.env` file and update the API URL:

**For Android Emulator:**
```
API_BASE_URL=http://10.0.2.2:3000/api
```

**For iOS Simulator:**
```
API_BASE_URL=http://localhost:3000/api
```

**For Physical Device:**
```
API_BASE_URL=http://YOUR_IP_ADDRESS:3000/api
```

Replace `YOUR_IP_ADDRESS` with your computer's IP address (e.g., `192.168.1.100`)

### Step 3: Start Backend Server

Make sure your backend is running:

```bash
cd ../library-backend
npm start
```

Backend should be running on `http://localhost:3000`

### Step 4: Start React Native App

```bash
cd library
npm start
```

Then press:
- `a` for Android
- `i` for iOS
- `w` for Web

## Default Login Credentials

Check your backend database for admin credentials, or create one using:

```bash
# In library-backend folder
node -e "
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
mongoose.connect('mongodb://localhost:27017/library');
const Admin = require('./src/models/Admin');
bcrypt.hash('admin123', 10).then(hash => {
  Admin.create({
    name: 'Admin',
    email: 'admin@library.com',
    password: hash,
    role: 'ADMIN'
  }).then(() => {
    console.log('Admin created!');
    process.exit();
  });
});
"
```

Then login with:
- **Email:** admin@library.com
- **Password:** admin123

## Common Issues

### 1. Cannot connect to backend

**Problem:** App shows "No response from server"

**Solution:**
- Verify backend is running
- Check API_BASE_URL in `.env` file
- For Android emulator, use `10.0.2.2` instead of `localhost`
- For physical device, ensure both device and computer are on same WiFi

### 2. Metro Bundler cache issues

**Solution:**
```bash
npm start -- -c
```

### 3. Dependencies not installed

**Solution:**
```bash
rm -rf node_modules
npm install
```

## Testing the App

### 1. Login
- Open the app
- Enter admin credentials
- You should see the dashboard

### 2. Add a User
- Navigate to "Users" tab
- Tap the "+" button
- Fill in user details:
  - Name: "John Doe"
  - Contact: "9876543210"
  - Email: "john@example.com" (optional)
- Tap "Add User"

### 3. Create a Plan
- Navigate to "Plans" tab
- Tap the "+" button
- Fill in plan details:
  - Plan Name: "Premium Monthly"
  - Type: "PREMIUM"
  - Duration: "1" month
  - Price: "1000"
  - Total Seats: "50"
- Tap "Add Plan"

### 4. Process Payment
- Navigate to "Payments" tab
- Tap the "+" button
- Select the user you created
- Select the plan you created
- Choose payment method (CASH/UPI/CARD)
- Tap "Process Payment"
- You should see a success message with invoice number

## App Features Overview

### Dashboard
- Total users count
- Active plans count
- Available seats
- Total payments

### User Management
- View all users
- Add new users
- View user details
- Search and filter users

### Plan Management
- View all plans
- Add new plans with different types (REGULAR/PREMIUM/SILENT)
- View plan details
- Track available seats

### Payment Processing
- Process new payments
- Automatic seat deduction
- Auto-generated invoices
- View payment history
- View invoice details

## Development Tips

### Hot Reload
Changes to your code will automatically reload in the app.

### Debugging
- Shake device/press Cmd+D (iOS) or Cmd+M (Android) for dev menu
- Enable "Debug Remote JS" to use Chrome DevTools

### API Inspection
All API calls are logged in the console. Check terminal running `npm start` for logs.

## Next Steps

1. Customize colors and theme in `src/constants/theme.ts`
2. Add more features like:
   - User search and filtering
   - Payment reports
   - Invoice download/sharing
   - Push notifications
3. Implement offline support with Redux/MobX
4. Add unit and integration tests

## Need Help?

Check the main [README.md](./README.md) for detailed documentation.

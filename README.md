# Library Management - React Native App

A comprehensive React Native mobile application for managing a library system with user management, seat plans, payments, and invoicing.

## 🚀 Features

- **Admin Authentication**: Secure JWT-based login system
- **User Management**: Add, view, and manage library members
- **Plan Management**: Configure different seat types (REGULAR, PREMIUM, SILENT)
- **Payment Processing**: Handle payments with CASH, UPI, and CARD options
- **Invoice Generation**: Automatic invoice creation with unique numbers
- **Dashboard**: Overview with statistics and quick actions
- **Environment Configuration**: Support for multiple environments

## 📁 Project Structure

```
library/
├── src/
│   ├── components/        # Reusable UI components
│   │   └── common/       # Common components (Button, Input, Card, etc.)
│   ├── constants/        # App constants and configurations
│   │   ├── index.ts      # Routes, API endpoints, storage keys
│   │   └── theme.ts      # Colors, spacing, typography
│   ├── context/          # React Context providers
│   │   └── AuthContext.tsx
│   ├── navigation/       # Navigation setup
│   │   ├── RootNavigator.tsx
│   │   ├── MainNavigator.tsx
│   │   └── [Feature]Navigator.tsx
│   ├── screens/          # Screen components
│   │   ├── auth/         # Authentication screens
│   │   ├── home/         # Dashboard screen
│   │   ├── users/        # User management screens
│   │   ├── plans/        # Plan management screens
│   │   └── payments/     # Payment screens
│   ├── services/         # API service layer
│   │   ├── apiClient.ts  # Axios instance with interceptors
│   │   ├── authService.ts
│   │   ├── userService.ts
│   │   ├── planService.ts
│   │   └── paymentService.ts
│   ├── types/            # TypeScript type definitions
│   │   ├── index.ts      # Main types
│   │   └── env.d.ts      # Environment variable types
│   └── utils/            # Utility functions
│       ├── storage.ts    # AsyncStorage helpers
│       ├── dateHelpers.ts
│       └── helpers.ts
├── .env                  # Default environment variables
├── .env.development      # Development environment
├── .env.production       # Production environment
├── App.tsx               # Root component
├── babel.config.js       # Babel configuration
├── package.json
└── tsconfig.json

```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (macOS) or Android Emulator

### Installation

1. **Install dependencies:**
   ```bash
   cd library
   npm install
   ```

2. **Configure environment variables:**
   
   Update the `.env` file with your backend API URL:
   ```
   API_BASE_URL=http://localhost:3000/api
   API_TIMEOUT=30000
   ```

   For development with local backend:
   - Android Emulator: Use `http://10.0.2.2:3000/api`
   - iOS Simulator: Use `http://localhost:3000/api`
   - Physical Device: Use your computer's IP address `http://192.168.x.x:3000/api`

3. **Start the development server:**
   ```bash
   npm start
   ```

4. **Run on device/emulator:**
   - iOS: Press `i` or run `npm run ios`
   - Android: Press `a` or run `npm run android`
   - Web: Press `w` or run `npm run web`

## 🔧 Configuration

### Environment Variables

The app supports multiple environments through `.env` files:

- **`.env`**: Default configuration
- **`.env.development`**: Development-specific settings
- **`.env.production`**: Production-specific settings

Available environment variables:
- `API_BASE_URL`: Backend API base URL
- `API_TIMEOUT`: Request timeout in milliseconds
- `DEBUG_MODE`: Enable/disable debug mode

### API Configuration

All API endpoints are configured in `src/constants/index.ts`. The API client automatically:
- Adds JWT token to requests
- Handles 401 unauthorized responses
- Manages request/response interceptors
- Provides error handling

## 📱 Screens

### Authentication
- **Login Screen**: Admin login with email and password

### Dashboard
- **Home Screen**: Overview with statistics and quick actions

### User Management
- **Users List**: View all library members
- **User Detail**: View detailed user information
- **Add User**: Register new library members

### Plan Management
- **Plans List**: View all available plans
- **Plan Detail**: View plan details and seat availability
- **Add Plan**: Create new seat plans

### Payments
- **Payments List**: View all payment transactions
- **Payment Detail**: View detailed payment information
- **Create Payment**: Process new payments and generate invoices

## 🎨 Design System

The app uses a consistent design system defined in `src/constants/theme.ts`:

- **Colors**: Primary, secondary, error, success, etc.
- **Spacing**: Consistent spacing scale (xs, sm, md, lg, xl, xxl)
- **Typography**: Font sizes and weights
- **Shadows**: Elevation levels for cards and components

## 🔐 Authentication Flow

1. User enters credentials on Login Screen
2. App calls `/admin/login` endpoint
3. JWT token is saved to AsyncStorage
4. Token is automatically added to all subsequent API requests
5. On 401 error, user is redirected to Login Screen

## 🚀 Building for Production

### Android

```bash
expo build:android
```

### iOS

```bash
expo build:ios
```

## 📦 Dependencies

### Core
- React Native (via Expo)
- React Navigation
- Axios
- AsyncStorage

### UI
- React Native Toast Message

### Utilities
- date-fns
- react-native-dotenv

## 🔍 Troubleshooting

### Cannot connect to backend
- Verify the `API_BASE_URL` in your `.env` file
- For Android Emulator, use `10.0.2.2` instead of `localhost`
- For physical devices, use your computer's IP address
- Ensure backend server is running

### Build errors
```bash
# Clear cache and rebuild
npm start -- -c
```

### Dependency issues
```bash
# Remove node_modules and reinstall
rm -rf node_modules
npm install
```

## 📝 Development Guidelines

### Adding New Screens
1. Create screen component in appropriate folder
2. Add route constant in `src/constants/index.ts`
3. Register route in navigation stack
4. Add necessary API service methods

### Adding New API Endpoints
1. Define endpoint in `src/constants/index.ts`
2. Create service method in appropriate service file
3. Add TypeScript types in `src/types/index.ts`

### Code Style
- Use TypeScript for type safety
- Follow React Hooks best practices
- Use functional components
- Implement proper error handling
- Add loading states for async operations

## 📄 License

This project is licensed under the 0BSD License.

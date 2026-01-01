# Trish Dating App

A modern, feature-rich dating application built with React Native (Expo) and Express.js backend with MongoDB.

## 🎯 Project Overview

**Trish** is a comprehensive dating app that includes:
- **User Authentication** with JWT tokens
- **Profile Management** with photo uploads and interests
- **Swipe-based Matching** system (like, pass, superlike)
- **Real-time Messaging** with Socket.IO
- **Digital Wallet** system with points
- **Gift Catalog** for premium interactions
- **Location-based Discovery** with geospatial queries
- **Connection Management** (matches, likes, gifts)

## 🏗️ Architecture

### Backend (Express.js + MongoDB)
- **Framework**: Express.js with TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT tokens with bcrypt password hashing
- **Real-time**: Socket.IO for live messaging
- **File Upload**: Cloudinary integration
- **Security**: Helmet, CORS, rate limiting

### Frontend (React Native + Expo)
- **Framework**: React Native with Expo SDK 52
- **Navigation**: Expo Router 4.0.17
- **Styling**: StyleSheet (no external CSS frameworks)
- **Icons**: Lucide React Native
- **Fonts**: Inter (via @expo-google-fonts)
- **State Management**: React Context API

## 📁 Project Structure

```
trish-dating-app/
├── backend/                    # Express.js backend
│   ├── src/
│   │   ├── models/            # MongoDB models
│   │   │   ├── User.ts        # User authentication & profiles
│   │   │   ├── Match.ts       # User matches
│   │   │   ├── Conversation.ts # Chat conversations
│   │   │   ├── Message.ts     # Chat messages
│   │   │   ├── Wallet.ts      # Digital wallet
│   │   │   ├── Transaction.ts # Wallet transactions
│   │   │   ├── Gift.ts        # Gift catalog & sent gifts
│   │   │   └── UserInteraction.ts # Likes, passes, superlikes
│   │   ├── routes/            # API routes
│   │   │   ├── auth.ts        # Authentication endpoints
│   │   │   ├── users.ts       # User discovery & profiles
│   │   │   ├── matches.ts     # Matching system
│   │   │   ├── messages.ts    # Chat functionality
│   │   │   ├── wallet.ts      # Digital wallet
│   │   │   └── gifts.ts       # Gift system
│   │   ├── middleware/        # Express middleware
│   │   │   └── auth.ts        # JWT authentication
│   │   ├── config/            # Configuration
│   │   │   ├── database.ts    # MongoDB connection
│   │   │   └── socket.ts      # Socket.IO setup
│   │   └── index.ts           # Server entry point
│   ├── package.json
│   ├── tsconfig.json
│   └── env.example
├── frontend/                   # React Native frontend
│   ├── app/                   # Expo Router pages
│   │   ├── (tabs)/            # Tab-based navigation
│   │   ├── auth/              # Authentication flows
│   │   ├── onboarding/        # User onboarding
│   │   ├── _layout.tsx        # Root layout
│   │   └── index.tsx          # Entry point
│   ├── components/            # Reusable components
│   ├── contexts/              # React contexts
│   │   └── AuthContext.tsx    # Authentication state
│   ├── lib/                   # Utilities and services
│   │   └── api.ts             # API client
│   ├── package.json
│   └── app.json
├── package.json               # Root package.json (workspaces)
└── README.md
```

## 🗄️ Database Schema

### Core Collections

#### `users`
- User authentication and profile information
- Stores: email, password (hashed), name, age, bio, images, interests, location, preferences
- Geospatial indexing for location-based queries

#### `user_interactions`
- Tracks likes, passes, superlikes between users
- Unique constraint on sender/recipient pairs
- Triggers match creation on mutual likes

#### `matches`
- Created when users mutually like each other
- Can be created via likes, superlikes, or gifts
- Links to conversations

#### `conversations`
- Chat conversations between matched users
- Tracks last message and timestamp
- Auto-created when matches occur

#### `messages`
- Individual chat messages
- Supports text and gift message types
- Real-time updates via Socket.IO

#### `wallets`
- User digital wallet with point balance
- One wallet per user (unique constraint)
- Tracks spending and earnings

#### `transactions`
- Transaction history for wallets
- Credit/debit operations
- Detailed descriptions for transparency

#### `gifts` & `sent_gifts`
- Gift catalog and sent gift tracking
- Gifts can create matches when sent
- Status tracking (pending/accepted/rejected)

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB (local or Atlas)
- Expo CLI
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd trish-dating-app
   ```

2. **Install dependencies**
   ```bash
   npm run install:all
   ```

3. **Backend Setup**
   ```bash
   cd backend
   cp env.example .env
   # Edit .env with your configuration
   npm run dev
   ```

4. **Frontend Setup**
   ```bash
   cd frontend
   npm start
   ```

### Environment Variables

#### Backend (.env)
```bash
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/trish-dating-app
MONGODB_URI_PROD=mongodb+srv://username:password@cluster.mongodb.net/trish-dating-app

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Cloudinary Configuration (for image uploads)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# CORS Configuration
CORS_ORIGIN=http://localhost:3000,http://localhost:8081
```

#### Frontend (.env)
```bash
EXPO_PUBLIC_API_URL=http://localhost:5000/api
```

## 🔐 Authentication Flow

### User Journey
1. **Splash Screen** → **Auth Welcome**
2. **Sign Up/Login** → **Profile Setup** → **Main App**
3. **JWT tokens** stored in AsyncStorage
4. **Automatic token refresh** and logout on expiration

### Security Features
- **Password hashing** with bcrypt
- **JWT token authentication**
- **Rate limiting** on API endpoints
- **CORS protection**
- **Input validation** with express-validator

## 🎨 Design System

### Color Palette
- **Primary**: `#E94E87` (Pink)
- **Secondary**: `#8B5CF6` (Purple)
- **Success**: `#10B981` (Green)
- **Warning**: `#F59E0B` (Amber)
- **Error**: `#EF4444` (Red)
- **Neutral**: `#6B7280` (Gray)

### Typography
- **Font Family**: Inter (Regular, Medium, SemiBold, Bold)
- **Sizes**: 12px-48px scale
- **Line Heights**: 120% (headings), 150% (body)

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/logout` - User logout

### Users & Discovery
- `GET /api/users/discovery` - Get potential matches
- `GET /api/users/:userId` - Get user profile

### Matching
- `POST /api/matches/interact` - Like/pass/superlike
- `GET /api/matches` - Get user's matches
- `GET /api/matches/likes` - Get received likes

### Messaging
- `GET /api/messages/conversations` - Get conversations
- `GET /api/messages/conversations/:id` - Get messages
- `PUT /api/messages/conversations/:id/read` - Mark as read

### Wallet
- `GET /api/wallet/balance` - Get balance
- `GET /api/wallet/transactions` - Get transaction history
- `POST /api/wallet/add-funds` - Add funds

### Gifts
- `GET /api/gifts/catalog` - Get gift catalog
- `POST /api/gifts/send` - Send gift
- `GET /api/gifts/received` - Get received gifts
- `PUT /api/gifts/:id/respond` - Accept/reject gift

## 💬 Real-time Features

### Socket.IO Events
- **Connection**: User authentication and online status
- **Join/Leave Conversation**: Room management
- **Send Message**: Real-time messaging
- **Mark Read**: Message read status
- **Typing Indicators**: Real-time typing status

## 🎁 Gift System

### Features
- **Gift Catalog**: Curated selection of gifts
- **Point-based Economy**: Digital wallet with points
- **Match Creation**: Gifts can create matches
- **Status Tracking**: Pending/accepted/rejected states
- **Transaction History**: Complete audit trail

## 📱 Mobile Features

### Platform Support
- **iOS**: Native iOS app via Expo
- **Android**: Native Android app via Expo
- **Web**: Progressive Web App (PWA)

### Native Features
- **Camera Integration**: Photo capture and upload
- **Location Services**: GPS-based discovery
- **Push Notifications**: Real-time alerts
- **Haptic Feedback**: Enhanced user experience

## 🚀 Deployment

### Backend Deployment
```bash
# Production build
cd backend
npm run build

# Deploy to your preferred platform
# - Heroku
# - Railway
# - DigitalOcean
# - AWS
```

### Frontend Deployment
```bash
# Web deployment
cd frontend
npm run build:web

# Mobile deployment
eas build --platform all
```

### Database Deployment
- **MongoDB Atlas**: Cloud-hosted MongoDB
- **MongoDB Local**: Self-hosted MongoDB
- **Backup Strategy**: Automated backups

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 🔍 Development Guidelines

### Code Standards
- **TypeScript** for all files
- **ESLint** for code linting
- **Prettier** for code formatting
- **Conventional Commits** for version control

### Git Workflow
1. Create feature branch
2. Make changes with tests
3. Submit pull request
4. Code review
5. Merge to main

## 📚 Key Dependencies

### Backend
- **Express.js**: Web framework
- **Mongoose**: MongoDB ODM
- **Socket.IO**: Real-time communication
- **JWT**: Authentication
- **bcryptjs**: Password hashing
- **Cloudinary**: Image uploads

### Frontend
- **React Native**: Mobile framework
- **Expo**: Development platform
- **Expo Router**: Navigation
- **Socket.IO Client**: Real-time features
- **Axios**: HTTP client
- **AsyncStorage**: Local storage

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Review the code examples

---

**Trish Dating App** - Find your perfect match with modern technology and beautiful design. 
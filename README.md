# ShopFlow™ Frontend

A modern React-based e-commerce platform with real-time chat functionality and AI shopping assistant.

## 🚀 Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd shopflow-platform/frontend

# Install dependencies
npm install

# Start development server
npm start

# Open browser to http://localhost:3000
```

## 📋 Prerequisites

- Node.js 16.0 or higher
- npm 7.0 or higher
- Modern web browser with WebSocket support

## 🛠️ Installation

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
Create a `.env` file in the frontend root:
```bash
REACT_APP_API_URL=http://localhost:8000
REACT_APP_SOCKET_URL=http://localhost:8000
REACT_APP_APP_NAME=ShopFlow
```

### 3. Development Server
```bash
npm start
```

## 📦 Dependencies

### Core Dependencies
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.8.0",
  "react-redux": "^8.0.5",
  "@reduxjs/toolkit": "^1.9.3",
  "socket.io-client": "^4.6.1",
  "react-timeago": "^7.2.0"
}
```

### Development Dependencies
```json
{
  "tailwindcss": "^3.2.7",
  "autoprefixer": "^10.4.14",
  "postcss": "^8.4.21",
  "@types/react": "^18.0.28",
  "eslint": "^8.36.0",
  "prettier": "^2.8.4"
}
```

## 🏗️ Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── Chat/            # Chat-related components
│   │   ├── ChatInterface.jsx
│   │   ├── ProductCard.jsx
│   │   ├── MessageBubble.jsx
│   │   └── TypingIndicator.jsx
│   ├── Auth/            # Authentication components
│   │   ├── SignIn.jsx
│   │   ├── SignUp.jsx
│   │   └── ProtectedRoute.jsx
│   └── Common/          # Shared components
│       ├── Header.jsx
│       ├── Sidebar.jsx
│       └── LoadingSpinner.jsx
├── redux/               # State management
│   ├── store.js         # Redux store configuration
│   ├── admin/           # Admin authentication slice
│   │   └── adminSlice.js
│   └── user/            # User state slice
│       └── userSlice.js
├── pages/               # Page components
│   ├── Home.jsx
│   ├── Chat.jsx
│   ├── SignIn.jsx
│   └── Dashboard.jsx
├── utils/               # Utility functions
│   ├── api.js           # API helper functions
│   ├── socket.js        # Socket connection utils
│   └── constants.js     # Application constants
├── assets/              # Static assets
│   ├── images/
│   └── icons/
├── styles/              # Global styles
│   ├── index.css
│   └── tailwind.css
├── App.jsx              # Main application component
└── index.js             # Application entry point
```

## 🎨 Styling Architecture

### Tailwind CSS Configuration
The project uses Tailwind CSS for styling with custom configurations:

```javascript
// tailwind.config.js
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: '#00A272',
        secondary: '#008F64',
        accent: '#00B87C'
      },
      animation: {
        'pulse': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce': 'bounce 1s infinite'
      }
    }
  }
}
```

### Custom CSS
- Gradient backgrounds for modern aesthetics
- Responsive breakpoints for mobile-first design
- Animation utilities for interactive elements
- Custom scrollbar styling

## 🔧 Component Documentation

### SignIn Component
**Purpose**: Handle user authentication with hospital/store credentials

**Features**:
- Form validation and error handling
- Redux state integration
- Loading states with animations
- Responsive design
- Modern gradient background

**Props**: None (uses Redux state)

**Usage**:
```jsx
import SignIn from './components/Auth/SignIn';

<Route path="/signin" element={<SignIn />} />
```

### ChatInterface Component
**Purpose**: Main chat interface with AI assistant integration

**Features**:
- Real-time messaging with Socket.io
- AI shopping assistant (Maya)
- Product catalog integration
- Conversation management
- Typing indicators and read receipts

**Key State**:
```javascript
const [conversations, setConversations] = useState([]);
const [messages, setMessages] = useState([]);
const [selectedConversation, setSelectedConversation] = useState(null);
const [onlineUsers, setOnlineUsers] = useState({});
```

### ProductCard Component
**Purpose**: Display product information in chat messages

**Features**:
- Product images and details
- Price comparison display
- Stock status indicators
- Add to cart functionality
- Rating and review display

## 🤖 AI Assistant (Maya)

### Capabilities
1. **Product Search**: Intelligent matching across product catalog
2. **Recommendations**: Personalized suggestions based on user behavior
3. **Price Assistance**: Deal finding and price comparisons
4. **Stock Information**: Real-time inventory updates
5. **Cart Management**: Shopping cart operations
6. **Customer Support**: Order tracking and troubleshooting

### Response Types
- `text`: Regular text responses
- `product_list`: Product catalog displays
- `product_detail`: Detailed product information
- `category_list`: Category browsing
- `cart_summary`: Shopping cart overview
- `product_comparison`: Side-by-side comparisons

### Context Management
```javascript
const [botContext, setBotContext] = useState({
  userName: '',
  conversationStage: 'greeting',
  lastQuery: '',
  cart: [],
  browsedProducts: [],
  preferences: {}
});
```

## 🌐 API Integration

### Authentication API
```javascript
// Sign in request
const response = await fetch('/admin/SignIn', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(formData),
  credentials: 'include'
});
```

### Chat API
```javascript
// Fetch conversations
const response = await fetch('/api/chat/conversations', {
  credentials: 'include'
});

// Send message
const response = await fetch('/api/chat/send', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(messageData),
  credentials: 'include'
});
```

## 🔌 Socket.io Integration

### Connection Setup
```javascript
const socket = useRef(null);

useEffect(() => {
  socket.current = io('http://localhost:8000', {
    withCredentials: true,
  });
  
  socket.current.on('connect', () => {
    // Register user for real-time updates
    socket.current.emit('register_user', {
      _id: currentUser._id,
      hospital_ID: currentUser.hospitalId
    });
  });
}, []);
```

### Event Handlers
- `receive_message`: Handle incoming messages
- `user_status_change`: Update online/offline status
- `user_typing`: Show typing indicators
- `messages_read`: Update read receipts

## 📱 Responsive Design

### Breakpoints
- **Mobile**: < 768px - Single column layout, simplified navigation
- **Tablet**: 768px - 1200px - Adapted chat interface
- **Desktop**: > 1200px - Full dual-pane interface with hero images

### Mobile Optimizations
- Touch-friendly interface elements
- Optimized image loading
- Simplified navigation patterns
- Gesture support for chat interactions

## 🧪 Testing

### Unit Tests
```bash
npm test
```

### Component Testing
```bash
npm run test:components
```

### E2E Testing
```bash
npm run test:e2e
```

## 🚀 Build and Deployment

### Development Build
```bash
npm run build:dev
```

### Production Build
```bash
npm run build
```

### Environment-Specific Builds
```bash
npm run build:staging
npm run build:production
```

## 🔧 Configuration

### Webpack Configuration
Custom webpack configuration for:
- Code splitting
- Bundle optimization
- Asset handling
- Development server setup

### ESLint Configuration
```javascript
// .eslintrc.js
module.exports = {
  extends: ['react-app', 'react-app/jest'],
  rules: {
    'no-unused-vars': 'warn',
    'no-console': 'warn'
  }
};
```

## 🐛 Debugging

### Development Tools
- React Developer Tools
- Redux DevTools Extension
- Socket.io Debug Mode
- Network tab for API monitoring

### Common Issues
1. **Socket Connection**: Check server availability and CORS settings
2. **State Updates**: Verify Redux actions and reducers
3. **Routing Issues**: Check React Router configuration
4. **Styling Problems**: Verify Tailwind class names and responsive utilities

## 📊 Performance Monitoring

### Key Metrics
- Page load times
- Chat message latency
- Socket connection stability
- Component render performance

### Optimization Strategies
- React.memo for expensive components
- useMemo and useCallback for computed values
- Lazy loading for non-critical components
- Image optimization and CDN usage

## 🔄 State Management

### Redux Store Structure
```javascript
{
  admin: {
    currentUser: null,
    loading: false,
    error: null
  },
  user: {
    profile: null,
    preferences: {},
    cart: []
  },
  chat: {
    conversations: [],
    activeChat: null,
    onlineUsers: {}
  }
}
```

## 🎯 Future Enhancements

- [ ] Voice message support
- [ ] Video calling integration
- [ ] Advanced AI features
- [ ] Multi-language support
- [ ] Dark mode theme
- [ ] Progressive Web App (PWA) features
- [ ] Offline message queuing
- [ ] Advanced search filters
- [ ] Product recommendation engine improvements

## 📞 Support

For development support:
- Check the troubleshooting section
- Review component documentation
- Contact the development team
- Create issues in the project repository

## 📝 Contributing

1. Follow the established code style
2. Write unit tests for new components
3. Update documentation for significant changes
4. Follow the Git workflow process
5. Test across multiple browsers and devices
const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
const { connectDB } = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

const allowedOrigins = [
  /^http:\/\/localhost:\d+$/,
  /^http:\/\/127\.0\.0\.1:\d+$/,
  /^https:\/\/.*\.lhr\.life$/,
  /^https:\/\/.*\.loca\.lt$/,
];

const corsOptions = {
  origin(origin, callback) {
    if (!origin) {
      return callback(null, true);
    }

    const isAllowed = allowedOrigins.some((pattern) => pattern.test(origin));
    return callback(null, isAllowed);
  },
  credentials: true,
  optionsSuccessStatus: 204,
};

// Middleware
app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
app.use(session({
  secret: 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, httpOnly: true, maxAge: 24 * 60 * 60 * 1000 }
}));

// Routes
const authRouter = require('./api/auth');
const visitorsRouter = require('./api/visitors');
const sessionRouter = require('./api/session');
app.use('/api/auth', authRouter);
app.use('/api/auth', sessionRouter);
app.use('/api/visitors', visitorsRouter);

// Protected route

// Session-based authentication removed
// All routes are now public or should use token-based auth

app.get('/api/dashboard', (req, res) => {
  res.json({ message: 'Welcome to the dashboard (no session)' });
});


app.post('/api/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      return res.status(500).json({ success: false, message: 'Logout failed.' });
    }
    res.clearCookie('connect.sid'); // Default session cookie name
    res.json({ success: true, message: 'Logged out' });
  });
});

app.get('/', (req, res) => {
  res.send('API Running');
});



const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Express server running on http://0.0.0.0:${PORT} (public: http://153.117.18.156:${PORT})`);
    });
  } catch (error) {
    console.error('Server startup aborted: database connection failed.');
    process.exit(1);
  }
};

startServer();
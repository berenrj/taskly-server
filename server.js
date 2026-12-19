import express from 'express';
import 'dotenv/config';

import userRouter from './routes/user.route.js';
import authRouter from './routes/auth.route.js';
import cldRouter from './routes/cloudinary.route.js';
import taskRouter from './routes/task.route.js';

import cookieParser from 'cookie-parser';
import cors from 'cors';
import fileUpload from 'express-fileupload';

import { errorHandler } from './libs/middleware.js';

const PORT = process.env.PORT || 3000;
const app = express();

// ----- PRE MIDDLEWARE -----
// To enable express to parse incoming JSON data and populate req.body obects with that data,
// we need to use the express.json() middleware
app.use(express.json());
// Use cookie parsing middleware
app.use(cookieParser());
// Use file upload middleware
app.use(fileUpload());
// Use CORS middleware
app.use(
    cors({
        origin: process.env.CLIENT_URL,
        credentials: true
    })
);

// ----- ROUTES -----
// Users route
app.use('/api/v1/users', userRouter);
// Authentication route
app.use('/api/v1/auth', authRouter);
// Image upload route
app.use('/api/v1/image', cldRouter);
// Tasks route
app.use('/api/v1/tasks', taskRouter);

// Home URL
app.get('/', (req, res) => {
    res.status(200).json({ message: 'Welcome to Taskly API' });
});

// No path argument so this catches every request if reached
app.use((req, res) => {
    res.status(404).json({ message: 'not found' });
});

// ----- ERROR HANDLING MIDDLEWARE -----
// Use our errorHandler middleware
app.use(errorHandler);

// ----- START SERVER -----
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on port ${PORT}`);
});
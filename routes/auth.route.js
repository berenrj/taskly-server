import express from 'express';
import { 
    signUp,
    signIn,
    signOut 
} from '../controllers/auth.controller.js';

const router = express.Router();

// Process POST requests for signing a user up
router.post('/signup', signUp);
// Process POST requests for signing a user in
router.post('/signin', signIn);
// Process GET requests for signing a user out
router.get('/signout', signOut);

export default router;
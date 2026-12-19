import express from 'express';
import {
    getUser,
    updateUser,
    deleteUser
} from '../controllers/user.controller.js';
// verifyToken protects the routes from requests that don't include the valid JWT
import { verifyToken } from '../libs/middleware.js';

const router = express.Router();

// Processes GET requests that have the id parameter using the getUser function
router.get('/:id', verifyToken, getUser);
// Handles PATCH requests for the given id parameter using updateUser
router.patch('/update/:id', verifyToken, updateUser);
// Handles DELETE requests for the given id parameter using deleteUser
router.delete('/delete/:id', verifyToken, deleteUser);

export default router;
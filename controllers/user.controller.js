import { db } from '../libs/dbConnect.js';
import { ObjectId } from 'mongodb';
import bcrypt from 'bcrypt';

const collection = db.collection('users');

export const getUser = async (req, res, next) => {
    try {
        // Authorisation check (ensures current valid user is not attempting to access other user)
        if (req.user.id !== req.params.id) {
            return next({ status: 403, message: 'You can only retrieve your own account.' });
        }

        // Takes the passed id in the request and uses the ObjectId to convert
        const query = { _id: new ObjectId(req.params.id) };
        // Method takes the converted id to find the user with this id in the db
        const user = await collection.findOne(query);

        if (!user) {
            return next({ status: 404, message: 'User not found.' });
        }

        return res.status(200).json(user);
    } catch (error) {
        next({ status: 500, error });
    }
}

export const updateUser = async (req, res, next) => {
    // Check that the request user id in the URL matches stored user id
    if (req.user.id !== req.params.id) {
        return next({ status: 401, message: 'You can only update your own account.' });
    }
    try {
        if (req.body.password) {
            // Installed bcrypt package so that we can hash if a password is given in the request body
            req.body.password = await bcrypt.hash(req.body.password, 10);
        }
        const query = { _id: new ObjectId(req.params.id) };
        const data = {
            // Instructs mongodb to update data and spread the req.body object inside it
            $set: {
                ...req.body,
                updatedAt: new Date().toISOString()
            }
        };
        const options = {
            returnDocument: 'after'
        };
        const updatedUser = await collection.findOneAndUpdate(query, data, options);
        // updatedUser is unpacked, to protect sensitive data from being returned,
        // ensures we can send only non-sensitive data back to React.
        const { password: pass, updatedAt, createdAt, ...rest } = updatedUser;
        return res.status(200).json(updatedUser);
    } catch (error) {
        next({ status: 500, error });
    }
}

export const deleteUser = async (req, res, next) => {
    // Check that the request user id in the URL matches stored user id
    if (req.user.id !== req.params.id) {
        return next({ status: 401, message: 'You can only delete your own account.' });
    } 
    try {
        const query = { _id: new ObjectId(req.params.id) };
        await collection.deleteOne(query);
        return res.status(200).json({ message: 'User has been deleted.' });
    } catch (error) {
        next({ status: 500, error });
    }
}

// export const test = async (req, res) => {
//     // The find method with an empty object finds all user data 
//     let results = await collection.find({}).toArray();
//     res.status(200).json(results);
// }
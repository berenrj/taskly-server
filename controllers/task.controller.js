import { db } from '../libs/dbConnect.js';
import { ObjectId } from 'mongodb';

const collection = db.collection('tasks');

export const getTasksByUser = async (req, res, next) => {
    try {
        // Authorisation check
        if (req.user.id !== req.params.id) {
            return next({ status: 403, message: 'Forbidden.' });
        }

        // Check MongoDB object id is valid
        if (!ObjectId.isValid(req.params.id)) {
            return next({ status: 400, message: 'Invalid User ID.' });
        }

        const query = { owner: new ObjectId(req.params.id) };
        const { status, orderBy } = req.query;
        const sort = orderBy ? { [orderBy]: 1 } : {};
        if (status) {
            query['status'] = status;
        }
        const page = parseInt(req.query.page) || 1;
        const pageSize = 10;
        const tasks = await collection
            .find(query)
            .sort(sort)
            .limit(pageSize)
            .skip((page - 1) * pageSize)
            .toArray();
        const taskCount = await collection.count(query);

        return res.status(200).json({ tasks, taskCount });
    } catch (error) {
        next({ status: 500, error });
    }
};

export const getTask = async (req, res, next) => {
    try {
        // Query includes authorisation check for matching owner
        const query = { 
            _id: new ObjectId(req.params.id), 
            owner: new ObjectId(req.user.id)
        };
        const task = await collection.findOne(query);

        if (!task) {
            return next({ status: 404, message: 'Task not found!' });
        }

        return res.status(200).json(task);
    } catch (error) {
        next({ status: 500, error });
    }
};

export const createTask = async (req, res, next) => {
    try {
        // const newTask = req.body;
        // Explicitly take task body properties to prevent unauthorised properties from being passed
        const newTask = {
            name: req.body.name,
            description: req.body.description,
            priority: req.body.priority,
            due: req.body.due,
            status: req.body.status,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            owner: new ObjectId(req.user.id)
        };

        const task = await collection.insertOne(newTask);
        return res.status(200).json(task);
    } catch (error) {
        next({ status: 500, error });
    }
};

export const updateTask = async (req, res, next) => {
    try {
        // Query includes owner for authorisation
        const query = { 
            _id: new ObjectId(req.params.id), 
            owner: new ObjectId(req.user.id)
        };
        const data = {
            $set: {
                ...req.body,
                name: req.body.name,
                description: req.body.description,
                priority: req.body.title,
                due: req.body.due,
                status: req.body.status,
                createdAt: req.body.createdAt,
                //owner: new ObjectId(req.body.owner),
                updatedAt: new Date().toISOString()
            }
        };
        const options = {
            returnDocument: 'after'
        };
        const updatedTask = await collection.findOneAndUpdate(query, data, options);

        if (!updatedTask) {
            return next({ status: 404, message: 'Task not found.' });
        }

        return res.status(200).json(updatedTask);
    } catch (error) {
        next({ status: 500, error });
    }
};

export const deleteTask = async (req, res, next) => {
    try {
        const query = { 
            _id: new ObjectId(req.params.id), 
            owner: new ObjectId(req.user.id)
        };

        const result = await collection.deleteOne(query);

        if (result.deletedCount === 0) {
            return next({ status: 404, message: 'Task not found.' });
        }

        return res.status(200).json('Task has been deleted!');
    } catch (error) {
        next({ status: 500, error });
    }
};
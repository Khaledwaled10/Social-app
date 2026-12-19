
import express from 'express';
import cookieParser from 'cookie-parser';
import { router } from './route';
import cors from 'cors';

export function createApp() {
    const app = express();

    app.use(express.json());
    app.use(cookieParser());

    app.use(cors({
        origin: 'http://localhost:5500',
        credentials: true
    }));

    app.use('/api', router);

    return app;
}


// 1 userId room

//2 friend

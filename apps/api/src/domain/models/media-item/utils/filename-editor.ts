import { Request } from 'express';

// TODO is this used anywhere?
export const FilenameEditor = (req: Request, file: { originalname: string }, callback) => {
    const newFilename = `${Date.now()}-${file.originalname}`;

    callback(null, newFilename);
};

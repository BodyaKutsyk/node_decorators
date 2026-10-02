export interface ErrorData {
 name: string;
 message: string
}

export class CustomError extends Error {
    name = 'Internal Server Error';
    statusCode: number = 500;
    data?: unknown
    constructor(readonly message: string = '') {
        super(message);
    }
}

export class ForbiddenError extends CustomError {
    name = 'Forbidden';
    statusCode = 403;
}

export class ValidationError extends CustomError {
    constructor({ data, message = 'Validation Error' }: { data?: ErrorData[], message?: string }) {
        super(message);
        this.data = data;
    }
    name = 'Bad Request';
    statusCode = 400;
}

export class NotFoundError extends CustomError {
    name = 'Not Found';
    statusCode = 404;
}

export class InternalError extends CustomError {
    name = 'Internal Server Error';
    statusCode = 500;
}
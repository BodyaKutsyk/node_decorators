export const TYPES = {
    userService: Symbol.for('userService'),
    database: Symbol.for('database')
}

export interface User {
    id: number
    name: string;
    email: string;
    age: number;
}


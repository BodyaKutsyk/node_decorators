import {CreatedDto} from "src/utils/create-dto";
import {IncomingMessage} from "node:http";

export const METHODS = {
    get: 'GET',
    post: 'POST'
} as const

export type Method = typeof METHODS[keyof typeof  METHODS]

export class Pipe {
    validate<T>(data: unknown, type: CreatedDto<T>): any {}
}

export class Guard {
    check(request: IncomingMessage): boolean {
        return false;
    };
}

export class Interceptor {
    async intercept(request: IncomingMessage, next: () => unknown): Promise<unknown> {
        return;
    }
}
import {Interceptor} from "src/types";

export class LoggingInterceptor extends Interceptor {
    constructor() {
        super();
    }
    async intercept(request: Request, next: () => unknown) {
        const start = new Date().getTime();
        await next();
        const end = new Date().getTime();
        const executionTime = end - start;
        console.log(`execution time: ${executionTime} ms, path: ${request.url}, method: ${request.method}`)
    }
}
import {Interceptor} from "src/types";
import {LifecycleTester} from "src/utils/lifecycle-tester";
import {asyncRequestStorage} from "src/utils/async-request-storage";
import {IncomingMessage} from "node:http";

export class LoggingInterceptor extends Interceptor {
    private readonly lifecycleTester = new LifecycleTester();
    constructor() {
        super();
    }
    async intercept(request: IncomingMessage, next: () => unknown) {
        const state = asyncRequestStorage.getStore();
        const start = new Date().getTime();
        if (state?.requestId) {
            console.log(`requestId: ${state.requestId}`)
        }
        this.lifecycleTester.addStep('[before] interceptor')

        try {
            return await next();
        } finally {
            const end = new Date().getTime();
            const executionTime = end - start;

            this.lifecycleTester.addStep('[after] interceptor')
            console.log(`execution time: ${executionTime} ms, path: ${request.url}, method: ${request.method}`)
        }
    }
}
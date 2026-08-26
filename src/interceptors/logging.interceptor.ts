import {Interceptor} from "src/types";
import {LifecycleTester} from "src/utils/lifecycle-tester";

export class LoggingInterceptor extends Interceptor {
    private readonly lifecycleTester = new LifecycleTester();
    constructor() {
        super();
    }
    async intercept(request: Request, next: () => unknown) {
        const start = new Date().getTime();
        this.lifecycleTester.addStep('[before] interceptor')

        try {
            await next();
        } catch (e) {
            throw e;
        } finally {
            const end = new Date().getTime();
            const executionTime = end - start;

            this.lifecycleTester.addStep('[after] interceptor')
            console.log(`execution time: ${executionTime} ms, path: ${request.url}, method: ${request.method}`)
        }
    }
}
import {CustomError} from "src/errors";
import {IncomingMessage, ServerResponse} from "node:http";
import {LifecycleTester} from "src/utils/lifecycle-tester";

export class ExceptionFilter {
    private readonly lifecycleTester = new LifecycleTester()
    constructor(private readonly req: IncomingMessage, private readonly res: ServerResponse) {}
    catch(e: CustomError) {
        let processedErrorMessage: { message?: string, data?: unknown } = {};

        if (e.message) {
            processedErrorMessage.message = e.message;
        }

        this.res.statusCode = e.statusCode;
        this.res.statusMessage = e.name;

        if (e.data) {
            processedErrorMessage.data = e.data;
        }

        this.lifecycleTester.addStep('filter')
        this.res.end(JSON.stringify(processedErrorMessage))
    }
}

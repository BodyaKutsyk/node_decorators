import {CustomError} from "src/errors";
import {ServerResponse} from "node:http";

export class ExceptionFilter {
    constructor(private readonly req: Request, private readonly res: ServerResponse) {}
    catch(e: CustomError) {
        let processedErrorMessage: { message: string, data?: unknown } = {
            message: e.message,
        };
        this.res.statusCode = e.statusCode;
        this.res.statusMessage = e.name;

        if (e.data) {
            processedErrorMessage.data = e.data;
        }

        this.res.end(JSON.stringify(processedErrorMessage))
    }
}

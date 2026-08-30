import 'reflect-metadata'
import {createServer, IncomingMessage} from 'node:http';
import {Router} from "src/router";
import {Method} from "src/types";
import {Executor, RequestContext} from "src/executor";
import {CustomError, InternalError, NotFoundError, ValidationError} from "src/errors";
import {ExceptionFilter} from "src/filters/exception.filter";
import {LifecycleTester} from "src/utils/lifecycle-tester";
import {asyncRequestStorage} from "src/utils/async-request-storage";
import {randomUUID} from "node:crypto";
import {checkBody} from "src/utils/check-body";
import {Middlewares} from "src/middlewares";

export interface CustomRequest extends IncomingMessage {
    jsonBody?: Record<string, unknown>;
}



const server= createServer((req: CustomRequest, res) => {
    const middlewares = new Middlewares();
    const lifecycleTester = new LifecycleTester();
    const path = new URL(req.url || '', `http://${req.headers.host}`);
    const router = new Router({ path: path.pathname, method: req.method as Method, queries: path.searchParams })
    let body: string = '';
    lifecycleTester.reset();

    middlewares.use((req, res, next) => {
        const contentType = req.headers['content-type'] || "";

        if (checkBody(contentType, body)) {
            req.jsonBody = JSON.parse(body);
        } else if (req.method === 'POST') {
            throw new ValidationError({ message: 'Unsupported content type' })
        }
        next()
    })

    req.on('data', (chunk) => {
        body += chunk;
    })

    req.on('end', async () => {
        middlewares.run(req, res);
        const route = router.findRoute();
        let requestId = req.headers['x-request-id'] as string;

        if (!requestId) {
            requestId = randomUUID();
        }

        await asyncRequestStorage.run({ requestId }, async () => {
            try {
                if (!route) {
                    throw new NotFoundError(`No matching route for path ${router.getPath()}`);
                }

                const { controller, params, queries, methodName, container  } = route;
                const instance = container.resolve(controller);
                const executor = new Executor({ instance, methodName });
                const requestContext: RequestContext = { param: params, query: queries, body: req.jsonBody, request: req };
                const response = await executor.execute(requestContext);

                if (response) {
                    res.setHeader('Content-Type', 'application/json');
                    res.setHeader('X-Request-Id', requestId);
                    res.end(JSON.stringify(response));
                } else {
                    res.statusCode = 204;
                    res.end();
                }
            } catch (e) {
                const isInternalError = e instanceof CustomError;

                if (isInternalError) {
                    console.log(e)
                }

                const error = isInternalError ? e : new InternalError();
                const exceptionFilter = new ExceptionFilter(req, res);

                exceptionFilter.catch(error);
            }
        })

        body = ''
    })
});

export default server;
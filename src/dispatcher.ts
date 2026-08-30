import 'reflect-metadata'
import {createServer} from 'node:http';
import {Router} from "src/router";
import {Method} from "src/types";
import {isJson} from "src/utils/is-json";
import {Executor, RequestContext} from "src/executor";
import {messageToRequest} from "src/utils/message-to-request";
import {CustomError, InternalError, NotFoundError, ValidationError} from "src/errors";
import {ExceptionFilter} from "src/filters/exception.filter";
import {LifecycleTester} from "src/utils/lifecycle-tester";
import {asyncRequestStorage} from "src/utils/async-request-storage";
import {randomUUID} from "node:crypto";

function checkBody(contentType: string = '', body?: string) {
    return contentType === 'application/json' && !!body?.trim() ? isJson(body) : false
}

const server= createServer((req, res) => {
    const path = new URL(req.url || '', `http://${req.headers.host}`);
    const router = new Router({ path: path.pathname, method: req.method as Method, queries: path.searchParams })
    const lifeCycleTester = new LifecycleTester();
    lifeCycleTester.reset();
    let body: string = '';


    req.on('data', (chunk) => {
        body += chunk;
    })

    req.on('end', async () => {

        const contentType = req.headers['content-type'];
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
                let processedBody: Record<string, unknown> = {};

                if (checkBody(contentType, body)) {
                    processedBody = JSON.parse(body);
                } else {
                    if (req.method === 'POST') {
                        throw new ValidationError({ message: 'Unsupported content type' })
                    }
                }

                const request = await messageToRequest(req, body);
                const requestContext: RequestContext = { param: params, query: queries, body: processedBody, request };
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
                const request = await messageToRequest(req, body);
                const exceptionFilter = new ExceptionFilter(request, res);

                exceptionFilter.catch(error);
            }
        })

        body = ''
    })
});

export default server;
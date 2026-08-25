import 'reflect-metadata'
import {createServer} from 'node:http';
import {Router} from "src/router";
import {Method} from "src/types";
import {isJSON} from "src/utils/isJSON";
import {Executor, RequestContext} from "src/executor";
import {messageToRequest} from "src/utils/messageToRequest";
import {CustomError, NotFoundError, ValidationError} from "src/errors";

function checkBody(contentType: string = '', body?: string) {
    return contentType === 'application/json' && !!body?.trim() ? isJSON(body) : false
}

const server= createServer((req, res) => {
    const path = new URL(req.url || '', `http://${req.headers.host}`);
    const router = new Router({ path: path.pathname, method: req.method as Method, queries: path.searchParams })
    let body: string = '';
    req.on('data', (chunk) => {
        body += chunk;
    })

    req.on('end', async () => {
        const contentType = req.headers['content-type'];
        const route = router.findRoute();

        try {
            if (!route) {
                throw new NotFoundError('No matching route');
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
                res.end(JSON.stringify(response));
            } else {
                res.statusCode = 204;
                res.end();
            }
        } catch (e) {
            console.log(e)
            if (e instanceof CustomError) {
                let processedErrorMessage: { message: string, data?: unknown } = {
                    message: e.message,
                };
                    res.statusCode = e.statusCode;
                    res.statusMessage = e.name;

                    if (e.data) {
                        processedErrorMessage.data = e.data instanceof Array ? e.data.map(err => ({
                            field: err.property,
                            errors: Object.values(err.constraints || {}),
                        })) : e.data;
                    }

                res.end(JSON.stringify(processedErrorMessage))
            } else {
                const error = new CustomError();
                res.statusCode = error.statusCode;
                res.statusMessage = error.message;
                res.end();
            }
        }

        body = ''
    })
});

export default server;
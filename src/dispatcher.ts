import 'reflect-metadata'
import { createServer } from 'node:http';
import { Router } from "src/router";
import { Method } from "src/types";
import { isJSON } from "src/utils/isJSON";
import {Executor, RequestContext} from "src/executor";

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

        if (route) {
            try {
                const { controller, params, queries, methodName, container  } = route;
                const instance = container.resolve(controller);
                const executor = new Executor({ instance, methodName });
                let processedBody: Record<string, unknown> = {};

                if (checkBody(contentType, body)) {
                    processedBody = JSON.parse(body);
                }

                const requestContext: RequestContext = { param: params, query: queries, body: processedBody };
                const response = await executor.execute(requestContext);


                if (response) {
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify(response));
                } else {
                    res.statusCode = 204;
                    res.end();
                }
            } catch (e) {
                if (e instanceof Error) {
                    if (e.message === 'Not found') {
                        res.statusCode = 404
                        res.statusMessage = 'Not Found';
                        res.end();
                    }
                }

                if (e instanceof Array) {
                    const formattedErrors = e.map(err => ({
                        field: err.property,
                        errors: Object.values(err.constraints || {}),
                    }));
                    res.statusCode = 400
                    res.statusMessage = 'Bad Request';
                    res.write(JSON.stringify(formattedErrors))
                }


                res.statusCode = 400
                res.statusMessage = 'Bad Request';
            }
            res.end()
        } else {
            res.statusCode = 404
            res.statusMessage = 'Not Found';
            res.end();
        }

        body = ''
    })
});

export default server;
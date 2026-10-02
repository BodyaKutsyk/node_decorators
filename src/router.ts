import {CONTROLLER_METADATA_KEY} from "src/decorators/controller";
import {METHOD_METADATA_KEY, METHOD_PATH_METADATA_KEY} from "src/decorators/methods";
import {Method, METHODS} from "src/types";
import {Container, Ctx} from "src/container";
import {createRouteRegexp} from "src/utils/create-route-regexp";
import {modules} from "src/modules";

interface RouterProps {
    path: string;
    method: Method;
    queries: URLSearchParams
}

interface Route {
    regexp: RegExp;
    paramNames: string[];
    handler: Function;
    controller: Ctx;
    container: Container;
}

export class Router {
    private readonly path: string;
    private readonly method: Method;
    private readonly queries: Record<string, unknown>;

    private routes: Record<Method, Route[]> = {
        [METHODS.get]: [],
        [METHODS.post]: [],
    }


    constructor({path, method, queries}: RouterProps) {
        this.method = method;
        this.path = path;
        this.queries = this.parseQueries(queries);
        this.initialize()
    }

    private initialize() {
        for (const [controller, container] of modules.entries()) {
            const prefix = Reflect.getOwnMetadata(CONTROLLER_METADATA_KEY, controller);
            const controllerMethods = Object.getOwnPropertyNames(controller.prototype).slice(1)
            controllerMethods.map(controllerMethod => {
                const handler = controller.prototype[controllerMethod];
                const method: Method = Reflect.getOwnMetadata(METHOD_METADATA_KEY, handler);
                const path = Reflect.getOwnMetadata(METHOD_PATH_METADATA_KEY, handler) || '';
                const pattern = `/${prefix}${path ? `/${path}` : ''}`;
                const { regexp, paramNames } = createRouteRegexp(pattern);
                const route: Route = {
                    handler,
                    regexp,
                    paramNames,
                    controller,
                    container
                }


                this.routes[method].push(route)
            })
        }
    }

    private parseQueries(queries: URLSearchParams) {
        const obj: Record<string, unknown> = {};
        queries.forEach((value, key) => {
            if (obj[key]) {
                obj[key] = Array.isArray(obj[key]) ? [...obj[key], value] : [obj[key], value];
            } else {
                obj[key] = value;
            }
        });

        return obj;
    }

    getPath() {
        return this.path;
    }

    findRoute() {
        const routes = this.routes[this.method] || [];
        for (const { regexp, controller, paramNames, handler, container } of routes) {
            const paramsMatch = regexp.exec(this.path);
            if (paramsMatch) {
                const params: Record<string, string> = {};

                if (!controller) {
                    throw new Error('No matching controller for this route');
                }

                paramNames.map((param, i) => {
                    params[param] = paramsMatch[i + 1]
                })

                return { params, queries: this.queries, controller, methodName: handler.name, container }
            }
        }
    }
}

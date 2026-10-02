import {
    PARAM_METADATA_KEY,
    PROPERTY_METADATA_TYPE,
    PropertyMetadataValue,
    PropertyMetadataValues
} from "src/decorators/params";
import {ValidationPipe} from "src/pipes/validation.pipe";
import {GUARDS_METADATA_TYPE} from "src/decorators/use-guards";
import {Guard, Interceptor} from "src/types";
import {Ctx} from "src/container";
import {ForbiddenError, ValidationError} from "src/errors";
import {INTERCEPTORS_METADATA_KEY} from "src/decorators/use-interceptors";
import {LifecycleTester} from "src/utils/lifecycle-tester";
import {IncomingMessage} from "node:http";

export interface RequestContext {
    body?: Record<string, unknown>;
    param?: Record<string, unknown>;
    query?: Record<string, unknown>;
    request: IncomingMessage;
}

interface ExecutionContext {
    instance: unknown;
    methodName: string
}

type Handler = (...args: unknown[]) => unknown;

export class Executor {
    private readonly args: unknown[] = [];
    private readonly lifecycleTester = new LifecycleTester();
    constructor(private readonly executionContext: ExecutionContext) {}

    private guard(request: IncomingMessage) {
        const guards: Ctx<Guard>[] = Reflect.getOwnMetadata(
            GUARDS_METADATA_TYPE, Object.getPrototypeOf(this.executionContext.instance), this.executionContext.methodName
        ) || [];
        let allPassed = true;

        for (const Guard of guards) {
            const guard = new Guard(request);

            if (!guard.check(request)) {
                allPassed = false;
            }
        }

        return allPassed;
    }

    private intercept(request: IncomingMessage, i = 0): (cb: () => unknown) => unknown {
        const interceptors: Interceptor[] = Reflect.getOwnMetadata(
            INTERCEPTORS_METADATA_KEY, Object.getPrototypeOf(this.executionContext.instance), this.executionContext.methodName
        ) || [];

        return (cb: () => unknown) => {
            if (!interceptors[i]) {
                return cb();
            }

            const next = () => this.intercept(request, i + 1)(cb)
            return interceptors[i].intercept(request, next);
        }
    }

    private getPropertyMetadataValues(): PropertyMetadataValues {
        return Reflect.getOwnMetadata(
            PARAM_METADATA_KEY, Object.getPrototypeOf(this.executionContext.instance), this.executionContext.methodName
        ) || new Map();
    }

    private prepareRequestContext(requestContext: RequestContext) {
        const propertyMetadataValues: Map<symbol, Record<string, unknown>> = new Map();

        for (const [key, value] of Object.entries(requestContext)) {
            propertyMetadataValues.set(PROPERTY_METADATA_TYPE[key as keyof typeof  PROPERTY_METADATA_TYPE], value);
        }

        return propertyMetadataValues;
    }

    private async processParams(requestContext: RequestContext) {
        const propertyMetadataValues = this.getPropertyMetadataValues();
        const processedRequestData = this.prepareRequestContext(requestContext);

        for (const [key, propertyMetadataValue] of propertyMetadataValues) {
            const { data, pipe, type } = propertyMetadataValue;
            let result: any = processedRequestData.get(type)  || {};

            if (pipe) {
                result = await this.validateParam(propertyMetadataValue, result) as Record<string, unknown>;
            }

            if (data) {
                if (!result[data]) {
                    throw new ValidationError({message: `No binding for the ${type.toString()}: ${data}`})
                }
            }

            this.args[key] = result;
        }
    }

    private async validateParam({ pipe, index }: PropertyMetadataValue, param: Record<string, unknown>) {
        const paramTypes = Reflect.getOwnMetadata('design:paramtypes', Object.getPrototypeOf(this.executionContext.instance), this.executionContext.methodName);
        const paramType = paramTypes[index];
        if (pipe instanceof ValidationPipe) {
            const { success, data, errors } = pipe.validate(param, paramType)

            if (success) {
                return data;
            }

            if (errors?.length) {
                throw new ValidationError({ data: errors });
            }
        }
    }

    async execute(requestContext: RequestContext) {
        if (!this.guard(requestContext.request)) {
            throw new ForbiddenError();
        }

        const handler = async () => {
            await this.processParams(requestContext);

            const instance = this.executionContext.instance as Record<string, Handler>;
            this.lifecycleTester.addStep('handler');
            return instance[this.executionContext.methodName](...this.args)
        }

        return await this.intercept(requestContext.request)(handler)
    }
}
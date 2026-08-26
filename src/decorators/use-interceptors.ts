import {Interceptor} from "src/types";

export const INTERCEPTORS_METADATA_KEY = Symbol.for('interceptors');

export function UseInterceptors(...interceptors: Interceptor[]) {
    return function (target: any, propertyName: string, _descriptor: PropertyDescriptor){
        Reflect.defineMetadata(INTERCEPTORS_METADATA_KEY, interceptors || [], target, propertyName)
    }
}
import {ZodType} from "zod";

export interface CreatedDto<T> {
    new (): T,
    schema: ZodType<T>
}

export function createDto<T>(schema: ZodType<T>): CreatedDto<T> {
    class Dto {
        static schema = schema
    }
    
    return Dto as CreatedDto<T>;
}
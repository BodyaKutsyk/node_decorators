import { Guard } from "src/types";

export const GUARDS_METADATA_TYPE = Symbol.for('guards');

type Guards = new (...args : any[]) => Guard;

// TODO: implement flexible @useGuards() for controller and global scopes
export function useGuards(...guards: Guards[]) {
    return function (target: any, methodName: string, _descriptor: PropertyDescriptor){
        Reflect.defineMetadata(GUARDS_METADATA_TYPE, guards, target, methodName);
    }
}
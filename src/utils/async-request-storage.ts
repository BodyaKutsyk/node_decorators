import {AsyncLocalStorage} from "node:async_hooks";

interface AsyncRequestStorageState {
    requestId?: string
}

export const asyncRequestStorage = new AsyncLocalStorage<AsyncRequestStorageState>();


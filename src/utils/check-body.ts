import {isJson} from "src/utils/is-json";

export function checkBody(contentType: string = '', body?: string) {
    return contentType === 'application/json' && !!body?.trim() ? isJson(body) : false
}

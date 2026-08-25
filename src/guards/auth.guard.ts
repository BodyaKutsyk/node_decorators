import {Guard} from "src/types";

export class AuthGuard implements Guard {
    check(request: Request) {
        const authHeader = request.headers.get('Authorization');
        return !!authHeader
    }
}
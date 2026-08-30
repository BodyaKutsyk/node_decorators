import {Guard} from "src/types";
import {LifecycleTester} from "src/utils/lifecycle-tester";
import {IncomingMessage} from "node:http";

export class AuthGuard implements Guard {
    private readonly lifecycleTester = new LifecycleTester()
    check(request: IncomingMessage) {
        this.lifecycleTester.addStep('guard');
        console.log(request.headers)
        const authHeader = request.headers['authorization'] || '';
        return !!authHeader
    }
}
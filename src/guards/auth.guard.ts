import {Guard} from "src/types";
import {LifecycleTester} from "src/utils/lifecycle-tester";

export class AuthGuard implements Guard {
    private readonly lifecycleTester = new LifecycleTester()
    check(request: Request) {
        this.lifecycleTester.addStep('guard');
        const authHeader = request.headers.get('Authorization');
        return !!authHeader
    }
}
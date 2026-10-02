import {ServerResponse} from "node:http";
import {CustomRequest} from "src/dispatcher";
import {LifecycleTester} from "src/utils/lifecycle-tester";

type Next = () => void;
type Middleware =  (req: CustomRequest, res: ServerResponse, next: Next) => unknown


export class Middlewares {
    private readonly stack: Middleware[] = [];
    private readonly lifecycleTester = new LifecycleTester();

    use(middleware: Middleware) {
        this.stack.push(middleware);
    }

    run(req: CustomRequest, res: ServerResponse) {
        this.lifecycleTester.addStep('middleware');
        let i = -1;

        const next = () => {
            i++;
            const fn = this.stack[i];
            if (fn) {
                fn(req, res, next);
            }
        }
        next()
    }
}

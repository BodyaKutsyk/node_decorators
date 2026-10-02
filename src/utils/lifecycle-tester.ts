import {Injectable} from "src/decorators/injectable";

@Injectable()
export class LifecycleTester {
    private steps: string[] = []
    // @ts-ignore
    private static instance: this;

    constructor() {
        if (!!LifecycleTester.instance) {
            return LifecycleTester.instance;
        }

        LifecycleTester.instance = this;

        return this;
    }

    addStep(step: string) {
        this.steps.push(step);
    }

    reset() {
        this.steps = [];
    }

    getAll() {
        return this.steps;
    }
}
import { Pipe } from "src/types";
import {CreatedDto} from "src/utils/create-dto";
import { ErrorData } from "src/errors"
import {LifecycleTester} from "src/utils/lifecycle-tester";

interface ValidateResponse<T> {
    data?: T
    errors?: ErrorData[];
    success: boolean;
}

export class ValidationPipe extends Pipe {
    private readonly lifecycleTester = new LifecycleTester()
    validate<T>(body: unknown, dto: CreatedDto<T>): ValidateResponse<T> {
        const { data, success, error } = dto.schema.safeParse(body);
        this.lifecycleTester.addStep('pipe');
        if (error) {
            const processedErrors = error.issues.map(({ path, message }) => ({
                name: path.join(' => '),
                message
            }))

            return {
                success,
                errors: processedErrors,
            }
        }

        return  { success, data }
    }
}
import {IsNumber, IsPositive} from "class-validator";
import {Type} from "class-transformer";

export class GetUserParamDto {
    @Type(() => Number)
    @IsNumber()
    @IsPositive()
    id!: number
}
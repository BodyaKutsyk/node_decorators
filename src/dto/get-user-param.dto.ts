import { z } from "zod";
import { createDto } from "src/utils/create-dto";

export const getUserParamScheme = z.object({
    id: z.coerce.number().positive()
})

export class GetUserParamDto extends createDto(getUserParamScheme) {}

import {z} from "zod";
import {createDto} from "src/utils/create-dto";


export const createUserSchema = z.object({
    email: z.email().meta({
        title: 'email'
    }),
    age: z.coerce.number().min(18).meta({
        title: 'age'
    }),
    name: z.string().min(2).meta({
        title: 'name'
    }),
})

export class CreateUserDto extends createDto(createUserSchema) {}


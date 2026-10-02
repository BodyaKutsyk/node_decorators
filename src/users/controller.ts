import { Controller } from "src/decorators/controller";
import {Get, Post} from "src/decorators/methods";
import { Inject } from "src/decorators/inject";
import { TYPES } from "src/users/types";
import {Injectable} from "src/decorators/injectable";
import {UsersService} from "src/users/service";
import {Body, Param} from "src/decorators/params";
import {ValidationPipe} from "src/pipes/validation.pipe";
import {useGuards} from "src/decorators/use-guards";
import {AuthGuard} from "src/guards/auth.guard";
import {NotFoundError} from "src/errors";
import {GetUserParamDto} from "src/dto/get-user-param.dto";
import { UseInterceptors } from "src/decorators/use-interceptors"
import {LoggingInterceptor} from "src/interceptors/logging.interceptor";
import {CreateUserDto} from "src/dto/create-user.dto";

@Injectable()
@Controller('users')
export class UsersController {
    constructor(@Inject(TYPES.userService) private readonly usersService: UsersService) {}
    @Get(":id")
    getUser(@Param("id", new ValidationPipe()) params: GetUserParamDto) {
        const user =  this.usersService.getUser(params.id);

        if (!user) {
            throw new NotFoundError(`User with id ${params.id} is not found`);
        }

        return user;
    }

    @useGuards(AuthGuard)
    @Get()
    getUsers() {
        return this.usersService.getUsers();
    }

    @UseInterceptors(new LoggingInterceptor())
    @useGuards(AuthGuard)
    @Post()
    createUser(@Body(new ValidationPipe()) body: CreateUserDto) {
        return this.usersService.createUser(body);
    }
}


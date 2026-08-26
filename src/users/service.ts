import {Injectable} from "src/decorators/injectable";
import {Inject} from "src/decorators/inject";
import {Database} from "src/db/db.service";
import {TYPES, User} from "src/users/types";
import {CreateUserDto} from "src/dto/create-user.dto";

const timeout =  (ms: number) => new Promise((res) => setTimeout(res, ms))

@Injectable()
export class UsersService {
    // TODO: replace this shame with direct class injection based on design:paramtype
    constructor(@Inject(TYPES.database) private readonly database: Database<User>) {
    }
    getUsers() {
        return this.database.getAll();
    }
    getUser(id: number) {
        return this.database.get(id);
    }
    async createUser(user: CreateUserDto) {
        await timeout(1000);
        this.database.add(user as unknown as User);
    }
}
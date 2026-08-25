import {Injectable} from "src/decorators/injectable";

@Injectable()
export class Database<T> {
    private records: Map<number, Partial<T>> = new Map();

    private createId() {
        return this.records.size + 1;
    }

    private check(id: number) {
        return this.records.has(id);
    }

    get(id: number) {
        if (this.check(id)) {
            return { id, ...this.records.get(id) };
        }
    }

    getAll() {
        return Array.from(this.records, ([id, value]) => ({
            id,
            ...value
        }));
    }

    add(data: Partial<T>) {
        this.records.set(this.createId(), data)
    }
}
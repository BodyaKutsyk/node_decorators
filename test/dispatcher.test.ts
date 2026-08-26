import request from "supertest";
import server from 'src/dispatcher'
import {describe, it} from "node:test";
import assert from "assert";

describe('POST /users', () => {
    const headers = {
        'Authorization': '1',
        'Content-Type': 'application/json'
    }
    it('should return 200 OK on valid payload', async () => {
        const payload = {
            name: "Bodya",
            email: "myemail@gmail.com",
            age: 21,
        }

        const response = await request(server).post('/users').set(headers).send(payload);
        assert.strictEqual(response.statusCode, 204);
    })
    it('should return 403 Forbidden without Authorization header', async () => {
        const payload = {
            name: "Bodya",
            email: "myemail@gmail.com",
            age: 21,
        }

        const response = await request(server).post('/users').set({ "content-type": headers['Content-Type']}).send(payload);
        assert.strictEqual(response.statusCode, 403);
    })
    it('should return 400 Bad Request on invalid payload', async () => {
        const payload = {
            name: "Bodya",
            age: 21,
        }
        const response = await request(server).post('/users').set(headers).send(payload);
        assert.strictEqual(response.statusCode, 400);
    })
})

describe("GET /users", () => {
    const headers = {
        'Authorization': '1',
    }
    it ('should return 200 OK and users', async () => {
        const response = await request(server).get('/users').set(headers);
        const expected = [{
                id: 1,
                email: "myemail@gmail.com",
                age: 21,
                name: "Bodya",
        }];
        assert.deepStrictEqual(response.body, expected);
    })
    it ('should return 200 OK and user', async () => {
        const response = await request(server).get('/users/1');
        const expected = {
            id: 1,
            email: "myemail@gmail.com",
            age: 21,
            name: "Bodya",
        };
        assert.deepStrictEqual(response.body, expected);
    })
    it ('should return 400 Bad Request', async () => {
        const response = await request(server).get('/users/-1');
        assert.strictEqual(response.statusCode, 400);
    })
    it ('should return 404 Not Found', async () => {
        const response = await request(server).get('/users/100000');
        assert.strictEqual(response.statusCode, 404);
    })
})
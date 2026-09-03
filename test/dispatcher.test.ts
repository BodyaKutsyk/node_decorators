import request from "supertest";
import server from 'src/dispatcher'
import {describe, it} from "node:test";
import assert from "assert";

describe('POST /users', () => {
    const headers = {
        'Authorization': '1',
        'Content-Type': 'application/json'
    }
    it('should return 204 Created on valid payload', async () => {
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
        'X-Request-Id': '717920'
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
    it('handles parallel requests', async () => {
        const payload = {
            name: "Bodya",
            email: "myemail@gmail.com",
            age: 21,
        }

        const request1 = request(server).get('/users/1');
        const request2 = request(server).get('/users').set(headers);
        const request3 = request(server).post('/users').set(headers).send(payload);
        const results = await Promise.all([request1, request2, request3]);

        results.forEach(result => {
            if (result.request.method === 'POST') {
                assert.equal(result.headers['x-request-id'], headers["X-Request-Id"])
            }
            assert.ok([204, 200].includes(result.statusCode))
        })
    })
    it('returns uniq request ids each time', async () => {
        const payload = {
            name: "Bodya",
            email: "myemail@gmail.com",
            age: 21,
        }

        const requests = Array.from({ length: 10 }, () =>
            request(server).post('/users').set('Authorization', headers.Authorization).send(payload)
        )
        const results = await Promise.all(requests);
        let prevReqId = ''

        results.forEach(result => {
            const requestId = result.get('x-request-id') ?? '';
            assert.notEqual(prevReqId, requestId)
            prevReqId = requestId;
        })
    })
})
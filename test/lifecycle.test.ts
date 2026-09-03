import request from "supertest";
import server from 'src/dispatcher'
import {describe, it} from "node:test";
import assert from "assert";
import {LifecycleTester} from "src/utils/lifecycle-tester";

describe('lifecycle', () => {
    const lifecycleTester = new LifecycleTester();
    const headers = {
        'Authorization': '1',
        'Content-Type': 'application/json'
    }
    it('[middleware, filter] on non-existing path', async () => {
        await request(server).get('/hello');
        assert.deepStrictEqual(lifecycleTester.getAll(), ['middleware', 'filter']);
    })
    it('[middleware, guard, filter] on request without Authorization header', async () => {
        const payload = {
            name: "Bodya",
            email: "myemail@gmail.com",
            age: 21,
        }

        await request(server).post('/users').send(payload);
        assert.deepStrictEqual(lifecycleTester.getAll(), ['middleware', 'guard', 'filter']);
    })
    it("[middleware, pipe, handler, filter] on non existing GET /user without guards and interceptors", async () => {
      await request(server).get('/users/10000');
      assert.deepStrictEqual(lifecycleTester.getAll(), ['middleware', 'pipe', 'handler', 'filter'])
    })
    it("[middleware, guard, handler] on GET /users with guard", async () => {
        await request(server).get('/users').set(headers);
        assert.deepStrictEqual(lifecycleTester.getAll(), ['middleware', 'guard', 'handler'])
    })
    it('[middleware, guard, [before] interceptor, pipe, handler, [after interceptor] on valid payload', async () => {
        const payload = {
            name: "Bodya",
            email: "valid@valid.com",
            age: 21,
        }

        await request(server).post('/users').set(headers).send(payload);
        assert.deepStrictEqual(lifecycleTester.getAll(), ['middleware', 'guard', '[before] interceptor', 'pipe', 'handler', '[after] interceptor']);
    })
    it('[middleware, guard, [before] interceptor, pipe, [after interceptor], filter] on invalid payload', async () => {
        const payload = {
            name: "Bodya",
            email: "blablabla",
            age: 21,
        }

        await request(server).post('/users').set(headers).send(payload);
        assert.deepStrictEqual(lifecycleTester.getAll(), ['middleware', 'guard', '[before] interceptor', 'pipe', '[after] interceptor', 'filter']);
    })
})
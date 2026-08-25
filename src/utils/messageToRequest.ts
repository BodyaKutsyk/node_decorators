import { IncomingMessage } from 'node:http';
import { TLSSocket } from 'node:tls';

export async function messageToRequest(req: IncomingMessage, rawBody: string): Promise<Request> {
    const host = req.headers.host || 'localhost';

    const isEncrypted = req.headers['x-forwarded-proto'] === 'https' || (req.socket as TLSSocket).encrypted;
    const protocol = isEncrypted ? 'https' : 'http';
    const url = `${protocol}://${host}${req.url || ''}`;

    const hasBody = req.method !== 'GET' && req.method !== 'HEAD' && rawBody.length > 0;

    return new Request(url, {
        method: req.method,
        headers: req.headers as HeadersInit,
        body: hasBody ? rawBody : null,
    });
}

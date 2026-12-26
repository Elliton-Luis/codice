import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const HOST = '127.0.0.1';
const DEFAULT_PORT = 3000;
const CONTENT_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
    '.webmanifest': 'application/manifest+json; charset=utf-8'
};

function reply(response, status, body, type = 'text/plain; charset=utf-8') {
    response.writeHead(status, { 'Content-Type': type });
    response.end(body);
}

async function serveFile(request, response) {
    let path;
    try {
        path = decodeURIComponent(new URL(request.url, `http://${HOST}`).pathname);
    } catch {
        reply(response, 400, 'Endereço inválido');
        return;
    }
    let file = join(ROOT, path);
    if (file !== ROOT && !file.startsWith(ROOT + sep)) {
        reply(response, 403, 'Acesso negado');
        return;
    }
    try {
        if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
        const type = CONTENT_TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream';
        reply(response, 200, await readFile(file), type);
    } catch {
        reply(response, 404, 'Não encontrado');
    }
}

export function startServer({ port }) {
    const server = createServer(serveFile);
    const close = () => new Promise(done => {
        server.close(() => done());
        server.closeAllConnections();
    });
    return new Promise((done, fail) => {
        server.once('error', fail);
        server.listen(port, HOST, () => done({ url: `http://${HOST}:${server.address().port}`, close }));
    });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const { url } = await startServer({ port: Number(process.env.PORT) || DEFAULT_PORT });
    console.log(`Códice em ${url}`);
}

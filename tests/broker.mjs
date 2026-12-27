// A small MQTT server for tests/relay.py. Run: node tests/broker.mjs <folder with node_modules/aedes and ws> <port>
import { createServer } from 'node:http'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const [, , dir, port] = process.argv, need = createRequire(dir + '/x.js'), get = async (n) => { try { return need(n); } catch (e) { return import(pathToFileURL(need.resolve(n)).href); } };
const A = await get('aedes'), { WebSocketServer, createWebSocketStream } = await get('ws'), broker = await (A.Aedes?.createBroker ? A.Aedes.createBroker() : new (A.Aedes || A.default)()), http = createServer();
new WebSocketServer({ server: http, handleProtocols: () => 'mqtt' }).on('connection', (w) => { const s = createWebSocketStream(w); s.on('error', () => {}); broker.handle(s); });
broker.on('publish', (p, c) => { if (c && !p.topic.startsWith('$')) { process.stdout.write(p.topic + ' ' + p.payload.toString('latin1').replace(/[^ -~]/g, '.') + '\n'); } });
http.listen(+port, '127.0.0.1');

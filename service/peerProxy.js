const { WebSocketServer, WebSocket } = require('ws');

function peerProxy(httpServer) {
    //put a WebSocket listener with the same server Express uses
    const socketServer = new WebSocketServer({ server: httpServer });

    socketServer.on('connection', (socket) => {
        socket.isAlive = true;

        //pass along each message
        socket.on('message', function message(data, isBinary) {
            socketServer.clients.forEach((client) => {
                if (client !== socket && client.readyState === WebSocket.OPEN) {
                    //keep text as text so the browser gets a string
                    client.send(data, { binary: isBinary });
                }
            });
        });

        //if theres a pong the browser is still there
        socket.on('pong', () => {
            socket.isAlive = true;
        });
    });

    //every 10 seconds drop connections that did not answer the last ping
    setInterval(() => {
        socketServer.clients.forEach(function each(client) {
            if (client.isAlive === false) return client.terminate();

            client.isAlive = false;
            client.ping();
        });
    }, 10000);
}

module.exports = { peerProxy };
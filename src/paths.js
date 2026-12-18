const path = require('path')

const SRV = path.join(process.cwd(), 'server');

module.exports = {
    SRV,
    JAR: path.join(SRV, 'server.jar'),
    EULA: path.join(SRV, 'eula.txt'),
    PID: path.join(SRV, 'spawn.pid'),
    LOG: path.join(SRV, 'console.log')
};
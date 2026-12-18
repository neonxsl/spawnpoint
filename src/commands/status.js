const log = require('../log');
const { running } = require('../process');

function status() {
    const pid = running();
    log.info(pid ? `Server si running (PID ${pid})` :  'Server not running')
}

module.exports = (program) => {
    program
        .command('status')
        .description('Shows whether the server is running (or not)')
        .action(status)
}
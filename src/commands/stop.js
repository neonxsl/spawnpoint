const fs = require('fs');
const paths = require('../paths');
const log = require('../log')
const { running, isRunning } = require('../process')

const sleep = (ms) => new Promise((r) => setTimeout(r,ms))

async function stop() {
    const pid = running();
    if (!pid) {
        log.info('Server is not running')
        return
    }

    log.info('Stopping the server (saving the world)...')
    process.kill(pid, 'SIGTERM')
}

module.exports = (program) => {
    program
        .command('stop')
        .description('Gracefully stop a server')
        .action(stop)
}
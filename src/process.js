const fs = require('fs');
const paths = require('./paths');

function readPid() {
    try {
        const n = parseInt(fs.readFileSync(paths.PID, 'utf8'), 10)
        return Number.isInteger(n) ? n : null
    } catch (e) {
        return null;
    }
}

function isRunning(pid) {
    try {
        process.kill(pid, 0)
        return true;
    } catch (e) {
        return e.code === 'EPERM';
    }
}

function running() {
    const pid = readPid();
    if (pid && isRunning(pid)) return pid
    if (pid) fs.rmSync(paths.PID, {force : true})
    return null
}

module.exports = { running, isRunning }
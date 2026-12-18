const fs = require('fs');
const paths = require('../paths');
const log = require('../log')

function tail(text, lines) {
    const all = text.split('\n');
    if (all.length && all[all.length - 1] === '') all.pop();
    if (lines <= 0 || all.length <= lines) return all.join('\n') + '\n'
    return all.slice(-lines).join('\n') + '\n'
}

function follow(file) {
    let size = fs.statSync(file).size;
    fs.watchFile(file, {interval: 200}, () => {
        const now = fs.statSync(file).size;
        if (now < size) size = 0
        if (now === size ) return;

        const buf = Buffer.alloc(now - size);
        const fd = fs.openSync (file, 'r')
        try {
            fs.readSync(fd, buf, 0, buf.length, size);
        } finally {
            fs.closeSync(fd);
        }
        size = now;
        process.stdout.write(buf)
    })
}

function logs(opts) {
    if (!fs.existsSync(paths.LOG)) {
        throw new Error('No console yet, start the server with: spawn start')
    }
    const lines = Number(opts.lines)
    if (!Number.isInteger(lines)) throw new Error('--lines must be a whole number');

    process.stdout.write(tail(fs.readFileSync(paths.LOG, 'utf8'), lines))
    if (opts.follow) follow(paths.LOG);
}

module.exports = (program) => {
    program
        .command('logs')
        .description("Show the server's console output")
        .option('-n, --lines <n>', 'how many lines to show (0 for all)', '50')
        .option('-f, --follow', 'keep printing new output as it arrives')
        .action(logs);
};
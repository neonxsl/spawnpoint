const fs = require('fs');
const { spawn } = require('child_process');
const paths = require('../paths');
const { running, isRunning } = require('../process')
const log = require('../log');

function start(opts) {
    if (!fs.existsSync(paths.JAR)) {
        throw new Error('No server found. Run: spawn create to download the JAR');
    }

    const accepted = fs.existsSync(paths.EULA) && /eula=true/.test(fs.readFileSync(paths.EULA, 'utf8'));
    if (!accepted) {
        throw new Error('EULA is not accepted. Set to true in eula.txt')
    }

    const ram = opts.ram;
    if (!/^\d+$/.test(ram)) throw new Error('--ram must be a whole number of GB, e.g. --ram 4');

    const existing = running()
    if (existing) throw new Error('Server is already running. Use: spawn stop')

    const detach = Boolean(opts.detach);
    log.info(detach ? `Starting server in the background with ${ram}GB of RAM...` : `Starting server with ${ram}GB of RAM. Press Ctrl+C or type "stop" to quit`);

    const out = fs.openSync(paths.LOG, 'a');
    const child = spawn('java', [`-Xms${ram}G`, `-Xmx${ram}G`, '-jar', 'server.jar', 'nogui'], {
        cwd: paths.SRV,
        stdio: detach ? ['ignore', out, out] : ['inherit', 'pipe', 'pipe'],
        detached: detach,
    });

    fs.closeSync(out);

    if(!detach) {
        const sink = fs.createWriteStream(paths.LOG, { flags: 'a'});
        child.stdout.on('data', (chunk) => {
            process.stdout.write(chunk);
            sink.write(chunk);
        })
        child.stderr.on('data', (chunk) => {
            process.stderr.write(chunk);
            sink.write(chunk);
        })
        child.on('exit', () => sink.end());
    }
    
    child.once('error', (e) => {
        log.error(e.code === 'ENOENT' ? 'Java not found. Install Java 21 and try again.' : e.message);
        process.exitCode = 1;
    });

    child.once('spawn', () => {
        fs.writeFileSync(paths.PID, String(child.pid));
        if (!detach) return;

        child.unref(); 
        log.info(`Server started (PID ${child.pid}). Check it with: spawn status`);

        setTimeout(() => {
            if (!isRunning(child.pid)) {
                log.error('The server exited right away. Check server/logs/latest.log');
                process.exitCode = 1;
            }
        }, 2000);
    });

    child.on('exit', (code) => {
        fs.rmSync(paths.PID, { force: true });
        if (!detach) process.exitCode = code == null ? 0 : code;
    });
}

module.exports = (program) => {
    program 
        .command('start')
        .description('Start the server in this terminal')
        .option('--ram <gb>', 'memory in GB', '2')
        .option('-d, --detach', 'run in the background')
        .action(start);
}
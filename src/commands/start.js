const fs = require('fs');
const { spawn } = require('child_process');
const paths = require('../paths');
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

    log.info(`Starting server with ${ram}GB of RAM. Press Ctrl+C or type "stop" to quit`);

    const child = spawn('java', [`-Xms${ram}G`, `-Xmx${ram}G`, '-jar', 'server.jar', 'nogui'], {
        cwd: paths.SRV,
        stdio: 'inherit',
    });
    
    child.on('error', (e) => {
        log.error(e.code === 'ENOENT' ? 'Java not found. Install atleast Java 21 and try again.' : e.message);
    })

    child.on('exit', (code) => {
        process.exitCode = code == null ? 0 : code;
    })
}

module.exports = (program) => {
    program 
        .command('start')
        .description('Start the server in this terminal')
        .option('--ram <gb>', 'memory in GB', '2')
        .action(start);
}
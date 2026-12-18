const { Command } = require('commander');
const log = require('./log');
const { version } = require('../package.json');

function buildProgram() {
    const program = new Command();

    program
        .name('spawn')
        .description('nodejs cli for managing minecraft servers')
        .version(version)
        .showHelpAfterError();

    require('./commands/create')(program);
    require('./commands/start')(program);
    require('./commands/status')(program);
    require('./commands/logs')(program);
    require('./commands/stop')(program);

    return program;

}

async function run(argv) {
    const program = buildProgram();

    if (argv.length <= 2) return program.outputHelp();

    try {
        await program.parseAsync(argv);
    } catch (e) {
        log.error(e.message);
        process.exitCode = 1;
    }
}

module.exports = { run };
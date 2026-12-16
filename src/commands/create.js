const fs = require('fs');
const paths = require('../paths')
const log = require('../log');
const providers = require('../providers');
const { description } = require('../providers/fabric');

async function create() {
    const { select, confirm} = await import('@inquirer/prompts'); 

    if (fs.existsSync(paths.JAR)) {
        const ok = await confirm({message: 'A server already exists within ./server. Replace its jar?', default: false });
        if (!ok) return;
    }

    const key = await select({
        message: 'Which server software?',
        choices: Object.entries(providers).map(([value, p]) => ({
            name: p.label,
            value,
        description: p.description        }))
    
    })
    const provider = providers[key]

    log.info('Fetching versions...');
    const versions = await provider.versions();
    if (!versions.length) throw new Error(`My code (or the server) aint workin.. for ${provider.label}`);

    const version = await select({
        message: 'Which Minecraft version?',
        choices: versions.slice(0,20).map((v) => ({ name: v, value: v})),
        pageSize: 10,
    }
    )

    const eula = await confirm({
        message: 'Do you accept the Minecraft EULA?',
        default: false,
    });

    log.info(`Downloading ${provider.label} ${version}...`);
    const { url } = await provider.download(version);
    const res = await fetch (url);
    if (!res.ok) throw new Error(`Download failed! ${res.status}`)

    fs.mkdirSync(paths.SRV, { recursive: true });
    fs.writeFileSync(paths.JAR, Buffer.from(await res.arrayBuffer()));
    if (eula) fs.writeFileSync(paths.EULA, 'eula=true\n');

    log.info(`Done! ${provider.label} ${version} is now in ./server :D`);
}

module.exports = (program) => {
    program
    .command('create')
    .description('Creates a new server! (pick softwatre and version asw')
    .action(create)
}
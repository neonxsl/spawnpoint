const { getJSON } = require('../http');

const BASE = 'https://meta.fabricmc.net/v2/versions';

module.exports = {
    label: 'Fabric',
    description: 'For mods',

    async versions () {
        const games = await getJSON(`${BASE}/game`);
        return games.filter((g) => g.stable).map((g) => g.version);
    },

    async download(version) {
        const loaders = await getJSON(`${BASE}/loader`);
        const installers = await getJSON(`${BASE}/installer`);
        const loader = loaders.find((l) => l.stable);
        const installer = installers.find((i) => i.stable);
        if (!loader || !installer) throw new Error('Could not find a Fabric loader.');
        return {
            url: `${BASE}/loader/${encodeURIComponent(version)}/${loader.version}/${installer.version}/server/jar`,
        };
    },
}
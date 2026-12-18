const { getJSON } = require('../http')

const BASE = "https://fill.papermc.io/v3/projects/paper"

const parts = (v) => v.split('.').map(Number);
const newestFirst = (a, b) => {
    const [x, y] = [parts(a), parts(b)];
    for (let i = 0; i < 3; i++) {
        if ((x[i] || 0) !== (y[i] || 0)) return (y[i] || 0) - (x[i] || 0) // lil bit for claude was used here
    }
    return 0;
}

 module.exports = {
    label: 'Paper',
    description: 'For plugins',

    async versions() {
        const project = await getJSON(BASE);
        const v = project.versions || []
        const all = Array.isArray(v) ? v : Object.values(v).flat();
        return all.filter((x) => /^\d+\.\d+(\.\d+)?$/.test(x)).sort(newestFirst);
    },

    async download(version) {
        const build = await getJSON(`${BASE}/versions/${encodeURIComponent(version)}/builds/latest`);
        const file = build.downloads && build.downloads['server:default'];
        if (!file || !file.url) throw new Error(`No paper builds found for that version`);
        return { url: file.url }
    }
 };
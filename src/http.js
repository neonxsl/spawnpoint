const fs = require('fs');
const https = require('https');
const { pipeline } = require('stream/promises');

async function getJSON(url) {
    const res = await fetch(url, { headers: { 'User-Agent': 'spawnpoint'}}); // blocking requests with no user agent :sob:
    if (!res.ok) throw new Error(`Request failed (HTTP ${res.status}: ${url})`);
    return res.json();
}

function download(url, dest) {
    return new Promise((resolve, reject) => {
        const req = https.get(url, { headers: { 'User-Agent': 'spawnpoint' } }, (res) => {
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                res.resume();
                resolve(download(new URL(res.headers.location, url).href, dest));
                return;
            }
            if (res.statusCode !== 200) {
                res.resume();
                reject(new Error(`Download failed (HTTP ${res.statusCode}: ${url})`));
                return;
            }

            const total = Number(res.headers['content-length']) || 0;
            let got = 0;
            let last = 0;
            res.on('data', (chunk) => {
                got += chunk.length;
                const now = Date.now();
                if (total && now - last >= 500) {
                    last = now;
                    process.stdout.write(`\r${(got / 1048576).toFixed(1)} / ${(total / 1048576).toFixed(1)} MB`);
                }
            });
            res.on('end', () => { if (total) process.stdout.write('\n'); });

            pipeline(res, fs.createWriteStream(dest)).then(() => resolve(), reject);
        });

        req.setTimeout(30000, () => req.destroy(new Error(`Download stalled: ${url}`)));
        req.on('error', reject);
    });
}

module.exports = { getJSON, download };

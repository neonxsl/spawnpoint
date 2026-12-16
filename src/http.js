async function getJSON(url) {
    const res = await fetch(url, { headers: { 'User-Agent': 'spawnpoint'}}); // blocking requests with no user agent :sob:
    if (!res.ok) throw new Error(`Request failed (HTTP ${res.status}: ${url}`);
    return res.json();
}

module.exports = { getJSON }
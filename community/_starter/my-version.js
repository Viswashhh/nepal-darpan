/* Start here. This example keeps only the lakes and hides the names, so it is only water and light.
   Ideas: only your district · monsoon all year · Tihar every night · Nepal in 1950 · a version for children */

const KEEP = ['rara', 'phoksundo', 'tilicho', 'gosaikunda', 'gokyo', 'phewa', 'ghodaghodi'];
for (const id in PL) if (!KEEP.includes(id)) delete PL[id];
for (const id in CT) delete CT[id]; // the cities join the list later, so remove them here too

document.getElementById('t').style.display = 'none';

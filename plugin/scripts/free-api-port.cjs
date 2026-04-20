/**
 * Stops whatever is listening on the API port so `npm run dev` can start fresh.
 * Fixes stale API on 3001 (wrong situatie-count, broken quiz proxy).
 */
const killPort = require("kill-port");

const port = Number(process.env.PORT || 3001);

killPort(port)
  .then(() => {
    console.log(`[predev] Poort ${port} vrijgegeven (oude proces gestopt).`);
  })
  .catch(() => {
    /* geen listener op deze poort — ok */
  });

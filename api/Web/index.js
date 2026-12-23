const fs = require('fs');
const path = require('path');

// GET /api/web : affiche la page (chemin différent dans Docker et en local)
module.exports = async function (context) {
  const page = ['../frontend/index.html', '../../frontend/index.html']
    .map(p => path.join(__dirname, p))
    .find(p => fs.existsSync(p));
  context.res = {
    status: page ? 200 : 404,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
    body: page ? fs.readFileSync(page, 'utf8') : 'Page introuvable'
  };
};

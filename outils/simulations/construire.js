// Construit les simulations préparées : node outils/simulations/construire.js
// Chaque source <id>.html est précédée du kit commun et placée dans le champ « html » de simulations/<id>.json.
// Les autres champs (titre, colonnes, question...) viennent du JSON existant, ou de <id>.meta.json pour une nouvelle expérience.
const fs = require('fs'), path = require('path');
const ici = __dirname, racine = path.join(ici, '..', '..');
// Le moteur des légendes (legendes.js, à la racine) est partagé avec la page
const kit = '<script>\n' + fs.readFileSync(path.join(racine, 'legendes.js'), 'utf8') + '</script>\n' + fs.readFileSync(path.join(ici, 'kit.html'), 'utf8');
const seule = process.argv[2];
for (const fichier of fs.readdirSync(ici).filter(f => f.endsWith('.html') && f !== 'kit.html')) {
  const id = fichier.slice(0, -5);
  if (seule && seule !== id) continue;
  const cible = path.join(racine, 'simulations', id + '.json');
  const metaFichier = path.join(ici, id + '.meta.json');
  const def = JSON.parse(fs.readFileSync(fs.existsSync(metaFichier) ? metaFichier : cible, 'utf8'));
  def.html = kit + fs.readFileSync(path.join(ici, fichier), 'utf8');
  // Une erreur de syntaxe ferait échouer la simulation : on refuse de l'écrire
  def.html.split('<script>').slice(1).forEach(s => { try { new Function(s.split('</script>')[0]); } catch (e) { throw new Error(id + ' : ' + e.message); } });
  fs.writeFileSync(cible, JSON.stringify(def, null, 1) + '\n');
  console.log(id + ' : ' + def.html.length + ' caractères');
}

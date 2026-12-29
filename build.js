// Packs the files of src/ into one page, start.html, so the phone always has the whole app or none of it.
// Only this exact code may run on the page: its fingerprints are in the Content-Security-Policy.
// Run after every change: node build.js   (and raise the number in sw.js)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
function build(dir, edit) {
  const get = f => fs.readFileSync(path.join(dir, 'src', f), 'utf8').replace(/\r\n/g, '\n');
  const print = text => "'sha256-" + crypto.createHash('sha256').update(text).digest('base64') + "'";
  const css = '\n' + get('app.css');
  let js = '\n' + ['rules.js', 'icons.js', 'main.js'].map(get).join('\n'), page = get('page.html');
  if (edit) ({ js, page } = edit({ js, page })); // for tests, which use a pretend sheet
  if (/<\/(script|style)/i.test(js + css)) throw Error('This would end the script too early');
  return page.replace('CSS-PRINT', () => print(css)).replace('JS-PRINT', () => print(js)).replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
}
if (require.main === module) fs.writeFileSync(path.join(__dirname, 'start.html'), build(__dirname));
else module.exports = build;

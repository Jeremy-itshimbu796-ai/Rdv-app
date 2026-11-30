// Les feuilles de style sont importées pour leurs effets de bord uniquement (import "./x.css").
// Si un jour des CSS Modules sont utilisés, leurs classes sont typées ainsi :
declare module "*.module.css" {
  const classes: Readonly<Record<string, string>>;
  export default classes;
}

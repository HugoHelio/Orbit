// Une mémoire à part : le plateau garde sa partie dans le navigateur, sous les mêmes noms pour tous les scénarios.
// On préfixe ces noms, pour qu'une partie de Média local n'efface jamais une partie de Studio. À charger en premier.
(function () {
  const P = Storage.prototype, { getItem, setItem, removeItem } = P, nom = (k) => "media-local." + k;
  P.getItem = function (k) { return getItem.call(this, nom(k)); };
  P.setItem = function (k, v) { return setItem.call(this, nom(k), v); };
  P.removeItem = function (k) { return removeItem.call(this, nom(k)); };
})();

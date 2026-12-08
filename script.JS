// Codes météo
const METEO = {
  0: ["soleil", "☀️", "Ciel dégagé"],
  1: ["soleil", "🌤️", "Plutôt dégagé"],
  2: ["nuages", "⛅", "Partiellement nuageux"],
  3: ["nuages", "☁️", "Couvert"],
  45: ["brouillard", "🌫️", "Brouillard"],
  48: ["brouillard", "🌫️", "Brouillard"],
  51: ["pluie", "🌦️", "Bruine"],
  53: ["pluie", "🌦️", "Bruine"],
  55: ["pluie", "🌦️", "Bruine"],
  61: ["pluie", "🌧️", "Pluie faible"],
  63: ["pluie", "🌧️", "Pluie"],
  65: ["pluie", "🌧️", "Forte pluie"],
  71: ["neige", "🌨️", "Neige faible"],
  73: ["neige", "🌨️", "Neige"],
  75: ["neige", "❄️", "Forte neige"],
  80: ["pluie", "🌦️", "Averses"],
  81: ["pluie", "🌧️", "Averses"],
  82: ["pluie", "🌧️", "Averses violentes"],
  95: ["orage", "⛈️", "Orage"],
  96: ["orage", "⛈️", "Orage"],
  99: ["orage", "⛈️", "Orage"],
};

// Thèmes disponibles
const THEMES = [
  "soleil",
  "nuit",
  "nuages",
  "pluie",
  "orage",
  "neige",
  "brouillard",
];

// Villes sauvegardées
let villes = [];
try {
  villes = JSON.parse(localStorage.getItem("villes") || "[]");
  if (!Array.isArray(villes)) villes = [];
} catch (erreur) {
  villes = [];
}

// Variables globales
let courante = 0,
  donnees = null,
  fahrenheit = false,
  air = null,
  derniereMaj = "";

// Sélection HTML
function $(id) {
  return document.getElementById(id);
}

// Identifiants requis
const IDS_NECESSAIRES = [
  "airBarre",
  "airSous",
  "airValeur",
  "alerte",
  "boussole",
  "btnAjouter",
  "btnPosition",
  "btnUnite",
  "champ",
  "coucher",
  "desc",
  "graphique",
  "horaires",
  "humBarre",
  "humSous",
  "humValeur",
  "icone",
  "jauge",
  "jours",
  "lever",
  "maj",
  "message",
  "minmax",
  "nom",
  "particules",
  "pluieSous",
  "pluieValeur",
  "pressionSous",
  "roseeSous",
  "roseeValeur",
  "temp",
  "uvCurseur",
  "uvSous",
  "uvValeur",
  "ventSous",
  "villes",
  "visiSous",
  "visiValeur",
];

// Vérification HTML
const manquants = IDS_NECESSAIRES.filter((id) => !$(id));
if (manquants.length) {
  const bandeau = document.createElement("div");
  bandeau.style.cssText =
    "background:red;color:white;padding:12px;font:16px Arial;position:relative;z-index:99";
  bandeau.textContent =
    "Erreur dans index.html : id manquant ou mal écrit -> " +
    manquants.join(", ");
  document.body.prepend(bandeau);
}

// Récupération thème
function getTheme(code) {
  return METEO[code]?.[0] || "nuages";
}

// Récupération icône
function getIcone(code) {
  return METEO[code]?.[1] || "☁️";
}

// Description météo
function getTexte(code) {
  return METEO[code]?.[2] || "Variable";
}

// Conversion température
function temperature(celsius) {
  return Math.round(fahrenheit ? (celsius * 9) / 5 + 32 : celsius) + "°";
}

// Format décimal
function virgule(nombre, decimales) {
  return Number(nombre).toFixed(decimales).replace(".", ",");
}

// Sauvegarde villes
function sauvegarder() {
  try {
    localStorage.setItem("villes", JSON.stringify(villes));
  } catch (erreur) {
    console.error(erreur);
  }
}

// Affichage météo
function afficherMeteo() {
  if (!donnees || !villes[courante]) return;
  const actuel = donnees.current,
    jours = donnees.daily,
    code = actuel.weather_code;
  let theme = getTheme(code),
    icone = getIcone(code);
  if (actuel.is_day == 0) {
    if (theme == "soleil" || theme == "nuages") theme = "nuit";
    if (icone == "☀️") icone = "🌙";
  }
  $("nom").textContent = villes[courante].nom;
  $("icone").textContent = icone;
  $("temp").textContent = temperature(actuel.temperature_2m);
  $("desc").textContent = getTexte(code);
  $("minmax").textContent =
    "Max. " +
    temperature(jours.temperature_2m_max[0]) +
    " / Min. " +
    temperature(jours.temperature_2m_min[0]) +
    " · Ressenti " +
    temperature(actuel.apparent_temperature);
  $("lever").textContent = jours.sunrise[0].slice(11, 16);
  $("coucher").textContent = jours.sunset[0].slice(11, 16);
  $("maj").textContent =
    "🕒 Heure locale " +
    actuel.time.slice(11, 16) +
    " · mis à jour à " +
    derniereMaj;
  tuileUV(actuel);
  tuileHumidite(actuel);
  tuileVent(actuel);
  tuileRosee(actuel);
  tuilePression(actuel);
  tuileVisibilite(actuel);
  tuilePluie(jours);
  tuileAir();
  afficherAlerte();
  afficherHoraires();
  dessinerGraphique();
  afficherJours();
  changerFond(theme);
}

// Indice UV
function tuileUV(actuel) {
  const uv = Math.round(actuel.uv_index);
  let niveau;
  if (uv < 3) niveau = "Faible";
  else if (uv < 6) niveau = "Modéré";
  else if (uv < 8) niveau = "Élevé";
  else if (uv < 11) niveau = "Très élevé";
  else niveau = "Extrême";
  $("uvSous").textContent = niveau + " en ce moment";
  $("uvValeur").textContent = niveau;
  $("uvCurseur").textContent = uv;
  let position = (uv / 11) * 100;
  if (position < 6) position = 6;
  if (position > 94) position = 94;
  $("uvCurseur").style.left = position + "%";
}

// Taux humidité
function tuileHumidite(actuel) {
  const humidite = actuel.relative_humidity_2m;
  let texte;
  if (humidite < 30) texte = "Air sec";
  else if (humidite < 60) texte = "Confortable";
  else if (humidite < 80) texte = "Air humide";
  else texte = "Très humide";
  $("humSous").textContent = texte;
  $("humValeur").textContent = humidite + " %";
  $("humBarre").style.width = humidite + "%";
}

// Vitesse vent
function tuileVent(actuel) {
  const vitesse = Math.round(actuel.wind_speed_10m);
  let texte;
  if (vitesse < 6) texte = "Air calme";
  else if (vitesse < 20) texte = "Il y a une légère brise";
  else if (vitesse < 40) texte = "Vent modéré";
  else texte = "Vent fort";
  $("ventSous").textContent = texte;
  dessinerBoussole(actuel.wind_direction_10m, vitesse);
}

// Point rosée
function tuileRosee(actuel) {
  const rosee = actuel.dew_point_2m;
  let texte;
  if (rosee < 10) texte = "Air sec";
  else if (rosee < 16) texte = "Confortable";
  else if (rosee < 20) texte = "Humidité perceptible";
  else texte = "Lourd et étouffant";
  $("roseeSous").textContent = texte;
  $("roseeValeur").textContent = temperature(rosee);
}

// Pression atmosphérique
function tuilePression(actuel) {
  const pressions = donnees.hourly.pressure_msl;
  const maintenant = donnees.hourly.time.indexOf(
    actuel.time.slice(0, 13) + ":00"
  );
  let texte = "Actuellement stable";
  if (maintenant >= 3) {
    const difference = pressions[maintenant] - pressions[maintenant - 3];
    if (difference > 0.5) texte = "Actuellement en hausse";
    if (difference < -0.5) texte = "Actuellement en baisse";
  }
  $("pressionSous").textContent = texte;
  dessinerJauge(actuel.pressure_msl);
}

// Visibilité météo
function tuileVisibilite(actuel) {
  const km = actuel.visibility / 1000;
  let texte;
  if (km < 1) texte = "Très faible";
  else if (km < 4) texte = "Faible";
  else if (km < 10) texte = "Moyenne";
  else texte = "Bonne en ce moment";
  $("visiSous").textContent = texte;
  $("visiValeur").textContent = virgule(km, 2) + " km";
}

// Précipitations
function tuilePluie(jours) {
  $("pluieSous").textContent =
    "Risque de pluie : " + jours.precipitation_probability_max[0] + " %";
  $("pluieValeur").textContent = virgule(jours.precipitation_sum[0], 1) + " mm";
}

// Qualité air
function tuileAir() {
  if (air == null) {
    $("airSous").textContent = "Données non disponibles";
    $("airValeur").textContent = "--";
    $("airBarre").style.width = "0%";
    return;
  }
  const indice = Math.round(air.european_aqi);
  let texte, couleur;
  if (indice <= 20) {
    texte = "Très bon";
    couleur = "#4caf50";
  } else if (indice <= 40) {
    texte = "Bon";
    couleur = "#8bc34a";
  } else if (indice <= 60) {
    texte = "Moyen";
    couleur = "#ffd400";
  } else if (indice <= 80) {
    texte = "Médiocre";
    couleur = "#ff8a00";
  } else if (indice <= 100) {
    texte = "Mauvais";
    couleur = "#f4452a";
  } else {
    texte = "Très mauvais";
    couleur = "#a23fd1";
  }
  $("airSous").textContent = "Indice européen : " + indice;
  $("airValeur").textContent = texte;
  $("airBarre").style.width = (Math.min(indice, 120) / 120) * 100 + "%";
  $("airBarre").style.background = couleur;
}
// Alertes météo
function afficherAlerte() {
  const actuel = donnees.current;
  let texte = "";
  if (getTheme(actuel.weather_code) == "orage")
    texte = "⚠️ Alerte orage : reste à l'abri";
  else if (actuel.apparent_temperature >= 38)
    texte = "⚠️ Alerte chaleur extrême : évite de sortir";
  else if (actuel.wind_speed_10m >= 60) texte = "⚠️ Alerte vent violent";
  else if (actuel.weather_code == 65 || actuel.weather_code == 82)
    texte = "⚠️ Alerte forte pluie";
  else if (actuel.temperature_2m <= 0) texte = "⚠️ Risque de gel";
  $("alerte").textContent = texte;
}

// Dessin boussole
function dessinerBoussole(degres, vitesse) {
  const directions = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
  const nom = directions[Math.round(degres / 45) % 8];
  let dessin = '<svg viewBox="0 0 200 200">';
  dessin +=
    '<circle cx="100" cy="100" r="85" fill="none" stroke="white" stroke-width="4"/>';
  dessin += '<text x="100" y="24" font-size="14">N</text>';
  dessin += '<text x="100" y="192" font-size="14">S</text>';
  dessin += '<text x="12" y="105" font-size="14">O</text>';
  dessin += '<text x="188" y="105" font-size="14">E</text>';
  dessin +=
    '<g transform="rotate(' +
    degres +
    ' 100 100)"><polygon points="100,30 92,48 108,48" fill="#ff5a4f"/></g>';
  dessin += '<text x="100" y="88" font-size="16">' + nom + "</text>";
  dessin +=
    '<text x="100" y="120" font-size="32" font-weight="bold">' +
    vitesse +
    "</text>";
  dessin += '<text x="100" y="142" font-size="14">km/h</text></svg>';
  $("boussole").innerHTML = dessin;
}

// Dessin jauge
function dessinerJauge(pression) {
  const tour = 2 * Math.PI * 70;
  let part = (pression - 960) / 100;
  if (part < 0.08) part = 0.08;
  if (part > 1) part = 1;
  let dessin = '<svg viewBox="0 0 200 200">';
  dessin +=
    '<circle cx="100" cy="100" r="70" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="22"/>';
  dessin +=
    '<circle cx="100" cy="100" r="70" fill="none" stroke="white" stroke-width="22" stroke-linecap="round" stroke-dasharray="' +
    part * tour +
    " " +
    tour +
    '" transform="rotate(-90 100 100)"/>';
  dessin +=
    '<text x="100" y="105" font-size="26" font-weight="bold">' +
    virgule(pression, 1) +
    "</text>";
  dessin += '<text x="100" y="128" font-size="14">mbar</text></svg>';
  $("jauge").innerHTML = dessin;
}

// Graphique températures
function dessinerGraphique() {
  const h = donnees.hourly;
  const debut = h.time.indexOf(donnees.current.time.slice(0, 13) + ":00");
  if (debut < 0 || debut + 23 >= h.temperature_2m.length) {
    $("graphique").textContent = "Graphique indisponible";
    return;
  }
  let min = h.temperature_2m[debut],
    max = min;
  for (let i = debut; i < debut + 24; i++) {
    if (h.temperature_2m[i] < min) min = h.temperature_2m[i];
    if (h.temperature_2m[i] > max) max = h.temperature_2m[i];
  }
  let ecart = max - min;
  if (ecart == 0) ecart = 1;
  let points = "",
    textes = "";
  for (let i = 0; i < 24; i++) {
    const temp = h.temperature_2m[debut + i];
    const x = 20 + i * (440 / 23),
      y = 100 - ((temp - min) / ecart) * 60;
    points += x + "," + y + " ";
    if (i % 4 == 0) {
      const heure = parseInt(h.time[debut + i].slice(11, 13));
      textes += '<circle cx="' + x + '" cy="' + y + '" r="3.5" fill="white"/>';
      textes +=
        '<text x="' +
        x +
        '" y="' +
        (y - 10) +
        '" font-size="12">' +
        temperature(temp) +
        "</text>";
      textes +=
        '<text x="' +
        x +
        '" y="135" font-size="11" opacity="0.7">' +
        heure +
        "h</text>";
    }
  }
  let dessin = '<svg viewBox="0 0 480 145">';
  dessin +=
    '<polygon points="20,110 ' +
    points +
    '460,110" fill="rgba(255,255,255,.15)"/>';
  dessin +=
    '<polyline points="' +
    points +
    '" fill="none" stroke="white" stroke-width="3" stroke-linejoin="round"/>';
  dessin += textes + "</svg>";
  $("graphique").innerHTML = dessin;
}

// Horaires horaires
function afficherHoraires() {
  const h = donnees.hourly;
  const debut = h.time.indexOf(donnees.current.time.slice(0, 13) + ":00");
  if (debut < 0) return;
  let html = "";
  for (let i = debut; i < Math.min(debut + 24, h.time.length); i++) {
    const heure = parseInt(h.time[i].slice(11, 13));
    let icone = getIcone(h.weather_code[i]);
    if ((heure < 6 || heure >= 20) && icone == "☀️") icone = "🌙";
    let titre = heure + "h";
    if (i == debut) titre = "Maint.";
    html +=
      '<div class="heure">' + titre + "<br>" + temperature(h.temperature_2m[i]);
    html +=
      "<span>" +
      icone +
      "</span><small>💧" +
      h.precipitation_probability[i] +
      "%</small></div>";
  }
  $("horaires").innerHTML = html;
}

// Prévisions quotidiennes
function afficherJours() {
  const d = donnees.daily;
  let html = "";
  for (let i = 0; i < Math.min(7, d.time.length); i++) {
    const date = new Date(d.time[i] + "T12:00:00");
    let nomJour = date.toLocaleDateString("fr-FR", { weekday: "short" });
    if (i == 0) nomJour = "Aujourd'hui";
    const jourMois = date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
    });
    html +=
      '<div class="jour"><div>' +
      nomJour +
      "<small>" +
      jourMois +
      "</small></div>";
    html +=
      '<span class="pluie-pct">💧 ' +
      d.precipitation_probability_max[i] +
      "%</span>";
    html += "<span>" + getIcone(d.weather_code[i]) + "</span>";
    html += '<span class="temps">' + temperature(d.temperature_2m_max[i]);
    html +=
      " <span>/ " +
      temperature(d.temperature_2m_min[i]) +
      "</span></span></div>";
  }
  $("jours").innerHTML = html;
}

// Changement fond
function changerFond(theme) {
  for (let i = 0; i < THEMES.length; i++)
    document.body.classList.remove(THEMES[i]);
  document.body.classList.add(theme);
  $("particules").innerHTML = "";
  if (theme != "pluie" && theme != "orage" && theme != "neige") return;
  for (let i = 0; i < 60; i++) {
    const p = document.createElement("span");
    if (theme == "neige") {
      p.className = "particule neige-flocon";
      p.style.animationDuration = 4 + Math.random() * 4 + "s";
    } else {
      p.className = "particule pluie-goutte";
      p.style.animationDuration = 0.6 + Math.random() * 0.5 + "s";
    }
    p.style.left = Math.random() * 100 + "%";
    p.style.animationDelay = -Math.random() * 5 + "s";
    $("particules").appendChild(p);
  }
}

// Liste des villes
function afficherVilles() {
  $("villes").innerHTML = "";
  for (let i = 0; i < villes.length; i++) {
    const pilule = document.createElement("div");
    pilule.className = i == courante ? "ville active" : "ville";
    pilule.textContent = villes[i].nom;
    pilule.onclick = function () {
      choisirVille(i);
    };
    const croix = document.createElement("b");
    croix.textContent = "✕";
    croix.onclick = function (evenement) {
      evenement.stopPropagation();
      supprimerVille(i);
    };
    pilule.appendChild(croix);
    $("villes").appendChild(pilule);
  }
}

// Sélection ville
function choisirVille(i) {
  if (!villes[i]) return;
  courante = i;
  sauvegarder();
  afficherVilles();
  chargerMeteo();
}

// Suppression ville
function supprimerVille(i) {
  villes.splice(i, 1);
  courante = 0;
  donnees = null;
  air = null;
  sauvegarder();
  afficherVilles();
  if (villes.length > 0) chargerMeteo();
  else {
    $("nom").textContent = "";
    $("temp").textContent = "--";
    $("desc").textContent = "Recherchez une ville";
    $("icone").textContent = "🌤️";
    $("message").textContent = "Aucune ville enregistrée.";
    $("alerte").textContent = "";
    $("horaires").innerHTML = "";
    $("jours").innerHTML = "";
    $("graphique").innerHTML = "";
    $("boussole").innerHTML = "";
    $("jauge").innerHTML = "";
    $("particules").innerHTML = "";
    $("airSous").textContent = "Données non disponibles";
    $("airValeur").textContent = "--";
    $("airBarre").style.width = "0%";
  }
}

// Chargement météo
async function chargerMeteo() {
  const ville = villes[courante];
  if (!ville) return;
  air = null;
  const adresse =
    "https://api.open-meteo.com/v1/forecast?latitude=" +
    ville.lat +
    "&longitude=" +
    ville.lon +
    "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day,uv_index,dew_point_2m,pressure_msl,visibility,wind_direction_10m&hourly=temperature_2m,weather_code,precipitation_probability,pressure_msl&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,uv_index_max,precipitation_sum&timezone=auto&forecast_days=7";
  try {
    const reponse = await fetch(adresse);
    if (!reponse.ok)
      throw new Error("Impossible de récupérer les données météo.");
    const resultat = await reponse.json();
    if (!resultat.current || !resultat.daily || !resultat.hourly)
      throw new Error("Données météo incomplètes.");
    donnees = resultat;
    derniereMaj = new Date().toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    $("message").textContent = "";
    afficherMeteo();
    chargerAir();
  } catch (erreur) {
    $("message").textContent = "Erreur : " + erreur.message;
    console.error(erreur);
  }
}

// Chargement qualité air
async function chargerAir() {
  const ville = villes[courante];
  if (!ville) return;
  const adresse =
    "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=" +
    ville.lat +
    "&longitude=" +
    ville.lon +
    "&current=european_aqi,pm2_5,pm10";
  try {
    const reponse = await fetch(adresse);
    if (!reponse.ok) throw new Error("Qualité de l'air indisponible.");
    const resultat = await reponse.json();
    air =
      resultat.current && resultat.current.european_aqi != null
        ? resultat.current
        : null;
  } catch (erreur) {
    air = null;
    console.error(erreur);
  }
  if (villes[courante] === ville) tuileAir();
}

// Recherche ville
async function ajouterVille() {
  const nom = $("champ").value.trim();
  if (nom == "") return;
  $("message").textContent = "Recherche…";
  try {
    const adresse =
      "https://geocoding-api.open-meteo.com/v1/search?count=1&language=fr&name=" +
      encodeURIComponent(nom);
    const reponse = await fetch(adresse);
    if (!reponse.ok) throw new Error("Erreur pendant la recherche.");
    const resultat = await reponse.json();
    if (!resultat.results || resultat.results.length == 0) {
      $("message").textContent = "Ville introuvable : " + nom;
      return;
    }
    const trouvee = resultat.results[0];
    ajouterEtAfficher(trouvee.name, trouvee.latitude, trouvee.longitude);
    $("champ").value = "";
    $("message").textContent = "";
  } catch (erreur) {
    $("message").textContent = "Erreur : " + erreur.message;
  }
}

// Ajout ville
function ajouterEtAfficher(nom, lat, lon) {
  const ville = { nom, lat, lon };
  let place = villes.findIndex((v) => v.nom.toLowerCase() == nom.toLowerCase());
  if (place == -1) {
    villes.push(ville);
    place = villes.length - 1;
  } else villes[place] = ville;
  choisirVille(place);
}

// Géolocalisation
function utiliserPosition() {
  if (!navigator.geolocation) {
    $("message").textContent =
      "La localisation n'est pas disponible sur cet appareil.";
    return;
  }
  $("message").textContent = "Localisation en cours…";
  navigator.geolocation.getCurrentPosition(positionTrouvee, positionRefusee);
}

// Position trouvée
async function positionTrouvee(position) {
  const lat = position.coords.latitude,
    lon = position.coords.longitude;
  let nom = "Ma position";
  try {
    const adresse =
      "https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=" +
      lat +
      "&longitude=" +
      lon +
      "&localityLanguage=fr";
    const reponse = await fetch(adresse);
    if (!reponse.ok) throw new Error("Géolocalisation inverse indisponible.");
    const resultat = await reponse.json();
    if (resultat.city) nom = resultat.city;
    else if (resultat.locality) nom = resultat.locality;
  } catch (erreur) {}
  ajouterEtAfficher(nom, lat, lon);
  $("message").textContent = "";
}

// Position refusée
function positionRefusee(erreur) {
  if (erreur.code == 1)
    $("message").textContent =
      "Localisation refusée. Autorisez-la dans le navigateur ou cherchez une ville.";
  else $("message").textContent = "Position introuvable. Cherchez une ville.";
}

// Bouton ajout
$("btnAjouter").onclick = ajouterVille;

// Bouton position
$("btnPosition").onclick = utiliserPosition;

// Recherche clavier
$("champ").onkeydown = function (evenement) {
  if (evenement.key == "Enter") ajouterVille();
};

// Changement unité
$("btnUnite").onclick = function () {
  fahrenheit = !fahrenheit;
  $("btnUnite").textContent = fahrenheit ? "°F" : "°C";
  afficherMeteo();
};

// Initialisation
afficherVilles();
if (villes.length > 0) chargerMeteo();
else utiliserPosition();

// Actualisation automatique
setInterval(function () {
  if (donnees != null && villes.length > 0) chargerMeteo();
}, 10 * 60 * 1000);

// Orbelle en anglais : la même ville que donnees.js, mots traduits et blagues adaptées. Se charge après donnees.js et organisateurs.js.
// Rien n'est recopié : les identifiants, les jours, les prix et les lieux viennent du français, une seule fois écrits.
// Les noms des lieux et des habitants ne se traduisent pas. Le site en français a sa version anglaise (F23), et l'inverse :
// MEDIA.fr et MEDIA.en servent donc tous les deux, quelle que soit la langue du jeu (?lang=en).
(function () {
  window.LANGUE = new URLSearchParams(window.REGLAGE || location.search).get("lang") === "en" ? "en" : "fr";
  const F = window.VILLE.fr;
  const EVENEMENTS = {
    vide: ["Neighbourhood flea market", "A hundred stalls, and a few treasures."], chorale: ["Deux-Rives choir", "Thirty voices and one accordion."], yoga: ["Yoga in the park", "Bring your own mat."],
    lecture: ["Stories read aloud", "New crime stories, in the dark."], marche: ["Farmers' market", "Cheese, strawberries, honey and sourdough bread."], concert: ["Mariniers concert", "Brass band and songs, with your feet in the water."],
    course: ["Three Bridges race", "5 or 10 km, your choice."], marionnettes: ["Sunday puppet show", "A wolf, three pigs and an architect."], contes: ["Riverside storytime", "Under the big willow, ages 4 and up."],
    expo: ["Exhibition: 100 years of barges", "Models, photos and real bargemen's caps."], electro: ["Electro night", "Three DJs under the glass roof."], atelier: ["Kite workshop", "Make it, then fly it."],
    jazz: ["Jazz at La Halle", "A quartet and some deckchairs."], foot: ["Tournament final", "Orbelle against Pont-Saint-Luc."], brocante: ["Riverside antiques fair", "Two hundred metres of bargains."],
    visite: ["Pont Vieux tour", "With the key to the tower."], canoe: ["Canoeing for beginners", "You must be able to swim, and happy to get wet."], cine: ["Open-air cinema", "Bring a blanket."], copro: ["Building C co-owners' meeting", "On the agenda: the boiler."]
  };
  const SOURCES = { "page de l'association": "the association's page", "API de la mairie": "town hall API", "page de l'école": "the school's page", "résumé par l'IA": "AI summary", "API de l'office": "tourist office API" };
  const ev = (e) => Object.assign({}, e, { titre: EVENEMENTS[e.id][0], texte: EVENEMENTS[e.id][1] }, e.src ? { src: SOURCES[e.src] } : {});
  const CATEGORIES = { musique: "Music", famille: "Family", marche: "Markets", sport: "Sport", culture: "Culture" };

  // id : [âge ou métier, demande, réussi, raté, ratés particuliers]
  const MISSIONS = {
    fraises: ["74", "“Strawberries and some good cheese, on Friday morning.”", "Madeleine has her strawberries. She offers you one.", "That wasn't the market. Madeleine goes home with an empty basket."],
    quai: ["student", "“A concert on Saturday night, by the water.”", "Lucie is dancing on the quay!", "No brass band here. Lucie goes home.", { electro: "Concert cancelled! Closed doors. The site didn't say so." }],
    gouter: ["father of two", "“Sunday afternoon, with the little ones, and free!”", "Karim's children want more.", "That wasn't for them. Karim makes up a picnic.", { marionnettes: "€8 each! Karim hadn't planned for that." }],
    dossard: ["bib number 42", "“I want to run on Saturday morning. Where does it start?”", "Noé is at the start, and already out of breath.", "Nobody in shorts here. Noé runs alone."],
    peniches: ["boat lover", "“There's an exhibition about barges, isn't there?”", "Inès is trying on a real bargeman's cap.", "Not a barge in sight."],
    frisson: ["writer", "“Tonight, a story that gives me the creeps.”", "Basile jumps on page one. He's delighted.", "Basile isn't even scared."],
    neveux: ["aunt of the year", "“My nephews love wolves and pigs.”", "Zoé laughs louder than her nephews.", "No wolf, no pigs. The nephews are sulking."],
    bravo: ["81", "“I want to cheer for some runners!”", "Achille shouts so loud that everyone speeds up.", "Achille is cheering for a pigeon."],
    miel: ["writer", "“Honey, on Friday morning. I write better with honey.”", "Basile finishes the jar before the chapter.", "No honey. The page stays blank."],
    fanfare: ["sore legs", "“My legs hurt. A brass band, quick!”", "Noé is dancing with his race bib still on.", "No brass band. Noé's legs still hurt."],
    frere: ["big sister", "“My little brother is 5. Stories, outdoors?”", "Lucie's little brother wants to live in the willow.", "No stories here. The little brother tells his own, and it's a long one."],
    ficelle: ["grandma", "“A puppet show, with my granddaughter.”", "The wolf scared Madeleine more than her granddaughter.", "No puppets. Madeleine waves her gloves about."],
    maquettes: ["Lina's dad", "“My daughter wants to see model boats.”", "Lina wants a barge for her birthday.", "No models. Lina folds a paper boat."],
    coupable: ["crime fan", "“A murder mystery, read in the dark.”", "Inès has worked out who did it. She isn't saying.", "No mystery here. Inès suspects the site."],
    jazz: ["bad knee", "“Some jazz, sitting down, with a drink.”", "Zoé has found the best deckchair.", "No jazz, no deckchair."],
    etoiles: ["81", "“A film outdoors, under the stars.”", "Achille brought two blankets. What a gentleman.", "Achille is watching a wall. That's not a film."],
    cerfvolant: ["father of two", "“I'd like to make a kite with my children.”", "The kite is flying. So is Karim, a little.", "No kite. Karim throws a paper bag."],
    finale: ["football fan", "“The tournament final! Where is Orbelle playing?”", "Orbelle scores. Noé has lost his voice.", "No ball here. Noé sings anyway."],
    tasses: ["74", "“An antiques fair by the water, for some teacups.”", "Madeleine has six teacups. She needed one.", "Not a single teacup. Madeleine is very disappointed."],
    tour: ["writer", "“I'd like to visit the bridge tower, for my novel.”", "Basile knows where to hide his ghost.", "No tower here. The novel can wait."],
    rame: ["boat lover", "“This time, I want to do the paddling!”", "Inès is soaked, and very proud.", "No canoe. Inès paddles in thin air."]
  };

  window.VILLE.en = Object.assign({}, F, {
    jours: ["Thursday", "Friday", "Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"],
    categories: Object.fromEntries(Object.entries(F.categories).map(([k, c]) => [k, Object.assign({}, c, { nom: CATEGORIES[k] })])),
    envies: { "danc music sing song evening": "musique", "kid child little nephew family": "famille", "food antique shopping farmer": "marche", "run move sport sweat": "sport", "calm read museum rain scar": "culture" },
    troisLangues: ["Concerts", "Live music", "Sound arts", "Young audiences", "All audiences", "Parenting", "Local produce", "Second-hand", "Clearance sales", "Leisure sport", "Healthy sport", "Heritage", "Visual arts", "Other"],
    initiales: ["F", "F"],
    champsEnTrop: ["Title", "Maiden name", "Fax", "Association number", "Tax code", "Capacity", "Area in m²", "Type of flooring", "Latitude", "Longitude", "Safety officer", "Drinks officer", "Estimated budget", "Preferred weather", "Favourite colour", "Second favourite colour", "Signature", "Countersignature"],
    exemple: ["Club bingo night", "12 March"],
    evenements: F.evenements.map((e) => ev(e)), copro: ev(F.copro),
    doublons: F.doublons.map((e, i) => Object.assign({}, e, { titre: ["MARINIERS CONCERT", "Brass band on the quay (Orbelle)", "Local farmers' market"][i], src: SOURCES[e.src] })),
    commerces: F.commerces.map((c, i) => [c[0], c[1], ["Tuesday to Sunday, 7am to 7:30pm", "Tuesday to Saturday, 10am to 7pm", "Every day, 8am to 11pm", "Tuesday to Sunday, 8am to 1pm", "Monday to Saturday, 9am to 6pm", "Wednesday to Sunday, 9am to 7pm"][i],
      ["Bread that takes its time.", "Every book is a journey.", "The terrace where time flows by.", "Aged with passion.", "We're on a roll.", "Say it with something else."][i]]),
    fete: F.fete.map((x, i) => ["Saturday", ["7pm", "8:30pm", "10pm", "midnight"][i], ["Open workshops: look around, have a go", "The young entrepreneurs' challenge", "Concert and night market", "Awards, then fireworks"][i], x[3], x[4]]),
    missions: F.missions.map((x) => { const [age, veut, ok, rate, rates] = MISSIONS[x.id]; return Object.assign({}, x, { age, veut, ok, rate }, rates ? { rates } : {}); }),
    secrets: {
      liste: F.secrets.liste.map(([k, , ...reste]) => [k, { pain: "Feed a goose until it introduces itself", peche: "Catch something other than a boot", papillon: "Catch the butterfly", fromage: "Help Gontran steal a cheese", ballon: "Interrupt a match, with Gontran", gouter: "Rob a local of their snack", chat: "Find the cat (its ginger tail sticks out)", voisins: "Wake up three neighbours, at night", taupe: "Greet the mole three times", etoile: "Catch a shooting star, at night (be patient!)" }[k], ...reste]),
      gontran: "HONK! Call me Gontran.", plan: "HONK… (He has a plan.)", bientot: "HONK. (He's plotting something.)", hamecon: "Click to fish!", taupe: ["Good day to you.", "You again?", "Fine. Call me Molly."], etoile: "One wish: zero bugs.", vol: { fromage: "Hey! My cheese!", ballon: "Ref! The goose!", gouter: "My snack!" },
      peche: ["A boot.", "The other boot. A pair!", "A fish! His name is Bernard.", "A phone. It's ringing.", "A bottle: “Help, I'm an intern.”", "Nothing. Just like a Monday.", "Bernard again."],
      arbres: ["An apple!", "A leaf. Thanks.", "A kite from 1998.", "The tree objects.", "Three hazelnuts and one offended squirrel."], chat: "Meow? (He was asleep.)",
      voisins: ["It's open! Oh, no it isn't.", "I didn't order anything.", "Shh, the baby!", "Are you here about the leak?", "That goose again?", "Coming! In an hour."], papillon: "Got it! Off you go.",
      lieux: { quai: "The brass band is rehearsing. It needs to.", halle: "It smells of cheese and good deals.", place: "Three courgettes for the price of four.", parc: "The willow is weeping. We told it things would be fine.", tanneurs: "The curtain fell. We're sewing it back up.", stade: "Nil-nil. Nobody's playing.", mediatheque: "Shh!", musee: "A barge. Another barge. Oh, a barge.", pont: "It's called the Old Bridge. It has earned it." }
    },
    niveaux: F.niveaux.map((x, i) => [x[0], ["Newcomer", "Curious neighbour", "Riverside regular", "Town guide", "Ambassador", "Orbelle legend"][i]]),

    t: {
      accroche: "What's on in Orbelle?", aujourdhui: "Today, Thursday 3 June", accrocheMineur: "What to make at Orbelle?",
      accrocheFloue: "Innovative territorial portal", sousFloue: "A digital experience serving the local ecosystem.",
      agenda: "What's on", commerces: "Shops", fete: "Entrepreneurs' Night", proposer: "Submit an event", apropos: "About us", mentions: "Legal notice", contact: "Contact", favoris: "My favourites",
      toutes: "All", weekend: "This weekend", toutesDates: "All dates", chercher: "Search for an event", gratuit: "Free", famille: "Family friendly", autour: "Near me", vous: "You are here", proches: "Nearest first", liste: "Upcoming events", rien: "No events found. Try another word, or remove a filter.",
      retour: "← Back to all events", quand: "When", ou: "Where", prix: "Price", verifie: "Checked on 2 June with the organiser", partager: "Share", itineraire: "Directions", ajouter: "Add to my calendar",
      manque: "Not on the site yet", recharger: "Reload the page", plante: "The site has stopped responding",
      demandeDe: "Scarlett is searching for {x}", habitantN: "local {n} of {total}",
      butTitre: "Your goal: help the people of Orbelle", butTexte: "{n} locals, one at a time, with your site.", commencer: "Let's go →",
      etape1: "Open their event in the list", etape2: "Click its place on the map",
      cliquezLieu: "Is this the one? Take {x} there: click the place on the map →", versCarte: "See the map →", planMuet: "This sketch doesn't show the events. Pick one in the list first.", planBulle: "Where do I go?", planNote: "Draft map (Max)", rienLieu: "Nothing planned here.", touteListe: "Full list", cetteVersion: "In this version",
      rienIci: "{ou}: that's not the place. Read the event page again.", rienFlou: "Nobody here… The page only says “Town centre”!", encore: "Try another event.",
      abandon: "Can't find it on the site", elleYEst: "It is on the site, honest. Keep looking!", pasTrouve: "{qui} goes home.", absente: "This event isn't on the site. {qui} goes home.",
      trouve: "Found it!", rate: "Missed", fauteSite: "The site's fault!", fauxJour: "Closed doors: the page gave the wrong day.", fauxHeure: "The page said {faux}, it was at {vrai}. It's all over.", annuleAussi: "It's cancelled, and the site didn't say so.",
      verifieAvant: "The page was wrong, but you had checked with the organiser.",
      suivant: "Next local →", versBilan: "See the results →", versNuit: "The Night begins →", refaire: "Play again",
      bilan: "{n} locals out of {total} found their event", bilanUn: "{n} local out of {total} found their event", bilanSite: "Let down by a mistake on the site:", causeJour: "wrong day", causeHeure: "wrong time", causeAnnule: "event cancelled", causeAbsente: "event missing from the site", bilanBien: "Your site helped everyone.", bilanMoyen: "The site was right: you need to look more closely.",
      xp: "{n} XP", niveau: "Level {n}", kronk: "HONK!", faim: "I'm hungry!", secretsBouton: "Secrets: {n} of {total}", secretsTitre: "The secrets of Orbelle", lanuit: "☾ See it at night", lejour: "☀ See it by day", secretsPied: "You don't have to. But still.", secretsCarte: "Needs the Event map", secretsSuite: "More to come next cycle.", rester: "Stay on the map", secretTrouve: "Secret found! +10 XP", secretsTous: "Every secret found! Orbelle loves you. +50 XP", explorer: "Take a walk in town", libre: "The town is yours: click anywhere!", planVille: "The map of Orbelle: click a place",
      nuitTitre: "Entrepreneurs' Night", nuitBut: "Open the Night: light up its 4 places, in the order of the programme.", nuitEtape1: "Read the programme on the site", nuitEtape2: "Click the places in order: {n} of {total}",
      nuitAide: "The programme is on the site, on the “Entrepreneurs' Night” page.", nuitPasEncore: "Not yet! Check the times in the programme.", nuitFini: "All 4 places are glowing: the Night can begin!", nuitDeja: "That one is already glowing.", gontran: "HONK! Gontran, the giant goose, opens the Night.",
      partage: "Link copied!", surPlace: "It's right here, on the Pont Vieux!", aPied: "{n} min walk from the Pont Vieux.", ajoute: "Added: {quand}.", ouvert: "Open today", ouvertLundi: "Open on Mondays", champs: ["Event name", "Date", "Place", "Your email"],
      vagueQuand: "Soon, in the evening", vagueOu: "Town centre", source: "source: {x}", iaBavarde: "“What a wonderful question! The notion of an event runs through the whole history of humankind. In this answer, we will first look at…”",
      nouveau: "New this cycle", dejaEnLigne: "Already online", bloquant: "Blocking bug", mineur: "Minor bug", pasclair: "Not clear", mvp: "The MVP: the 5 essentials",
      lettreTitre: "The Thursday newsletter", lettreTexte: "The weekend programme, every Thursday, by email.", inscrire: "Sign me up", lettreOui: "I agree to receive the newsletter. I can unsubscribe at any time.", lettreCase: "Please tick the box first.", lettreMerci: "Done! Your first newsletter arrives next Thursday.", lettreMineur: "“Hello {first name}, here is your weekend!”",
      envoyer: "Send", propMerci: "Thank you! Nora will check it, then publish it. You'll hear from us within two days.", propPasse: "Thank you! “Club bingo night”, on 12 March last, will be online soon.",
      legal: "Publisher: Orbelle town hall, 1 place du Marché. Publication director: Vera, mayor of Orbelle. Host: Nuage d'ici, 1 rue des Serveurs, Orbelle.", legalContact: "Write to us: bonjour@live.orbelle", legalFaute: "Write to us: bonjour@live.orbele",
      qui: "Orbelle Live is made by Nora, Sam and Max, three friends who live in Orbelle, for the town hall. Our information comes from the organisers. Spotted a mistake? Write to us.",
      quiFlou: "People have always been at the heart of our vision. In a changing world, we believe in the strength of connection, the boldness of territories and collective intelligence, for a future worth wanting.",
      orgaAccueil: "Welcome to {org}. Your event is this way:", orgaVoir: "See the page →", orgaBienvenue: "Welcome!", orgaOfficiel: "Official date", orgaAnnule: "CANCELLED", orgaActu: "Latest news:", orga404: "This page doesn't exist.", orgaRetour: "← Back to Orbelle Live", orgaFermer: "Close the tab ×",
      position: "Orbelle Live wants your location, to sort events from nearest to farthest.", positionFloue: "Orbelle Live wants to know your location.", accepter: "Allow", refuser: "Refuse", fauxLorem: "Lorem ipsum dolor sit amet, consectetur.",
      voirSite: "Visit the website: {x}", cliquezIci: "Click here", dateBrute: "date (YYYY-MM-DD)", compte: "D − 23", compteFaux: "D − (−1)", ongletListe: "List", ongletCarte: "Map"
    }
  });

  // Les faux sites : [comment on en parle, nom, devise, rubriques, actualité]. Le style et les couleurs viennent du français.
  const ORGAS = {
    "le comité du faubourg": ["the neighbourhood committee", "Neighbourhood Committee", "Throw nothing away, sell it on.", ["Home", "Stalls", "Rules"], "Lost: a three-legged chair. Reward: a four-legged chair."],
    "la chorale": ["the choir", "Deux-Rives Choir", "Thirty voices, one key. Usually.", ["Home", "Rehearsals", "Join us"], "We're looking for a bass. A tired baritone will do."],
    "le club Équilibre": ["the Équilibre club", "Équilibre Club", "Breathe. There, that's a good start.", ["Home", "Classes", "Prices"], "The advanced napping class is full until October."],
    "la médiathèque": ["the library", "Orbelle Library", "Shh! We have so much to tell you.", ["Home", "Catalogue", "Opening hours"], "The book returned 31 years late is doing well. So is its reader."],
    "la mairie": ["the town hall", "Orbelle Town Hall", "Your town, your paperwork.", ["Home", "Paperwork", "Town council"], "The lost property office has been found."],
    "l'école de musique": ["the music school", "Music School", "Scales, wrong notes and joy.", ["Home", "Lessons", "Rent a tuba"], "Open day: bring earplugs, then take them out."],
    "l'athlétic club": ["the athletics club", "Orbelle Athletics Club", "The hardest part is the laces.", ["Home", "Results", "Membership"], "The course now avoids the bakery. Too many dropouts."],
    "la compagnie Ficelle": ["the Ficelle company", "Ficelle Puppet Company", "Theatre that hangs by a thread.", ["Home", "Shows", "The workshop"], "The wolf is being repaired. The cat is standing in, with talent."],
    "le musée": ["the museum", "Barge Museum", "Our barges no longer sink.", ["Home", "Collections", "Tickets"], "Please stop trying to start the barge in room 2."],
    "l'association Watt": ["the Watt association", "WATT", "Sound, a glass roof and understanding neighbours.", ["Dates", "Sets", "Write to us"], "The neighbours were less understanding than expected."],
    "la maison des jeunes": ["the youth club", "Youth Club", "Come in, we have table football.", ["Home", "Workshops", "Holidays"], "The table football has eleven players again. Thanks to whoever returned the goalkeeper."],
    "l'US Orbelle": ["Orbelle FC", "Orbelle FC", "Come on, you Sea Greens!", ["Home", "Teams", "Snack bar"], "Pont-Saint-Luc say they've already won. We'll see."],
    "le comité des fêtes": ["the events committee", "Events Committee", "Stacking chairs since 1974.", ["Home", "Events", "Volunteers"], "We need hands for the tables. The tables need legs."],
    "l'office de tourisme": ["the tourist office", "Visit Orbelle", "Three bridges, one river, zero traffic jams.", ["Home", "What to see", "Where to stay"], "No, the tower isn't leaning. It's the postcard."],
    "le club nautique": ["the water sports club", "Water Sports Club", "Falling in is included in the price.", ["Home", "Courses", "Equipment"], "The geese still won't share their lane."],
    "le syndic": ["the building manager", "Building C Management", "Please do not ring.", ["Home", "Charges", "Boiler"], "For the co-owners of building C only. Really."]
  };
  const O = window.ORGANISATEURS;
  O.en = Object.fromEntries(Object.entries(ORGAS).map(([k, [qui, nom, devise, rubriques, actu]]) => [k, Object.assign({}, O.fr[k], { qui, nom, devise, rubriques, actu })]));
})();

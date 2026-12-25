// Orbit : Média local, en anglais. La même structure que cartes-media.js (à garder identique : tests/test-media.js le vérifie).
// Les blagues sont adaptées, pas traduites mot à mot. Les noms des lieux d'Orbelle restent en français.
// F23, « Version anglaise » dans le jeu français, devient ici « French version » : le site est déjà en anglais.
window.MEDIA.en = {
  ville: "Orbelle",
  site: "Orbelle Live",
  lancerDirect: "▶ Start the live stream",
  studio: "Orbital Media",

  fonctionnalites: {
    F02: { nom: "Home page", b: "The home page stays blank.", m: "The town's name is misspelled: “Orbele”.", c: "“Innovative territorial portal”: nobody can tell what the site is for." },
    F09: { nom: "Event list", b: "The list is empty: no events show up.", m: "Duplicate: the same event appears twice.", c: "The events are in no order at all: you have to read everything." },
    F07: { nom: "Event page", b: "Wrong date: the page gives the wrong day.", m: "Wrong time: 8 in the morning becomes 8 in the evening.", c: "“Soon, in the evening, town centre”: no day, no time, no address." },
    F06: { nom: "Link to the organiser", b: "The link leads to a page that doesn't exist.", m: "The link opens twice.", c: "“Click here”: nobody knows where the link goes." },
    F13: { nom: "Legal notice and contact", b: "The legal notice is empty: the site breaks the law.", m: "The contact address has a typo: messages bounce back.", c: "The contact link is grey on grey: nobody can find it." },

    F01: { nom: "Category filter", b: "Choosing “Music” crashes the page.", m: "A flea market is filed under “Music”.", c: "Fourteen categories: which one do you pick?" },
    F03: { nom: "“This weekend” filter", b: "Choosing “This weekend” crashes the page.", m: "“This weekend” forgets Sunday.", c: "You have to type the date yourself, as YYYY-MM-DD." },
    F04: { nom: "Local shops", b: "The shops page won't open.", m: "The bakery is shown as open on its day off.", c: "No address, no opening hours: just a slogan for each shop." },
    F05: { nom: "Near me", b: "The site freezes as soon as you share your location.", m: "Every other distance is in miles.", c: "The site asks for your location the moment you arrive, without saying why." },
    F10: { nom: "Event map", b: "The real map won't load: only the draft is left.", m: "One event has fallen into the river.", c: "All the pins are piled up on the same square." },
    F19: { nom: "“About us” page", b: "The “About us” page won't open.", m: "Some dummy text was left in: “Lorem ipsum”.", c: "A long speech and not one name: nobody knows who runs the site." },

    F08: { nom: "AI fact-check", b: "The AI writes “Checked” everywhere, even on a cancelled concert.", m: "One page was checked… on 31 June.", c: "A small grey ✓ without a word: nobody knows what it means." },
    F12: { nom: "Event bot", b: "The bot wiped the listings: not one event left.", m: "Three sources, three duplicates: the same concert under three titles.", c: "The bot takes everything: a co-owners' meeting shows up between two concerts." },
    F14: { nom: "Smart search", b: "Searching for a word crashes the site.", m: "“farmers market” doesn't find “farmers' market”.", c: "The AI answers with a long speech, and not a single event." },
    F15: { nom: "Category colours and icons", b: "With the icons on, the list no longer shows.", m: "The market has the icon of a concert.", c: "Five shades of the same green: they all look alike." },
    F16: { nom: "“Submit an event” form", b: "The “Send” button wipes everything you wrote.", m: "The form accepts a date in the past.", c: "Twenty-two required fields to announce a bingo night." },
    F17: { nom: "Thursday newsletter", b: "Signing up for the newsletter crashes the site.", m: "The newsletter starts with “Hello {first name}”.", c: "The box is already ticked: people sign up without knowing it." },
    F18: { nom: "Event photos", b: "The photos never finish loading: the list never comes.", m: "One photo is stretched out of shape.", c: "The same photo of the town hall everywhere." },
    F20: { nom: "“Entrepreneurs' Night” page", b: "Opening the Night's programme crashes the site.", m: "The countdown says “D − (−1)”.", c: "The programme is one tiny picture, impossible to read on a phone." },
    F21: { nom: "“Free” and “Family” labels", b: "Ticking “Free” crashes the page.", m: "An €8 show is labelled “Free”.", c: "“F” or “F”: free, or family? Nobody can tell." },

    F22: { nom: "“Add to my calendar” button", b: "Adding to the calendar crashes the site.", m: "The event is added one hour too late.", c: "The button says nothing: people click five times." },
    F23: { nom: "French version", b: "Switching to French empties the whole page.", m: "“What's on in Orbelle?” becomes “Quoi est sur à Orbelle ?”.", c: "Only the menu is translated." },
    F24: { nom: "My favourites", b: "Adding a favourite crashes the site.", m: "The favourite vanishes when you close the page.", c: "The heart fills up, but there is nowhere to see your favourites." }
  },

  feedback: {
    FB01: "The link takes me to the organiser's home page. Then I have to go digging!",
    FB02: "I click the link, and your site is gone.",
    FB03: "The page doesn't give the price! I turned up without cash: it was €8.",
    FB04: "Still the same list as last week. Does anyone update this site?",
    FB05: "Events that are already over are at the top of the list. What about tonight?",
    FB06: "I'd like to keep my favourite events in one place.",
    FB07: "No search? I just want to go dancing on Saturday.",
    FB08: "I pick “Music” and get concerts for the whole month. What about this weekend?",
    FB09: "Everything works, even on my old phone. Well done.",
    FB10: "Who says these times are still right?",
    FB11: "I run the club's bingo night. Where can I announce it?",
    FB12: "Concert, market, flea market: they all look the same in the list.",
    FB13: "Could we add it to our calendar in one click?",
    FB14: "To filter, I had to type “2027-06-05”. Seriously?",
    FB16: "It looks good, and it's easy to use. Keep going!",
    FB17: "With three kids, I'm mostly looking for free things.",
    FB18: "I always forget to come back and look. Could you write to me on Thursdays?",
    FB19: "Nothing but text… We can't see what the events look like.",
    FB20: "My in-laws are coming from Belgium in June. Is there a French version?",
    FB21: "I found a bookshop two streets from my place. Thank you!",
    FB22: "Since the bot started filling the listings, there's a bit of everything. Who checks?",
    FB23: "Open the comments under every event, we'll have a laugh!",
    FB24: "What about Entrepreneurs' Night? It deserves a page of its own!",
    FB25: "Since the last update, something's not right…",
    FB26: "I found a problem in the new version. Had you seen it?",
    FB27: "Wasn't it better before? Something's wrong with this version.",
    FB28: "“Innovative territorial portal”… It took me 2 minutes to work out it was an events guide.",
    FB29: "“Soon, in the evening”… Which day? What time?",
    FB30: "10 events in no order at all: I read everything twice.",
    FB31: "5 minutes to find out how to write to you. It's grey on grey!",
    FB32: "I just want to know what to do this weekend!",
    FB33: "Is that scribbled map temporary? I need a real one, with the events on it.",
    FB34: "Lovely map. But where am I on it?",
    FB35: "What about the shops? I'm looking for what's open near the market.",
    FB36: "I'm not into sport. Can I take it out?",
    FB37: "Who's behind this site? The town hall?",
    FB38: "One “this weekend” button, and I'm back every Friday.",
    FB39: "I'd like to see what's going on in my neighbourhood.",
    FB40: "I'm at the bridge, on foot. What's close by?",
    FB41: "Where do we eat after the concert?",
    FB42: "Me, I'm only after concerts.",
    FB43: "Tell us who you are. I'd trust the site more."
  },

  fiches: {
    F13: {
      titre: "Legal notice and contact",
      contexte: "PIX, we're missing the page nobody reads, and that the law requires.",
      intention: "People must know who publishes the site, and be able to write to us.",
      lignes: [
        ["What should the legal notice say?", "Who publishes the site, who is responsible for it and who hosts it.", "Any legal text will do, copied from somewhere.", "“I copied one from a shoe shop. Shall we keep it?”"],
        ["Where do people find the page?", "A link at the bottom of every page.", "Neatly filed, deep inside a submenu.", "“I put it in a submenu of the submenu. Will anyone find it?”"],
        ["How do people write to us?", "A town hall address, read every day.", "Max's personal address, it's quicker.", "“All of Orbelle will write to Max, day and night. Is that the plan?”"]
      ],
      scenes: ["copie", "cachee", "perso"], fin: "legalBonne"
    },
    F06: {
      titre: "Link to the organiser",
      contexte: "PIX, every event page needs a link to the people who run it.",
      intention: "A visitor must be able to check, book, and come back to us.",
      lignes: [
        ["Which page does the link go to?", "Straight to the page of that very event.", "The organiser's home page: visitors can look around.", "“I land on the town hall's home page. The concert is… somewhere?”"],
        ["What does the button say?", "“See the event's official site”.", "“Click here”.", "“Click here to go where? People hesitate.”"],
        ["How does the page open?", "In a new tab: our site stays open.", "In place of our site, which closes.", "“The visitor has left, and isn't coming back. Is that the plan?”"]
      ],
      scenes: ["accueilMairie", "cliquezIci", "perdu"], fin: "lienBon"
    },
    F09: {
      titre: "Event list",
      contexte: "PIX, we need the list of what's going on in Orbelle.",
      intention: "Ten seconds should be enough to find an event.",
      lignes: [
        ["In what order?", "By date: the soonest first.", "Any order, as we add them.", "“Tonight's concert is number 9 on the list. When do people see it?”"],
        ["What does each line show?", "The name, the day, the time and the place.", "The full description, however long.", "“Three events fill the screen. What about the others?”"],
        ["Where does the information come from?", "From each organiser's site, checked by Nora.", "PIX makes up whatever is missing.", "“The market had no time: I put 2pm, it sounded nice. Shall we keep it?”"]
      ],
      scenes: ["desordre", "pave", "invente"], fin: "listeBonne"
    },
    F03: {
      titre: "“This weekend” filter",
      contexte: "PIX, on Fridays everyone wants the same thing: something to do this weekend.",
      intention: "One tap, and you have your ideas.",
      lignes: [
        ["Which days count?", "From Friday evening to Sunday evening.", "The next few days, more or less.", "“The next few days: is that 3 or 10? I put 10.”"],
        ["What does the visitor do?", "Taps one button: “This weekend”.", "Types two dates, in any order they like.", "“05/06: is that 5 June, or May 6th?”"],
        ["What if there's nothing on this weekend?", "We show the next event, with its date.", "Nothing: the page stays empty.", "“Not a word? Visitors will think the site is broken.”"]
      ],
      scenes: ["dixJours", "deuxDates", "pageVide"], fin: "weekendBon"
    },
    F10: {
      titre: "Event map",
      contexte: "PIX, our map is a draft. We need a real one, with the events on it.",
      intention: "One look should tell you if it's close to home.",
      lignes: [
        ["How do we place an event?", "With its full address, turned into a point on the map.", "PIX guesses from the name of the place.", "“There's a Place du Marché in 900 towns. I took the first one.”"],
        ["What does a pin show?", "On click: the name, the day and the time.", "Just a pin, with nothing written.", "“Twelve red pins. Which one is the concert?”"],
        ["What about on a phone?", "The map fills the screen, and you zoom with two fingers.", "The same as on a computer, only tiny.", "“The whole town on a postage stamp. What can you read?”"]
      ],
      scenes: ["autreVille", "pointsMuets", "timbre"], fin: "carteBonne"
    },
    F05: {
      titre: "Near me",
      contexte: "PIX, the visitor is holding their phone. Let's show them what's close by.",
      intention: "They should know where to go, on foot, right now.",
      lignes: [
        ["How far do we look?", "Fifteen minutes on foot, no more.", "“Not too far”: PIX will work it out.", "“Not too far: is that 500 metres or 50 kilometres?”"],
        ["What does the visitor see?", "The distance, written on each event.", "The list changes order, with no explanation.", "“The list moved, and nobody knows why. Is that a problem?”"],
        ["What do we do with their location?", "It stays on their phone: we don't keep it.", "We keep it without telling them: it might be useful.", "“Useful for what? The law requires a reason, and their consent.”"]
      ],
      scenes: ["tropLoin", "ordreBizarre", "suivi"], fin: "autourBon"
    },
    F04: {
      titre: "Local shops",
      contexte: "PIX, after the concert, people are hungry. Orbelle's shops should be on the site.",
      intention: "You go out, then you find somewhere to go nearby.",
      lignes: [
        ["Which shops?", "Every shop in town, free of charge.", "Only the ones Max knows.", "“Max only eats pizza. I have five pizzerias. Is that all?”"],
        ["How do people find them?", "From each event: “Close by”.", "Through a “Partners” menu.", "““Partners”? It sounds like advertising. Nobody clicks.”"],
        ["Who keeps the page up to date?", "The shopkeeper, with a link sent by the town hall.", "Nobody: it never changes.", "“The pancake place closed in March. Do we keep sending people there?”"]
      ],
      scenes: ["cinqPizzas", "partenaires", "ferme"], fin: "commerceBon"
    },
    F12: {
      titre: "Event bot",
      contexte: "PIX, we can't copy everything by hand. A bot will fetch the events every night.",
      intention: "The listings must stay up to date, without talking nonsense.",
      lignes: [
        ["Where does the bot look?", "The town hall's data (its API) and the sites that agreed.", "Anywhere on the Internet.", "“I found a concert in Orbelle, Canada. Shall I add it?”"],
        ["Three sources announce the same concert?", "Same day, same place: one single page.", "We show all three.", "“The same concert, 3 times, under 3 titles. Keep all 3?”"],
        ["What if some information is missing?", "No date, time or place: no publication.", "The AI makes it up, to save time.", "“The site said “in the evening”. I wrote 8pm. Shall we publish?”"]
      ],
      scenes: ["canada", "triplet", "enSoiree"], fin: "robotBon"
    },
    F14: {
      titre: "Smart search",
      contexte: "PIX, people don't search for a title. They're in the mood for something.",
      intention: "You type what you feel like, you find a real event.",
      lignes: [
        ["Where does it search?", "Only in our own listings.", "In everything the AI knows, however old, wherever it is.", "“I suggest a concert in Paris, in 2019. Shall we keep it?”"],
        ["What does it understand?", "A wish, in your own words: “dancing on Saturday”.", "Only the exact name of the event.", "“You need to know the name already? Then why search?”"],
        ["What if nothing matches?", "We say so, and show the next event.", "The AI invents an event they'd like.", "“A unicorn ball, Saturday at 9pm. They'd love it, wouldn't they?”"]
      ],
      scenes: ["paris2019", "nomExact", "licornes"], fin: "rechercheBonne"
    },
    F17: {
      titre: "Thursday newsletter",
      contexte: "PIX, people forget to come back to the site. Let's write to them.",
      intention: "A short letter that people are happy to receive.",
      lignes: [
        ["When does it go out?", "On Thursdays at 6pm, all by itself.", "Whenever there's news, even several times a day.", "“The bot finds something new 14 times a day. Do I send 14 letters?”"],
        ["What's in it?", "Five events for the weekend, no more.", "The full listings, page after page.", "“62 events: the letter is 9 pages long. Who reads it?”"],
        ["How do people unsubscribe?", "One link, at the bottom of every letter.", "By writing to us, with a good reason.", "“Leaving must be as easy as joining. It's the law.”"]
      ],
      scenes: ["quatorze", "neufPages", "raison"], fin: "lettreBonne"
    },
    F16: {
      titre: "“Submit an event” form",
      contexte: "PIX, the bot doesn't see everything. The club's bingo night doesn't even have a website.",
      intention: "An organiser announces an event in two minutes.",
      si: "F12",
      lignes: [
        ["What happens to a submission?", "Nora reads it, then it goes live.", "Live at once, with no check.", "““Sofa for sale, good condition”, Saturday at 8pm. It's live!”"],
        ["What if the bot already found the event?", "We complete the existing page.", "We create a second page, a duplicate.", "“Two bingo nights, two times. Which one do people believe?”"],
        ["What does the organiser receive?", "A message: “Got it, live tomorrow”.", "Nothing: they can guess.", "“They clicked 6 times, to be sure. I have 6 bingo nights.”"]
      ],
      scenes: ["canape", "deuxLotos", "sixClics"], fin: "formulaireBon"
    },
    direction: {
      titre: "Art direction",
      contexte: "ARTY, you're drawing the final version of Orbelle Live: the logo, the poster and the pages. We show it at Entrepreneurs' Night.",
      intention: "The site must be beautiful, easy to read, and unlike any other.",
      agent: "arty",
      lignes: [
        ["Which style?", "Simple drawings, three colours, like a poster for a town fair.", "“Modern”: you'll figure it out.", "“Modern how? Right now, each drawing has its own style.”"],
        ["Where do the pictures go?", "At the top of the page: the dates stay easy to read.", "Everywhere, even behind the text.", "“You can't read the times any more. Shall I take the picture out of the background?”"],
        ["Where does the style come from?", "Original drawings, made for Orbelle.", "A copy of our favourite magazine.", "“I refuse. Copyright law forbids copying an existing drawing.”"]
      ],
      scenes: ["melange", "illisible", "copieArty"], fin: "artyBon"
    }
  },

  vera: {
    V1: "There's so much going on in Orbelle, and nobody knows about it! The town hall is ordering an online events guide from you. See you at Entrepreneurs' Night (★).",
    V2: "The first locals are giving their opinion. Listen to them, but take it with a pinch of salt: not all feedback is equal.",
    V3: "PIX has been updated. Faster isn't always better.",
    V4: "I'm showing the site to the town council: they want a real local media site, with plenty on it. A small slip is fine; false information is not!",
    V5: "It's Entrepreneurs' Night! The whole town will look up the programme on your site."
  },
  evenements: {
    E1: ["The neighbourhood group chats come alive!", "If your site has visitors, draw 2 more Feedback cards this cycle."],
    E2: ["PIX's AI model gets an update. Faster, and just as sure of itself.", "From now on, PIX can make 6 efforts per cycle instead of 5."],
    E3: ["Vera shows the site to the town council.", "At Release: 11 features online, no blocking bug. No bug: +0.5 rating. One minor bug: +0.25. Missed: −0.5. No event bot: −0.25."],
    E4: ["Scarlett is preparing her big live stream: a night out in Orbelle, with your site as her only guide.", "This cycle, a published bug costs double. She tries everything: every flaw online lowers the rating, and so do listings with no event bot."],
    E5: ["SCAN is under maintenance.", "This cycle, SCAN can't run any test."],
    E6: ["AI tokens get more expensive.", "This cycle, each agent action costs 2 tokens."]
  },
  cycles: ["The first site", "First visitors and first update", "PIX speeds up", "The demo, in front of the town council", "Entrepreneurs' Night"]
};

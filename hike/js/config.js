/* ------------------------------------------------------------------
   EVERYTHING YOU'LL WANT TO EDIT LIVES IN THIS FILE.
   Save it, refresh the page, done.
------------------------------------------------------------------- */
window.HIKE = {
  // Password. Upper/lower case is ignored.
  // NOTE: this only hides the page. Anyone who views the source can read it.
  password: "OlielovesShirley",
  passwordHint: "For her eyes only",

  title: "Hike up a Mountain of Us",

  // Put pictures in hike/photos/ and list them here (3 to 5 looks best).
  // A missing file shows a placeholder frame.
  photos: [
    { src: "photos/1.jpg", caption: "Us" },
    { src: "photos/2.jpg", caption: "us again" },
    { src: "photos/3.jpg", caption: "still us" },
  ],

  // The pixel character. src: "" uses the default hiker.
  // One row of equal-size frames facing RIGHT: standing first, then the walking frames.
  // Just one still picture? Set walkFrames to 0 and it will bob along as it walks.
  character: {
    src: "sprites/shirley.png",
    summitSrc: "sprites/shirley-winter.png", // worn at the top: cream scarf + grey mittens. Same frame layout.
    frameWidth: 44,     // size of ONE frame in the file, in pixels
    frameHeight: 72,
    displayHeight: 36,  // how tall to draw it in the game. Sharpest at half of frameHeight.
    walkFrames: 4,      // walking frames only, not counting the standing one
    framesPerSecond: 8,
  },

  walkSpeed: 85, // bigger = faster

  // place:   name shown at the top
  // text:    line shown when you arrive
  // trail:   line shown while walking from here to the NEXT stop
  // button:  label over the gift (leave out for no gift)
  // mustFinish: true = can't go forward until the gift is finished
  stages: [
    { id: "annarbor", place: "Ann Arbor", text: "Algonquin Units 5 and 6",
      trail: "One foot in front of the other…" },
    { id: "temple", place: "The Love Temple", text: "Yue Lao, [TODO: ADD MORE] ",
      button: "Take the paper", trail: "Talking starts!" },
    { id: "newyork", place: "New York", text: "Almost didn't happen...",
      button: "Open the gift", trail: "Pretty flowers for my pretty girl" },
    { id: "philly", place: "Philly", text: "Another gift. This one has a question inside.",
      button: "Open the gift", mustFinish: true, trail: "Cali time" },
    { id: "sf", place: "San Francisco", text: "[TODO: add with something that happens in sf]",
      button: "Open the gift", trail: "Almost at the top…" },
    { id: "summit", place: "The Top", text: "Suprise! ",
      button: "Open the gift" },
  ],

  temple: {
    question: "What is your type?",
    placeholder: "Write it here…",
    submit: "Offer it to Yue Lao",
    done: "Yue Lao has your wish. He's looking into it.",
  },

  bouquet: { caption: "The first flowers I ever got you" },

  question: {
    ask: "Will you be my girlfriend?",
    yes: "Yes",
    no: "No",
    after: "Yipieeee!",
  },

  // TBD: San Francisco's surprise. Placeholder for now.
  sf: { title: "SF letter", text: "[TODO: write smthing/pictures/etc, edit js/config.js]" },

  // The club in San Francisco. She walks in, dances, and leaves with the exit button.
  rave: {
    button: "Go inside",
    place: "The Rave",
    text: "Lasers. Just lasers.",
    exit: "Exit",
    dancer: "sprites/shirley-dance.png", // 4 dancing frames, same frame size as the character
    beatsPerMinute: 124,
    // Song: the part after "v=" in a YouTube link. "" = no music. Plays only while she's inside.
    youtube: "L2OR9XoFFWw", // Gryffin & ILLENIUM - Feel Good ft. Daya (official audio)
    startAt: 0,             // seconds into the song
  },

  letter: {
    front: "For you",
    greeting: "To My gorgeous gorgeous girl,",
    // Each string is one paragraph.
    body: [
      "[Letter goes here Edit in js/config.js.]",
      "temp",
    ],
    signoff: "Love, Olie",
  },
};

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

  // Waiting at the top, jumping up and down. src: "" = nobody there.
  // One row of frames: the whole jump (knees bend for the first 30%, then in the air).
  cheerer: {
    src: "sprites/olie.png",
    frames: 10,        // jump frames
    frameWidth: 80,
    frameHeight: 88,
    displayHeight: 44, // sharpest at half of frameHeight. Shirley is 36.
    jumpHeight: 9,     // how far off the ground
    jumpEvery: 0.8,    // seconds per jump
    // Click him and they hug. Same frame size and height as above. hug: "" = no hug.
    hug: "sprites/hug.png",
    hugFrames: 4,
    hugSeconds: 5,
    hugText: "Hug!",   // line shown while they hug
  },

  walkSpeed: 65, // bigger = faster

  // place:   name shown at the top
  // text:    line shown when you arrive
  // trail:   line shown while walking from here to the NEXT stop
  // button:  label over the gift (leave out for no gift)
  // mustFinish: true = can't go forward until the gift is finished
  stages: [
    { id: "annarbor", place: "Ann Arbor", text: "Algonquin Units 5 and 6",
      trail: "Walking…" },
    { id: "temple", place: "The Love Temple", text: "Yue Lao, [TODO: ADD MORE] ",
      button: "Take the paper", trail: "Talking starts!" },
    { id: "newyork", place: "New York", text: "Almost didn't happen...",
      button: "Open the gift", trail: "Pretty flowers for my pretty girl" },
    { id: "philly", place: "Philly", text: "Open up!",
      button: "Open the gift", mustFinish: true, trail: "Cali time" },
    { id: "sf", place: "San Francisco", text: "[TODO: add with something that happens in sf]",
      button: "Open the gift", trail: "Almost at the top…" },
    { id: "summit", place: "The Top", text: "Suprise! ",
      button: "Open the gift" },
  ],

  // Hidden music. Put the song files in hike/audio/ with these names.
  // startAt / endAt: seconds into the song. It loops between them (leave endAt out to play to the end).
  music: {
    // Jay Chou - I Do. Starts on arriving at "from", pauses in the rave, then carries on.
    trail: { src: "audio/i-do.mp3", from: "newyork", startAt: 0, volume: 0.7 },
    // ILLENIUM - Forever. Only inside the rave. Starts at the first drop (1:07). The second drop is at 131.
    rave: { src: "audio/forever.m4a", startAt: 62, volume: 0.8 },
  },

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
    text: "News years kisses",
    exit: "Exit",
    dancer: "sprites/shirley-dance.png", // 4 dancing frames, same frame size as the character
    beatsPerMinute: 150, // matches Forever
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

// All the work on the site lives in this file. The order here is the order on the page: his six most important projects first, then the ones that support them.
// id      = short name used in the link (site/#bling-bags)
// cats    = which filters show it; "selected" puts it on the front page
// reel    = it has a short film with sound: reels/<id>.mp4, and its picture reels/<id>.jpg
//           (projects without one play their photos instead, one camera click per photo)
// cover   = cover picture, for projects without a reel
// r       = width / height of the picture on the page
// hero    = plays on the film strip at the top
// videos  = [label, name] plays films/<name>.mp4
//           [label, name, Drive file id] is still only on Drive (for a project with `cut`, just its whole film is)
// year, credit = shown under the title when they are known
// cut     = the film on the site is a short cut of this length; whole = length of the whole film, films/<id>-full.mp4 or on Drive
// music   = the credit for music that is not his own, shown under the project
// stills  = pictures: photos/<name>.webp, and photos/<name>-s.webp for small sizes
window.FILTERS = [
  ['selected', 'Selected'],
  ['ads', 'Advertising'],
  ['film', 'TV and film'],
  ['concerts', 'Concerts'],
  ['interviews', 'Interviews'],
  ['events', 'Events'],
  ['people', 'Street and portraits'],
  ['all', 'Everything'],
];

window.WORK = [
  {
    id: 'bling-bags', title: 'Bling Bags', kind: 'Fashion commercial', cats: ['selected', 'ads'],
    reel: true, r: 2.39, hero: true,
    text: 'A handbag commercial built from desert rock, open sky and one round mirror.',
    videos: [['Commercial', 'bling-bags']],
    stills: ['bling-bags-01', 'bling-bags-02', 'bling-bags-03', 'bling-bags-04', 'bling-bags-05', 'bling-bags-06', 'bling-bags-07', 'bling-bags-08', 'bling-bags-09', 'bling-bags-10', 'bling-bags-11', 'bling-bags-12'],
  },
  {
    id: 'tazkaret-atr', title: 'Tazkaret Atr', kind: 'Train Ticket, TV programme', cats: ['selected', 'film'],
    reel: true, r: 2, hero: true,
    year: 2024, credit: 'Director of photography and presenter',
    text: 'Egypt has 27 governorates, and every week the programme takes the train to one of them. This stop is Port Said: the ferry, the old canal houses, the fishermen’s nets and the salt hills, cut to music the team played itself.',
    cut: '0:38', whole: '9:34', videos: [['Programme', 'tazkaret-atr']],
  },
  {
    id: 'hanser', title: 'Hanser', kind: 'Beauty commercial', cats: ['selected', 'ads'],
    reel: true, r: 1.78, hero: true,
    text: 'Skin, hair and window light, filmed close enough to feel.', videos: [['Commercial', 'hanser']],
  },
  {
    id: 'li-tso', title: 'Li-tso', kind: 'Short film', cats: ['selected', 'film'],
    reel: true, r: 1.9, hero: true,
    credit: 'Sound engineer and assistant director of photography',
    text: 'The full title is Li-tso, The Power of Wisdom.',
    cut: '0:33', whole: '8:37', videos: [['Film', 'li-tso']],
  },
  {
    id: 'nesworld', title: 'Nesworld', kind: 'Streetwear film', cats: ['selected', 'ads'],
    reel: true, r: 1.78, hero: true,
    text: 'Three looks, one white studio and one hard cut to red.',
    videos: [['Film', 'nesworld']],
  },
  {
    id: 'al-darb-al-ahmar', title: 'Al Darb Al Ahmar', kind: 'Street photography, Sony event', cats: ['selected', 'people'],
    reel: true, r: 1.78, hero: true,
    text: 'A day of street photography in old Cairo with Sony. The film is made of the photographs alone: the camera walks through each one.',
    music: 'Music: “Mystery Bazaar” and “Tabuk” by Kevin MacLeod (incompetech.com), CC BY 4.0, shortened.',
    videos: [['The film', 'al-darb-al-ahmar']],
    stills: ['al-darb-al-ahmar-20', 'al-darb-al-ahmar-01', 'al-darb-al-ahmar-21', 'al-darb-al-ahmar-03', 'al-darb-al-ahmar-23', 'al-darb-al-ahmar-04', 'al-darb-al-ahmar-22', 'al-darb-al-ahmar-05', 'al-darb-al-ahmar-25', 'al-darb-al-ahmar-27', 'al-darb-al-ahmar-02', 'al-darb-al-ahmar-26', 'al-darb-al-ahmar-08', 'al-darb-al-ahmar-24', 'al-darb-al-ahmar-29', 'al-darb-al-ahmar-06', 'al-darb-al-ahmar-32', 'al-darb-al-ahmar-28', 'al-darb-al-ahmar-10', 'al-darb-al-ahmar-30', 'al-darb-al-ahmar-33', 'al-darb-al-ahmar-09', 'al-darb-al-ahmar-34', 'al-darb-al-ahmar-35', 'al-darb-al-ahmar-31', 'al-darb-al-ahmar-11', 'al-darb-al-ahmar-12', 'al-darb-al-ahmar-07'],
  },
  {
    id: 'evolve-crossfit', title: 'Evolve CrossFit', kind: 'Sports commercial', cats: ['selected', 'ads'],
    reel: true, r: 1.78, hero: true,
    year: 2023, credit: 'One-man crew: camera, photography and edit',
    text: 'Heat, weight and breath: a commercial, a coaches’ film and competition coverage for the gym.',
    videos: [['Commercial', 'evolve-crossfit'], ['Coaches', 'evolve-crossfit--coaches'], ['Competition', 'evolve-crossfit--competition']],
    stills: ['evolve-crossfit-01', 'evolve-crossfit-02', 'evolve-crossfit-03', 'evolve-crossfit-04', 'evolve-crossfit-05', 'evolve-crossfit-06'],
  },
  {
    id: 'company-days', title: 'Corporate events', kind: 'Event films for MetLife, Amazon and more', cats: ['selected', 'events'],
    reel: true, r: 1.78, hero: true,
    text: 'Corporate events cut like music videos. Eight films for MetLife, Amazon, Akam, Abou Ghaly and Capital Group.',
    videos: [['MetLife, Simsimaya', 'company-days'], ['Amazon, Nachos day', 'company-days--amazon-nachos-day'], ['Akam', 'company-days--akam'], ['Abou Ghaly', 'company-days--abou-ghaly'], ['MetLife carnival', 'company-days--metlife-carnival'], ['Halloween', 'company-days--halloween'], ['MetLife, Back to the 80’s', 'company-days--metlife-back-to-the-80s'], ['Capital Group', 'company-days--capital-group']],
  },
  {
    id: 'alt-attack', title: 'Alt-attack', kind: 'Concert film', cats: ['selected', 'concerts'],
    reel: true, r: 1.78, hero: true,
    text: 'One festival night, from the front row to high above the crowd.', videos: [['Film', 'alt-attack']],
  },
  {
    id: 'geekay-zowie', title: 'Geekay Esports × Zowie', kind: 'Branded interviews', cats: ['selected', 'interviews', 'ads'],
    reel: true, r: 1.78, hero: true,
    text: 'Two esports players, Sandra and Shalaby, on the screens they play on and in the colours of the game.',
    videos: [['Both players', 'geekay-zowie'], ['Sandra', 'geekay-zowie-full'], ['Shalaby', 'geekay-zowie--shalaby']],
  },
  {
    id: 'rap-or-die', title: 'Rap or Die', kind: 'Rap battle promo, El Rab3', cats: ['selected', 'concerts'],
    reel: true, r: 1.78, hero: true,
    text: 'No stage and no distance. The camera stands inside the circle.',
    videos: [['Promo', 'rap-or-die']],
  },
  {
    id: 'jason-beckett', title: 'Jason Beckett', kind: 'The Law magazine, interview', cats: ['selected', 'interviews', 'film'],
    reel: true, r: 1.78,
    text: 'An interview with the associate professor of law, shot like a portrait.',
    cut: '0:56', whole: '2:26', videos: [['Interview', 'jason-beckett']],
  },
  {
    id: 'vekom', title: 'Vekom', kind: 'Streetwear campaign', cats: ['selected', 'ads', 'people'],
    cover: 'vekom-02', r: 0.8,
    text: 'Streetwear against an empty shoreline.',
    stills: ['vekom-01', 'vekom-02', 'vekom-03'],
  },
  {
    id: 'hawas', title: 'Hawas', kind: 'Concert photography', cats: ['selected', 'concerts'],
    cover: 'hawas-02', r: 1.5, year: 2022,
    text: 'The band, the oud and the front row.',
    stills: ['hawas-01', 'hawas-02', 'hawas-03', 'hawas-04', 'hawas-05', 'hawas-06', 'hawas-07'],
  },
  {
    id: 'sham-el-nessim', title: 'Sham El-Nessim', kind: 'Food commercial, Guzturk', cats: ['ads'],
    reel: true, r: 0.8,
    text: 'A holiday table seen from above, made for vertical screens.',
    videos: [['Commercial', 'sham-el-nessim']],
  },
  {
    id: 'darb-1718', title: 'Darb 1718', kind: 'Live rap', cats: ['concerts'],
    reel: true, r: 1.78,
    text: 'A Rap or Die night at Darb 1718, shot from inside the crowd.',
    videos: [['Darb 1718', 'darb-1718']],
    stills: ['darb-1718-01', 'darb-1718-02', 'darb-1718-03', 'darb-1718-04', 'darb-1718-05', 'darb-1718-06', 'darb-1718-07', 'darb-1718-08', 'darb-1718-09', 'darb-1718-10'],
  },
  {
    id: 'hip-hop-flame', title: 'Hip-hop Flame', kind: 'Concert photography', cats: ['concerts'],
    cover: 'hip-hop-flame-01', r: 1.5, year: 2020,
    text: 'Flash, zoom and a crowd close enough to touch.',
    stills: ['hip-hop-flame-01', 'hip-hop-flame-02', 'hip-hop-flame-03', 'hip-hop-flame-04', 'hip-hop-flame-05'],
  },
  {
    id: 'el-darwish', title: 'El-Darwish', kind: 'Leather goods campaign', cats: ['ads'],
    cover: 'el-darwish-01', r: 0.85,
    text: 'Leather bags on the Nile and in the desert.',
    stills: ['el-darwish-01', 'el-darwish-02', 'el-darwish-03', 'el-darwish-04'],
  },
  {
    id: 'xtreme-land', title: 'Xtreme Land', kind: 'Commercial and campaign stills', cats: ['ads'],
    reel: true, r: 0.8,
    text: 'Neon, speed and a ball in the air: reels and campaign pictures for the arcade.',
    videos: [['Reel 1', 'xtreme-land'], ['Reel 2', 'xtreme-land--reel-2']],
    stills: ['xtreme-land-01', 'xtreme-land-02', 'xtreme-land-03', 'xtreme-land-04'],
  },
  {
    id: 'snow-city', title: 'Snow City Egypt', kind: 'Launch film and reels', cats: ['ads'],
    reel: true, r: 0.8,
    text: 'Social reels and a launch film for an indoor snow park.',
    videos: [['Reel 1', 'snow-city--reel-3'], ['Reel 2', 'snow-city--reel-1'], ['Reel 3', 'snow-city--reel-5'], ['Reel 4', 'snow-city--reel-4'], ['Reel 5', 'snow-city--reel-2'], ['Launch film', 'snow-city']],
  },
  {
    id: 'urban-beats', title: 'Urban Beats', kind: 'Concert photography', cats: ['concerts'],
    cover: 'urban-beats-04', r: 0.8, year: 2021,
    text: 'On stage and from below.',
    stills: ['urban-beats-01', 'urban-beats-02', 'urban-beats-03', 'urban-beats-04'],
  },
  {
    id: 'ali-el-helbawy', title: 'Ali El-Helbawy', kind: 'Concert photography', cats: ['concerts'],
    cover: 'ali-el-helbawy-01', r: 1.5, year: 2021,
    text: 'A singer and a band under yellow light.',
    stills: ['ali-el-helbawy-01', 'ali-el-helbawy-02', 'ali-el-helbawy-03', 'ali-el-helbawy-04', 'ali-el-helbawy-05', 'ali-el-helbawy-06'],
  },
  {
    id: 'wonderland', title: 'Wonderland', kind: 'Festival photography', cats: ['concerts'],
    cover: 'wonderland-04', r: 1.5,
    text: 'A music festival, from the lights to the faces.',
    stills: ['wonderland-01', 'wonderland-02', 'wonderland-03', 'wonderland-04', 'wonderland-05', 'wonderland-06'],
  },
  {
    id: 'edumarket', title: 'Education campaigns', kind: 'Edumarket, Joy & Learn, Shahbandar and Manar Eleslam', cats: ['selected', 'ads', 'interviews'],
    reel: true, r: 0.8,
    text: 'Every one of them opens with a question. Hiring, franchise and school campaigns, and a podcast, cut into one reel.',
    videos: [['The reel', 'edumarket'], ['Zayed and October', 'edumarket--campaign'], ['Joy & Learn', 'edumarket--joy-and-learn'], ['Manar Eleslam', 'edumarket--manar-eleslam'], ['Shahbandar', 'edumarket--shahbandar'], ['Podcast', 'edumarket--podcast-2']],
  },
  {
    id: 'events', title: 'Event reel', kind: 'Event coverage', cats: ['events'],
    reel: true, r: 1.78,
    text: 'One day, from the closed gate to the group photo. It starts on a drum circle recorded at the MetLife day, then the orchestra takes over the beat.',
    music: 'Music: the MetLife drum circle, and “Legionnaire” and “Simulacra” by Scott Buckley (scottbuckley.com.au), CC BY 4.0, shortened.',
    videos: [['Event reel', 'events']],
  },
  {
    id: 'flag-summit', title: 'Flag Summit', kind: 'Event films', cats: ['events'],
    reel: true, r: 1.78,
    text: 'Promos, reels, interviews and stills from one summit.',
    videos: [['Promo', 'flag-summit'], ['Promo 2', 'flag-summit--promo-2'], ['Reel 1', 'flag-summit--reel'], ['Reel 2', 'flag-summit--reel-2'], ['Interview', 'flag-summit--interview', '1MvS5bVQD2Ho0qIICFu4ClhfvsjResXMj'], ['Talks', 'flag-summit--talks', '1Ii1R7lkbHUkOVoE_moRPXrE8zFOh0772']],
    stills: ['flag-summit-01', 'flag-summit-02', 'flag-summit-03', 'flag-summit-04'],
  },
  {
    id: 'career-day', title: 'Annual Career Day', kind: 'Event film', cats: ['events'],
    reel: true, r: 2.09, year: 2023,
    text: 'The Law’s annual career day, from the main hall to the last certificate.',
    cut: '0:36', whole: '1:36', videos: [['Film', 'career-day'], ['Review', 'career-day--review']],
  },
  {
    id: 'tedx-youth', title: 'TEDxYouth', kind: 'Stage photography', cats: ['events'],
    cover: 'tedx-youth-02', r: 1.33, year: 2022,
    text: 'Speakers and team at TEDxYouth @ Tabary El Hegaz.',
    stills: ['tedx-youth-01', 'tedx-youth-02', 'tedx-youth-03', 'tedx-youth-04', 'tedx-youth-05', 'tedx-youth-06'],
  },
  {
    id: 'natural', title: 'Natural', kind: 'Portrait session', cats: ['people'],
    cover: 'natural-02', r: 0.8,
    text: 'Portraits in open shade and hard sun.',
    stills: ['natural-01', 'natural-02', 'natural-03', 'natural-04', 'natural-05', 'natural-06'],
  },
];

// The button on the first screen. It is not one of the projects.
window.SHOWREEL = { id: 'showreel', title: 'Showreel', kind: 'Commercials, film, TV, street and live events in 59 seconds', reel: true, r: 2.39, text: 'On the short film Li-tso I was the sound engineer and assistant director of photography.', music: 'Music: “Convergence” by Scott Buckley (scottbuckley.com.au), CC BY 4.0, shortened. The voices are from Li-tso and Tazkaret Atr.', cats: [], videos: [['Showreel', 'showreel']] };

// The Events section. HALLS = the row of covers: [project, which of its videos opens, name, what it was, moving cover reels/<name>.mp4 or a picture]
window.HALLS = [
  ['flag-summit', 0, 'Flag Summit', 'Stage, round tables and interviews', 'flag-summit'],
  ['career-day', 0, 'The Law', 'Annual career day', 'career-day'],
  ['company-days', 0, 'MetLife', 'Drums and semsemiya', 'company-days'],
  ['company-days', 1, 'Amazon', 'Nachos day', 'company-days--amazon-nachos-day'],
  ['company-days', 2, 'Akam', 'A traditional feteer day', 'company-days--akam'],
  ['tedx-youth', 0, 'TEDxYouth', 'Speakers on stage', 'tedx-youth'],
];
// HANDED = what an event can be turned into, each with the real one to open: [name, line, project, video]
window.HANDED = [
  ['A promo', 'Something to post before the day.', 'flag-summit', 0],
  ['The highlights film', 'The whole day in a minute or two.', 'company-days', 0],
  ['Vertical reels', 'Made for phones, not cropped for them.', 'company-days', 4],
  ['Guest interviews', 'What people say while they are still in the room.', 'career-day', 1],
  ['The full talks', 'The speakers on stage, recorded for later.', 'flag-summit', 5],
  ['The photographs', 'Stage, crowd, sponsors and the group shot.', 'tedx-youth', 0],
];

// The contact sheet: two strips of landscape frames. `mark` = circled in red.
window.SHEET = [
  [
    ['al-darb-al-ahmar-13', 'Minaret against clouds'],
    ['al-darb-al-ahmar-01', 'Two men talking on a bench', 'mark'],
    ['al-darb-al-ahmar-14', 'Looking up into a dome'],
    ['al-darb-al-ahmar-08', 'A courtyard from below, black and white'],
    ['al-darb-al-ahmar-15', 'Mosque courtyard arches'],
    ['al-darb-al-ahmar-06', 'A man alone in a courtyard'],
  ],
  [
    ['al-darb-al-ahmar-16', 'Façades, black and white'],
    ['al-darb-al-ahmar-12', 'A cook seen through shelves'],
    ['al-darb-al-ahmar-17', 'Bab Zuweila towers'],
    ['al-darb-al-ahmar-04', 'A lit lantern in a stone vault', 'mark'],
    ['al-darb-al-ahmar-18', 'A street cart at work'],
    ['al-darb-al-ahmar-19', 'A dome over stone walls'],
  ],
];
window.PRINTS = [
  ['al-darb-al-ahmar-20', 'Two boys walking through a stone arch'],
  ['al-darb-al-ahmar-21', 'A boy with a crate of bread on his head'],
  ['al-darb-al-ahmar-22', 'Light climbing a wall up to a dome'],
  ['al-darb-al-ahmar-03', 'An old man in a covered market'],
];

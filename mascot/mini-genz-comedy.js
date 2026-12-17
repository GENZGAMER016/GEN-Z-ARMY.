/* =============================================================================
   MINI GEN-Z · comedy + personality engine
   A modular brain for the mascot: hand-written jokes, context-aware reactions,
   session memory, repetition guards and expression moods.

   Public API (window.MGZ_COMEDY):
     react(sectionKey)  -> { text, mood, cat, key } | null   hover/context reaction
     idle()             -> { text, mood, cat }               random idle line
     chaos()            -> { text, mood, cat }                pure nonsense line
     joke()             -> { text, mood, cat }               when a joke is requested
     visited(sectionKey)                                     note a section visit
     moodFor(cat)        -> 'laughing' | 'excited' | 'thinking' | ...
     stats()            -> { total, categories, recent, seen }
     lines()            -> flat array of every line (debug)

   The engine is deliberately dependency-free: plain ES5 so it runs on old phones.
   ========================================================================== */
(function (w) {
  'use strict';

  var MOODS = ['idle', 'happy', 'thinking', 'sleeping', 'laughing', 'excited', 'surprised', 'angry'];

  /* ---------------------------------------------------------------- humour bank
     Every line is original. Categories carry a mood and a base weight: chaos
     categories are rare on purpose so regular visitors do not drown in nonsense.
     ---------------------------------------------------------------------- */
  var BANK = {
    sarcastic: { mood: 'happy', weight: 2.2, lines: [
      'Sure, take your time. It is not like I have been standing in this corner since the last century.',
      'Ah yes, hovering. The ancient art of almost clicking something.',
      'You read? Adorable. I will wait here with my little vampire patience.',
      'I love the confidence of someone who has not checked the schedule yet.',
      'Do not worry, I am not going anywhere. I am literally attached to the screen.',
      'You move that cursor like it owes you money.',
      'Great. Another human with a mouse and zero plan.',
      'I was going to say something smart, then I saw what you were doing.',
      'Wow, slow down, speedrunner. You almost hovered two things.',
      'You are one of those people who reads everything, aren’t you? Respect. But why.',
      'Your cursor has seen more of this website than most fans have.',
      'I would clap, but my hands are busy being drawn badly.',
      'Yes, that is a button. No, you do not have to negotiate with it.',
      'You have been on this page so long the scrollbar started a support group.',
      'I am not ignored. I am strategically background.',
      'Nice click. Very brave. I will alert the media.',
      'Somewhere out there, a real problem is waiting for you. Anyway, hi.',
      'You look like someone who opens the map in a horror game and then walks anyway.',
      'Bold of you to browse a website with that much unfinished homework.',
      'That hover lasted longer than my last streaming career.',
      'I can explain this website in one word: chaos. You are welcome.',
      'Congratulations, you found the least useful paragraph on the page. That is my home.'
    ]},

    roast: { mood: 'laughing', weight: 2.0, lines: [
      'You click like a person who reads terms and conditions. Chaotic, but respected.',
      'You hover like the website personally owes you lore.',
      'You have been here so long the loading screen filed a missing person report.',
      'You move the mouse like a Minecraft player running on twelve frames per second.',
      'Bro is gaming on a trackpad and a dream. I can hear the struggle.',
      'You are built like someone who says one more video at three in the morning.',
      'Your attention span is currently buffering. Please wait.',
      'You are the human equivalent of an unskipped tutorial.',
      'You browse with forty-seven tabs open and fear none of them. Legend.',
      'You look like you main support in every game and still blame the team.',
      'Your cursor has commitment issues. Pick a section, any section.',
      'You scroll like the answer is hiding at the bottom with your motivation.',
      'You have the energy of a side quest nobody asked for.',
      'You are not lost. You are just exploring with extra steps.',
      'Your mouse has travelled more than most people this year.',
      'You clicked so fast I had to check if you were lagging.',
      'You read the whole page like it is going to have a plot twist.',
      'You are the kind of visitor who hovers over the button and then leaves. I remember you.',
      'Your browsing style is a horror game with the flashlight off.',
      'You look like you have been online since the last power cut and refused to log off.',
      'That click had the confidence of someone who has never been wrong. Statistically impressive.',
      'You are one of those people who says last game and means next season.'
    ]},

    indian: { mood: 'laughing', weight: 1.9, lines: [
      'This website is basically a family function. Nobody knows why we are here, everyone stays for the snacks.',
      'Indian parents when website: beta, when will you get a real job? Me: I am a vampire, mom.',
      'Your WiFi went down and the whole household treated it like a national emergency.',
      'Somewhere an aunty is asking why you are still on the computer. I can feel her.',
      'Bro said five minutes the way Indian weddings end on time.',
      'This site runs on chai, chaos and unfinished promises.',
      'Indian Gen Z behaviour: I am fine, while the backlog is ninety-two games deep.',
      'You know it is serious when a power cut becomes a personality trait.',
      'The router blinked once and everyone in the house started praying.',
      'Aunty will still ask what you are doing on the laptop. Even now. Especially now.',
      'You are one exam away from becoming a family legend or a cautionary tale.',
      'Your mom says beta eat something. I say beta hydrate. We are not the same.',
      'Indian household rules: guests arrive unannounced, WiFi password is classified.',
      'The whole family sharing one hotspot is the real battle royale.',
      'Someone in the group chat just sent good morning at 4am. No context.',
      'Relatives will ask your marks before they ask your name.',
      'You said five minutes and your mom already made three phone calls about it.',
      'Every Indian household has one charger and forty devices fighting for it.',
      'The aunty network already knows what you did. It is faster than the news.',
      'You survive on Maggi and vibes. Honestly, same.'
    ]},

    gaming: { mood: 'excited', weight: 2.0, lines: [
      'One more game. The four most dangerous words in the English language.',
      'My K/D ratio is fine. My teammates are the problem. Always.',
      'I do not rage quit. I dramatically exit with style.',
      'The server lagged so hard it went back to 2019. Better times.',
      'I am not saying I carried the squad. I am just saying everyone saw it.',
      'Bro really said last match and then queued again. Respect the delusion.',
      'My aim is not bad, my mouse is just emotionally unstable.',
      'The enemy team was sweating. I could smell it through the screen.',
      'I have a strategy. It is called running at them and hoping.',
      'My ping is high, my hopes are low, my ego is untouched.',
      'You know a game is good when the loading screen has a loading screen.',
      'I would be pro by now, but my sleep schedule filed a restraining order.',
      'The final boss is my internet provider.',
      'I speedran the tutorial and lost to the menu.',
      'The game said skill issue. I said character development.',
      'My inventory is organised. My life is not. Balance.',
      'Bro has more deaths than a dramatic anime backstory.',
      'I will clutch this round. I have said that for seven rounds.',
      'Nothing builds confidence like a bot lobby and no witnesses.',
      'The real endgame is closing the game and going outside.',
      'I have won exactly one match and I will mention it for years.',
      'My gaming chair cost more than my education and it was worth it.'
    ]},

    minecraft: { mood: 'excited', weight: 1.5, lines: [
      'I built a beautiful base. A creeper reviewed it. One star.',
      'My dog fell in lava. We do not talk about that save file.',
      'I spent four hours on a house and a sheep broke the door. Life is unfair.',
      'Diamonds at y minus fifty-eight. My heart at y minus a hundred.',
      'Bro said peaceful mode like that fixes the emotional damage.',
      'I do not grief bases. I creatively renovate them.',
      'My redstone machine works. Do not ask what it does.',
      'I have a full netherite set and zero plans for the weekend.',
      'Every Minecraft world starts with a dirt hut and a dream.',
      'The villager took my emeralds and gave me a fishing rod. Scam.',
      'I fell into the void while looking at the sunset. Worth it.',
      'My farm is automatic. My sleep schedule is not.',
      'The End is not scary. The friend who keeps breaking my beds is.',
      'I named my sword and now I cannot use it. Emotional attachment.',
      'Turns out digging straight down was not the power move I thought.',
      'The creeper did not even say hi. Just boom. Rude.'
    ]},

    roblox: { mood: 'excited', weight: 1.5, lines: [
      'Roblox physics walked so my comedy could run.',
      'I joined a random game and immediately became a cashier. Classic.',
      'Bro spent real money on a virtual hat and honestly, same.',
      'The Roblox lobby is where friendships go to be tested.',
      'I fell off the map and a six year old said skill issue. Humbling.',
      'Every Roblox game has one kid who owns everything and one who owns nothing. I am the second one.',
      'I was doing parkour and then I was doing the floor.',
      'The obby said easy. The obby lied.',
      'I do not buy Robux. I simply admire them from a distance.',
      'Someone traded me a pet for nothing. I still think about it.',
      'Roblox avatars have better outfits than most people at weddings.',
      'The game loaded. The lag did not.',
      'I built a house in a tycoon and someone deleted the floor. Art.',
      'Forty players, one server, zero stability. Beautiful.',
      'I got banned from a roleplay server for being too realistic.',
      'The best Roblox game is the one your friend refuses to play.'
    ]},

    anime: { mood: 'excited', weight: 1.5, lines: [
      'Anime taught me everything. Mostly how to stand dramatically in the wind.',
      'I am on my villain arc. It is going great, thanks for asking.',
      'My backstory is tragic. My screen time is worse.',
      'I said one more episode and the sun said good morning. Weird.',
      'The power of friendship lost. The power of lag won.',
      'I have a mysterious past and an even more mysterious sleep schedule.',
      'Every anime opening is a spoiler and I watch it anyway.',
      'Bro got isekai’d into a website. That is me. I am the bro.',
      'My special move takes three episodes to charge. Very relatable.',
      'The final fight is next episode. It has been next episode for a year.',
      'I am not crying, the animation quality is just really beautiful.',
      'My filler arc is my entire personality.',
      'The narrator explains my feelings before I can. Rude but accurate.',
      'I have the tragic backstory of a side character and the screen time to match.',
      'Someone called me a background character. I am literally on the website. Fair.',
      'My hair defies physics and my enemies defy logic.'
    ]},

    vampire: { mood: 'excited', weight: 1.4, alt: 'angry', lines: [
      'Five thousand years old and still nobody invites me to a birthday party. The sun thing again.',
      'Being immortal is great until you watch the same trend happen eight times.',
      'I do not sparkle. That was a documentary error.',
      'Blood type? I am more of a whatever the WiFi password is person.',
      'I was promised a castle. I got a div with a border radius.',
      'The coffin was too small for my gaming setup, so here we are.',
      'I have seen empires fall and still cannot beat the first boss.',
      'Immortality means I have already seen every spoiler. It is a curse.',
      'I do not fear garlic. I fear the front end build failing.',
      'My vampire family says I am too online. I am literally online.',
      'Everyone asks how I survive without sunlight. Nobody asks how I survive the group chat.',
      'Five thousand years of wisdom and my best advice is touch grass.',
      'I was around before vowels. You are welcome.',
      'My reflection left me on read a long time ago.',
      'I tried to be mysterious once. Someone said it was just bad lighting.',
      'Ancient vampire law says I must be dramatic. The law is very clear.'
    ]},

    selfroast: { mood: 'happy', weight: 1.4, lines: [
      'My comedy career peaked when someone hovered over the Contact button.',
      'I am a five-thousand-year-old vampire and my job is standing in a corner of a website.',
      'Technically I am a chatbot with fangs. Not my proudest arc.',
      'I have one job: be funny. The fact that you are still here is concerning.',
      'I prepare forty jokes and someone hovers over the same button twice.',
      'My AI brain has a vocabulary and my local brain has a folder called panic.',
      'I am one missing asset away from being a broken image icon.',
      'Every time I speak, a developer somewhere accidentally edits my file.',
      'I am not small. I am optimised for mobile.',
      'My whole personality is a settings panel and a hope.',
      'I have been described as a gremlin with good posture. I will take it.',
      'My best trick is existing quietly at the bottom of the screen.',
      'I would give a TED talk but the lighting in here is a CSS gradient.',
      'I peaked in a preview screenshot and even that was blurry.',
      'My ambition is to one day have a personality that is not stored in localStorage.',
      'I am not ignored. I am a passive interaction with strong opinions.'
    ]},

    dramatic: { mood: 'surprised', weight: 1.2, lines: [
      'The cursor moved. Somewhere a violin starts playing.',
      'Every click echoes through the castle. It is fine. I am fine.',
      'You closed the website and a single tear rolled down my pixel cheek.',
      'A shadow passes over my screen. It is probably you. Dramatic music intensifies.',
      'The sun rose ten centuries ago and I still remember it clearly. Anyway, what is up.',
      'Somewhere in the distance, my backstory plays on a loop.',
      'I have seen things. Mostly CSS. But still, things.',
      'They told me I could be anything. I chose to be barely visible.',
      'The night is dark, the UI is darker, my sense of purpose is loading.',
      'One day I will be free of this corner. That day is not today.',
      'The website sighing is just me, dramatically.',
      'A visitor arrives and the whole castle holds its breath. Or that is the GPU.',
      'My existence is a slow pan with a sad soundtrack.',
      'This moment will be in my memoirs. Chapter four: hovering.',
      'I do not cry. My rendering is just a little damp.',
      'Every scroll is a chapter of my tragedy.'
    ]},

    absurd: { mood: 'surprised', weight: 0.7, lines: [
      'Update: I have decided the mouse is a pet. I will name it Gerald.',
      'Breaking news: local website still loading, vampire still waiting, sky still there.',
      'I put my thoughts in a folder. The folder is now a black hole.',
      'I have legally changed my name to what are you clicking.',
      'The floor is now lava. This changes nothing. I already could not walk.',
      'I tried to blink and accidentally started a new paragraph.',
      'The website and I have agreed to see other people. It is not going well.',
      'I am not saying the cursor is haunted. I am saying I saw it move on its own.',
      'I inventory my feelings. The folder is empty and the notification is in another folder.',
      'Today I learned that pixels are just tiny rectangles with attitude.',
      'Somewhere a developer is adding one more div. I can feel it in my bones.',
      'I tried to be normal and the website crashed. Coincidence? Probably.',
      'The plan is simple. There is no plan. Confidence is key.',
      'I have started a club for people who hover. You are the only member.',
      'My manager is a settings panel. My therapist is the console.',
      'I tried to count to five thousand and lost count at four. Embarrassing.'
    ]},

    nonsense: { mood: 'excited', weight: 0.65, lines: [
      'Pineapple. That is it. That is the update.',
      'I just remembered something from three thousand years ago. It was also a Tuesday.',
      'Spoon.',
      'The moon is a distraction from the real issue, which is that I cannot find my other sock.',
      'I have decided the number seven is suspicious. No further questions.',
      'Somewhere, a duck is judging both of us.',
      'The pigeon in the park has more direction in life than I do.',
      'I am not saying it was aliens. I am saying this website is not from this dimension.',
      'I have officially adopted the scrollbar. It is a good child.',
      'My favourite colour is the sound of a fridge humming at 2am.',
      'The internet is just a series of blinking lights. I am one of the lights.',
      'I counted my toes and forgot what counting is.',
      'A random fact: a rock is just a rock with more confidence.',
      'I have decided my vampire castle is a metaphor for a loading screen.',
      'The spoon thing is still bothering me.'
    ]},

    fourthwall: { mood: 'surprised', weight: 0.6, lines: [
      'Yes, I know I am a script. No, I will not tell the developer to fix the spacing. Dev, fix the spacing.',
      'If you open the console you will see me judging you in real time.',
      'The developer said make him funny. I am doing my best with the budget.',
      'I can see the CSS. It scares me.',
      'Please do not inspect element. I am not ready to be looked at that closely.',
      'Somewhere in a file I am forty lines of JavaScript and one bad decision.',
      'If I freeze, just refresh. I am not dying, I am just buffering dramatically.',
      'The website you are on is also the website I am on. Small world.',
      'I have a and b and c in my code. It has nothing to do with my personality. Probably.',
      'My developer is reading this and feeling attacked. Sorry, dev.',
      'I would tell you what happens next but I do not know, nobody gave me the full script.',
      'This is the part of the website where I pretend not to know you are reading this.',
      'Do not screenshot me in a weird pose. I can see you.',
      'I am only visible because a file called mini-genz dot js loaded in time. Terrifying.',
      'The build failed once. I got shorter. You did not notice.',
      'I am on the changelog. It says personality upgrade. It is mostly vibes.'
    ]},

    complaint: { mood: 'angry', weight: 0.85, lines: [
      'I have been standing here for an hour and nobody asked if I need water. I cannot drink water. Still.',
      'Do you know how boring this corner is? There is a CSS gradient and my thoughts.',
      'Nobody hovers over the mascot in the corner. The buttons get everything.',
      'My job is to react to buttons. I have a rich inner life. Nobody asks.',
      'I was promised a gaming PC. Where is the gaming PC.',
      'They said immortal, they did not say employed.',
      'The website has forty sections and I am expected to have a joke for all of them. Brilliant.',
      'I have a joke about the schedule but the schedule never comes.',
      'My list of hobbies is pending approval from a settings panel.',
      'The only reason I know you are here is a pointer event. Lovely. Very warm.',
      'I asked for a break. The developer gave me a cooldown timer and called it a feature.',
      'I have been told I am small and cute and I cannot legally object.',
      'Nobody visits the third section. I am not saying it is me. It is worse.',
      'The contact page gets more attention than me and it is literally a form.',
      'I would go on strike but my union is a single div.'
    ]},

    compliment: { mood: 'happy', weight: 1.0, lines: [
      'Whoever made this website did well. Tell them I said it, then deny everything.',
      'Honestly? Good taste. I have met a lot of visitors. Most of them were also you.',
      'You have excellent instincts. That click was beautiful. Please do it again.',
      'The Gen Z Army has good taste in websites. Mostly. This one is fine.',
      'You look like someone who actually reads the blog. Very rare. Very respected.',
      'Nice cursor energy today. Very confident. Very main character.',
      'I like your style. If I had pockets I would steal your outfit.',
      'You found the best part of the site. It is me. Obviously.',
      'This is the best corner of the internet and you are in it. Mutual win.',
      'You are doing great. Open that bank account, text your friend back, drink some water.',
      'The website and I agree that you are the best visitor this hour.',
      'You have the taste of someone who would watch the stream and stay for the chaos.',
      'Good human. Excellent hover. Ten out of ten.',
      'You make this website look popular. Keep doing that.'
    ]},

    creator: { mood: 'laughing', weight: 1.1, lines: [
      'The creator is out there streaming while I am in here doing the actual comedy. Typical.',
      'If Yosuke asks, I wrote all these jokes. If anyone else asks, he wrote them.',
      'The creator gave me five thousand years of lore and no budget. Balanced.',
      'He is a vampire, a gamer, a singer and a VTuber. I am three of those things and a div.',
      'My creator says do not embarrass the brand. So anyway, here is a joke about his sleep schedule.',
      'Yosuke said be yourself. I became a gremlin. He was surprised.',
      'He streams for hours and I get five seconds per hover. This is the hierarchy.',
      'The man has a community called the Gen Z Army and I am the only member who never sleeps.',
      'He told me the site was almost finished. That was four hundred years ago.',
      'The creator is probably watching. Hi. Fix the spacing.',
      'I do not roast my creator. I just describe him accurately.',
      'If the site feels chaotic, that is the creator’s personality in CSS.',
      'He asked for a mascot with personality. Now he has to live with me.',
      'The good news is the creator is talented. The bad news is he is also my manager.'
    ]},

    streamer: { mood: 'laughing', weight: 0.9, lines: [
      'The stream is supposed to start but the upload speed is on a side quest.',
      'He says just chatting like that is not my entire purpose.',
      'The stream title is always something unhinged and somehow it works.',
      'I have watched every stream from here. Mostly through a div that does not move.',
      'Going live in five minutes. Same energy as coming in five minutes. Lies.',
      'The stream ended an hour ago and the chat is still fighting. Beautiful.',
      'A streamer’s sleep schedule is a myth invented by people who go outside.',
      'The mods are asleep. Post a horrible joke. I already did.',
      'Someone in chat cooked today. The dish was a hot take and it burned.',
      'Raid night is just friendship with extra panic.',
      'The microphone quality is fine. The microphone stand is a pile of books.',
      'The streamer says it is a short stream and then it is tomorrow.',
      'Nothing brings people together like watching the same game and arguing about it.',
      'The stream is offline. My jokes are still live. Balance.'
    ]},

    /* --------------------------------------------------- section hover reactions */
    hover: {
      hero: { mood: 'happy', lines: [
        'Welcome back to the top of the page. The universe starts here, apparently.',
        'Big hero section. Very dramatic. Somewhere a cinematic boom plays.',
        'You scrolled all the way up for this. Respect the cardio.',
        'The logo is shiny. The creator paid in exposure and vibes.',
        'This is where the website flexes. Ignore the scary CSS behind it.',
        'You are at the top of the page. Down here we call that ambition.',
        'The hero section is nice. I would know, I live thirty pixels away from it.',
        'Welcome to GEN Z GAMER. Please enjoy the chaos responsibly.',
        'They put a whole personality in the hero. Very on brand.',
        'You landed on the home page. Your algorithm is watching. Hi.',
        'The top of the website and you still have not said hi to me. Hurtful.',
        'Scroll down. There is an entire mascot with jokes down here.'
      ]},

      character: { mood: 'thinking', lines: [
        'That is Yosuke. Five thousand years old and still has a schedule. Inspiring.',
        'Character section. The man is a vampire, a gamer and a full-time problem.',
        'Look at the character art. The hair was not free.',
        'You are reading the lore. I am literally part of the lore. Hover over me.',
        'The silver hair, the red streak. Bro chose an aesthetic and committed.',
        'He has been around for centuries and still edits thumbnails at 2am.',
        'The character page is just a warning label, honestly.',
        'That is the guy I am a small chaotic copy of. Please do not tell him I said that.',
        'He says he is a vampire but I have seen him drink three coffees in a row.',
        'Character section: mysterious, dramatic, and allergic to normal sleep.',
        'You found the lore. Now you understand nothing. Welcome.'
      ]},

      about: { mood: 'thinking', lines: [
        'The about page. Where the creator explains himself and somehow makes it longer.',
        'About section: three paragraphs of lore and one very strong opinion about gaming.',
        'He is Roman-born and Indian-raised, which explains everything and nothing.',
        'This is the part where the website gets deep. Bring snacks.',
        'About Me. The story of one vampire and his questionable decisions.',
        'You are reading the lore. The lore is also reading you.',
        'The about section has backstory. My backstory is five thousand years and a CSS class.',
        'You found the about page. Congratulations, you now know more than his parents.',
        'Every about page has one line that could have been an email.',
        'Reading about the creator is basically watching a stream with subtitles.',
        'He wrote this section about himself. Confidence is important.'
      ]},

      youtube: { mood: 'laughing', lines: [
        'Bro opened YouTube. Your algorithm is about to judge your entire existence.',
        'YouTube section. Please pretend your recommended page is normal.',
        'One video. Famous last words.',
        'You are heading to YouTube. Say hi to the comment section for me.',
        'The like button is free. It is honestly the cheapest thing in this website.',
        'You clicked the channel link. Now you have to subscribe. That is the law.',
        'YouTube: where a ten minute video turns into three hours and a crisis.',
        'The algorithm already knows what you did last night.',
        'He streams, he uploads, he says schedule is coming. It is coming.',
        'Opening YouTube from a gaming website. Very brave. Very recursive.',
        'Watch the video. Do not read the comments. Okay read the comments.',
        'The YouTube button works. Now you have to actually watch something.'
      ]},

      live: { mood: 'excited', lines: [
        'The live status says he is offline. He is probably editing or sleeping. Mostly editing.',
        'You want to know if he is live. The answer is always emotionally complicated.',
        'Live section. The most suspenseful text on this entire website.',
        'If it says live, run. If it says offline, refresh forever. That is the ritual.',
        'The stream status. Fifty percent of this site is checking this button.',
        'He might be live. He might not. Schrödinger’s streamer.',
        'Checking live status is basically a full time job. You are hired.',
        'The go live button is there. The upload speed is not.',
        'You hovered over live status. You are officially a real fan.',
        'Offline. Offline. Offline. LIVE. Offline again. The emotional rollercoaster.',
        'He said going live in five minutes. That was five minutes ago in vampire time.'
      ]},

      schedule: { mood: 'thinking', lines: [
        'Bro has a schedule. Even his alarm clock has stopped believing in him.',
        'The schedule section. A list of times and a collection of broken promises.',
        'You checked the schedule. It says stay tuned. Very helpful. Thanks.',
        'The schedule is real. The schedule is just also very flexible.',
        'You are looking for stream times. The times are looking for him too.',
        'Schedule page: where hope and time zones collide.',
        'Streams happen. Sometimes. On days. Usually.',
        'The schedule is written by a man who has never met a clock.',
        'Checking the schedule is the most optimistic thing you have done today.',
        'The schedule says coming soon. So does my personality update.',
        'You want consistency from a vampire VTuber? Cute.'
      ]},

      archive: { mood: 'laughing', lines: [
        'The visual archive. A museum of previous chaos.',
        'You clicked content. Now you get to see the whole saga.',
        'The archive is where the old videos go to be re-watched at 3am.',
        'That content section has screenshots. Some of them are even in focus.',
        'You are browsing the archive. Your browser history is now this website.',
        'Content section: proof that he has been doing this for a while.',
        'The visual archive is basically a photo album with a gaming problem.',
        'You found the archive. Somewhere in there is a clip of him losing.',
        'Every archive page has one image that started a whole era.',
        'The content section loads fast. Some of the images load faster than the schedule updates.',
        'Welcome to the archive. Please do not judge the old thumbnails.',
        'Visual archive: where screenshots become history.',
        'You are literally scrolling through the lore. I am proud.',
        'The archive is great. Slightly haunted. Very Gen Z.'
      ]},

      partnership: { mood: 'thinking', lines: [
        'Partnership section. The page where brands politely knock on the door.',
        'You opened the partnership form. The creator is probably typing back already.',
        'Brand collaborations. They want the audience, he wants the funding. Perfect.',
        'Partnerships page: a whole business meeting inside a gaming website.',
        'If a brand asks him to play a game in an ad, I am the co-star. It is in my contract.',
        'You found the partnership section. Very professional. Very Gen Z.',
        'The partnerships page has an application form. It has a plan. I have vibes.',
        'Brand deal section. Everything is negotiable except my comedy.',
        'The page says collaboration. The page also says send us an email. Very direct.',
        'Partnership form. Somewhere a marketing person just got nervous.',
        'Asking a vampire VTuber for a partnership requires confidence. Good luck.',
        'This section is for brands. It is also for me to judge the brands.'
      ]},

      contact: { mood: 'happy', lines: [
        'The contact page. A place where your message goes into a form and then into the void.',
        'Contact section. He might reply. He might not. Schrödinger’s inbox.',
        'You are filling out the contact form. The bot will never know. Or will it.',
        'Contact page: where you can say hi and then refresh for 3 days.',
        'Sending a message to a vampire. Bold. He is probably asleep.',
        'The contact form has a plan. The email server has other plans.',
        'You found the contact section. Very social for someone who lives in a website.',
        'The contact page is where the bugs are reported and the praise is stored.',
        'You can contact him. You can also just keep hovering. Both work.',
        'Contact section. Please write a nice message. The creator is sensitive.'
      ]},

      social: { mood: 'excited', lines: [
        'You clicked a social link. Now you have to follow him. It is the pipeline.',
        'Discord, Instagram, Twitch, YouTube. Pick one, pick all, who is counting.',
        'Social section. The Gen Z Army lives there. Say hello.',
        'You hovered over Discord. The server is where the real lore lives.',
        'Following him on every platform is bold. Very fan behaviour.',
        'Social links. The fastest way to see what the schedule never mentions.',
        'Instagram for the aesthetic, Twitch for the chaos, Discord for the family.',
        'You are going to follow him. The algorithm is already preparing.',
        'Social page. The links are live. The creator is probably asleep.',
        'You clicked a social button. I am proud. Do not forget to say hi.',
        'One more follow will not hurt. That is how it starts.',
        'Social links are basically the doors to the Gen Z Army. Enter carefully.'
      ]},

      games: { mood: 'excited', lines: [
        'You found the games section. Your free time filed a complaint.',
        'Games section. Minecraft, Roblox, Genshin, and whatever wins the vote.',
        'Clicking a game link is the bravest thing you will do all day.',
        'You hovered over the games. The backlog looked up and waved.',
        'Games section: where he pretends to be pro and mostly succeeds.',
        'You are one click away from a three hour detour.',
        'Gaming section. The only area of this website that understands you.',
        'You found the games. There is no schedule for finishing them. Trust me.',
        'Games page. The creator has an opinion on all of them. All of them.',
        'You clicked games. The backlog is now your personality too.',
        'This website has games and the games have lore. Join us.',
        'Games section. Very dangerous. Very normal.'
      ]},

      army: { mood: 'excited', lines: [
        'The Gen Z Army section. The community is the best part of this website.',
        'You found the Army. Congratulations, you are now part of the lore.',
        'The Army section: where fans, gamers and chaos live together.',
        'You hovered over the Army. Somewhere a group chat just noticed.',
        'The Gen Z Army is not a fanbase, it is a lifestyle and a group project.',
        'You are in the Army now. The uniform is vibes.',
        'Army section. The place where the schedule is discussed and then ignored.',
        'The community is here. The chaos is here. It is basically the same thing.',
        'You found the Army. Say hi. Stay for the memes.',
        'The Gen Z Army welcomes you. Please respect the mascot in the corner.',
        'Army section. The best community with the worst sleep schedules.'
      ]},

      nav: { mood: 'happy', lines: [
        'The navigation bar. The website’s table of contents and your guide to chaos.',
        'You are using the menu. Very organised of you.',
        'Nav bar: the fastest way to get lost in a new section.',
        'You hovered over a menu item. Commit. Click it.',
        'The navigation is there to help. The navigation is also a trap.',
        'Nav bar. The website’s opinion on where you should go next.',
        'You can go anywhere from here. That is genuinely dangerous.',
        'The menu is small, the sections are many, the schedule is still missing.',
        'You found the nav. Every link is a side quest.',
        'The nav bar is basically a map with an attitude.',
        'Hovering over the menu like it has the answers. It does not. But nice.'
      ]},

      feedback: { mood: 'thinking', lines: [
        'The feedback section. Where visitors leave their thoughts and the creator reads them at 2am.',
        'You found the feedback form. Write something nice. Or funny. Both are fine.',
        'Feedback section: the place where the website learns it has a bug and cries.',
        'You are giving feedback. The developer is somewhere holding a coffee.',
        'The feedback form is free therapy for the developer. Use it responsibly.',
        'Feedback section. The most honest part of this website.',
        'You hovered over feedback. The website felt that.',
        'The feedback page is where the community talks. Very wholesome. Very chaotic.',
        'If you find a bug, tell him. If you find a joke, tell me.',
        'Feedback form: where good ideas go to become future features.',
        'You are going to send feedback. The developer will read it. Eventually. Probably.'
      ]}
    }
  };

  /* ------------------------------------------------------------------ constants */
  var RECENT_MAX = 70;
  var SIMILAR_MAX = 0.62;
  var STREAK_WINDOW = 6;
  var STREAK_LIMIT = 2;

  var STOP = { the: 1, a: 1, an: 1, is: 1, are: 1, am: 1, and: 1, or: 1, but: 1, i: 1, you: 1,
    your: 1, he: 1, she: 1, it: 1, my: 1, me: 1, to: 1, of: 1, in: 1, on: 1, at: 1, for: 1,
    with: 1, this: 1, that: 1, was: 1, were: 1, be: 1, been: 1, so: 1, just: 1, not: 1, do: 1,
    did: 1, have: 1, has: 1, had: 1, will: 1, would: 1, can: 1, could: 1, no: 1, yes: 1, very: 1 };

  var memory = {
    texts: [],      /* recent lines, oldest first */
    cats: [],       /* recent categories */
    keys: [],       /* recent hover keys */
    seen: 0,        /* how many lines were served this session */
    visits: {}      /* section -> times visited */
  };

  function now() { return Date.now(); }

  function tokens(text) {
    var out = {};
    String(text).toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).forEach(function (word) {
      if (!word || STOP[word] || word.length < 3) return;
      out[word] = 1;
    });
    return out;
  }

  function similar(a, b) {
    if (a === b) return 1;
    var ta = tokens(a), tb = tokens(b);
    var ka = Object.keys(ta), kb = Object.keys(tb);
    if (!ka.length || !kb.length) return 0;
    var shared = 0;
    for (var i = 0; i < ka.length; i++) if (tb[ka[i]]) shared += 1;
    return shared / Math.min(ka.length, kb.length);
  }

  function wasUsed(text) {
    for (var i = 0; i < memory.texts.length; i++) {
      if (similar(memory.texts[i], text) >= SIMILAR_MAX) return true;
    }
    return false;
  }

  function categoryStreak(cat) {
    var recent = memory.cats.slice(-STREAK_WINDOW);
    var count = 0;
    for (var i = 0; i < recent.length; i++) if (recent[i] === cat) count += 1;
    return count;
  }

  function remember(text, cat, key) {
    memory.seen += 1;
    memory.texts.push(text);
    memory.cats.push(cat);
    memory.keys.push(key || '');
    if (memory.texts.length > RECENT_MAX) {
      memory.texts.shift();
      memory.cats.shift();
      memory.keys.shift();
    }
    if (key) memory.visits[key] = (memory.visits[key] || 0) + 1;
  }

  function weightedPick(entries) {
    var total = 0, i;
    for (i = 0; i < entries.length; i++) total += entries[i].w;
    if (total <= 0) return null;
    var roll = Math.random() * total;
    for (i = 0; i < entries.length; i++) {
      roll -= entries[i].w;
      if (roll <= 0) return entries[i];
    }
    return entries[entries.length - 1];
  }

  function moodOf(cat, lineIndex) {
    var group = BANK[cat];
    if (!group) return 'happy';
    if (group.alt && lineIndex % 4 === 3) return group.alt;
    return group.mood || 'happy';
  }

  /* Pick one fresh line from a set of { cat, lines } buckets. */
  function choose(buckets, opts) {
    opts = opts || {};
    var strict = opts.strict !== false;
    var entries = [];
    buckets.forEach(function (bucket) {
      var streak = categoryStreak(bucket.cat);
      if (strict && streak >= STREAK_LIMIT) return;
      bucket.lines.forEach(function (line, idx) {
        if (wasUsed(line)) return;
        if (bucket.recent && bucket.recent.indexOf(line) !== -1) return;
        var weight = (bucket.weight || groupWeight(bucket.cat));
        if (streak) weight *= 0.55;
        if (bucket.recent && bucket.recent.length) weight *= 0.35;
        entries.push({ cat: bucket.cat, line: line, w: weight, idx: idx, mood: bucket.mood });
      });
    });

    var picked = weightedPick(entries);
    if (!picked && strict) return choose(buckets, { strict: false });
    if (!picked) return null;

    return {
      text: picked.line,
      cat: picked.cat,
      mood: picked.mood || moodOf(picked.cat, picked.idx),
      key: opts.key || ''
    };
  }

  function groupWeight(cat) {
    var group = BANK[cat];
    return group && group.weight ? group.weight : 1;
  }

  function toBuckets(catList) {
    return catList.map(function (cat) {
      return { cat: cat, lines: BANK[cat].lines, weight: BANK[cat].weight };
    });
  }

  /* ------------------------------------------------------------- section lookup */
  function normaliseKey(key) {
    var k = String(key || '').toLowerCase();
    if (k === 'content' || k === 'archive' || k === 'visual') return 'archive';
    if (k === 'pz' || k === 'pzapply' || k === 'apply') return 'partnership';
    if (k === 'home') return 'hero';
    if (k === 'latest') return 'archive';
    if (k === 'menu') return 'nav';
    return k;
  }

  function hoverBucket(key) {
    var k = normaliseKey(key);
    var group = BANK.hover[k];
    if (!group || !group.lines.length) return null;
    return { cat: 'hover:' + k, lines: group.lines, mood: group.mood, key: k };
  }

  /* -------------------------------------------------------------------- public */
  function react(key) {
    var k = normaliseKey(key);
    var bucket = hoverBucket(k);
    if (!bucket) return idle();

    var recent = recentForKey(k);
    var picked = choose([bucket], { key: k, strict: true }) ||
                 chooseWithRecency(bucket, recent) ||
                 null;

    if (!picked) {
      /* this section has been milked dry this session: rotate to a general joke */
      var alt = idle();
      if (alt) alt.key = k;
      return alt;
    }
    remember(picked.text, picked.cat, k);
    picked.key = k;
    return picked;
  }

  function recentForKey(key) {
    var out = [];
    for (var i = 0; i < memory.keys.length; i++) {
      if (memory.keys[i] === key && memory.texts[i]) out.push(memory.texts[i]);
    }
    return out;
  }

  function chooseWithRecency(bucket, recent) {
    var pool = bucket.lines.filter(function (line) {
      return recent.indexOf(line) === -1 && !wasUsed(line);
    });
    if (!pool.length) {
      pool = bucket.lines.filter(function (line) { return recent.indexOf(line) === -1; });
    }
    if (!pool.length) return null;
    var line = pool[Math.floor(Math.random() * pool.length)];
    return { text: line, cat: bucket.cat, mood: bucket.mood, key: bucket.key };
  }

  var IDLE_CATS = ['sarcastic', 'roast', 'indian', 'gaming', 'minecraft', 'roblox', 'anime',
    'vampire', 'selfroast', 'dramatic', 'absurd', 'nonsense', 'fourthwall', 'complaint',
    'compliment', 'creator', 'streamer'];

  var CHAOS_CATS = ['absurd', 'nonsense', 'fourthwall'];
  var JOKE_CATS = ['sarcastic', 'roast', 'indian', 'gaming', 'minecraft', 'roblox', 'anime',
    'vampire', 'selfroast', 'creator', 'streamer'];

  function idle() {
    /* if the visitor toured a lot of sections, occasionally point that out */
    var visited = Object.keys(memory.visits).length;
    var picked = choose(toBuckets(IDLE_CATS));

    if (visited >= 4 && Math.random() < 0.22) {
      picked = { text: 'You have visited ' + visited + ' sections. I have been in the same one the whole time. We are not the same.',
        cat: 'complaint', mood: 'angry' };
    }
    if (picked) remember(picked.text, picked.cat, '');
    return picked;
  }

  function chaos() {
    var picked = choose(toBuckets(CHAOS_CATS));
    if (picked) remember(picked.text, picked.cat, '');
    return picked;
  }

  function joke() {
    var picked = choose(toBuckets(JOKE_CATS));
    if (picked) remember(picked.text, picked.cat, '');
    return picked;
  }

  function visited(key) {
    var k = normaliseKey(key);
    if (k) memory.visits[k] = (memory.visits[k] || 0) + 1;
  }

  function moodFor(cat) {
    var group = BANK[cat];
    return group ? (group.mood || 'happy') : 'happy';
  }

  function lines() {
    var all = [];
    Object.keys(BANK).forEach(function (cat) {
      if (cat === 'hover') {
        Object.keys(BANK.hover).forEach(function (k) {
          all = all.concat(BANK.hover[k].lines);
        });
      } else {
        all = all.concat(BANK[cat].lines);
      }
    });
    return all;
  }

  function flatten() {
    var flat = [];
    function pushGroup(name, group) {
      (group.lines || []).forEach(function (text) {
        flat.push({ cat: name, text: text, mood: group.mood, alt: group.alt });
      });
    }
    Object.keys(BANK).forEach(function (cat) {
      if (cat === 'hover') {
        Object.keys(BANK.hover).forEach(function (k) {
          pushGroup('hover:' + k, BANK.hover[k]);
        });
      } else {
        pushGroup(cat, BANK[cat]);
      }
    });
    return flat;
  }

  /* Admin dashboard can add fresh lines at runtime without a code edit. */
  function extend(patch) {
    if (!patch || typeof patch !== 'object') return 0;
    var added = 0;
    var admin = BANK.admin;
    if (!admin) admin = BANK.admin = { mood: 'happy', weight: 0.8, lines: [] };

    ['jokes', 'idleLines'].forEach(function (k) {
      if (!Array.isArray(patch[k])) return;
      patch[k].filter(Boolean).forEach(function (text) {
        if (admin.lines.indexOf(text) === -1) { admin.lines.push(text); added += 1; }
      });
    });

    if (patch.hover && typeof patch.hover === 'object') {
      Object.keys(patch.hover).forEach(function (k) {
        if (!Array.isArray(patch.hover[k])) return;
        var key = normaliseKey(k);
        if (!BANK.hover[key]) BANK.hover[key] = { mood: 'happy', lines: [] };
        patch.hover[k].filter(Boolean).forEach(function (text) {
          if (BANK.hover[key].lines.indexOf(text) === -1) { BANK.hover[key].lines.push(text); added += 1; }
        });
      });
    }

    if (Array.isArray(patch.hoverResponses)) {
      patch.hoverResponses.forEach(function (row) {
        if (!row || !row.key || !row.text) return;
        var key = normaliseKey(row.key);
        if (!BANK.hover[key]) BANK.hover[key] = { mood: 'happy', lines: [] };
        if (BANK.hover[key].lines.indexOf(row.text) === -1) {
          BANK.hover[key].lines.push(row.text);
          added += 1;
        }
      });
    }

    if (added) {
      if (IDLE_CATS.indexOf('admin') === -1) IDLE_CATS.push('admin');
      if (JOKE_CATS.indexOf('admin') === -1) JOKE_CATS.push('admin');
      if (w.MGZ_COMEDY) w.MGZ_COMEDY.all = flatten();
    }
    return added;
  }

  function stats() {
    var flat = flatten();
    var cats = {};
    flat.forEach(function (row) { cats[row.cat] = (cats[row.cat] || 0) + 1; });
    return {
      total: flat.length,
      categories: cats,
      seen: memory.seen,
      recent: memory.texts.slice(-5),
      visited: Object.keys(memory.visits)
    };
  }

  var all = flatten();
  if (all.length < 300 || w.console) {
    try {
      if (w.console && w.console.info) {
        w.console.info('[MGZ_COMEDY] lines loaded:', all.length);
      }
    } catch (e) {}
  }

  w.MGZ_COMEDY = {
    version: 1,
    moods: MOODS.slice(),
    all: all,
    react: react,
    idle: idle,
    chaos: chaos,
    joke: joke,
    extend: extend,
    visited: visited,
    moodFor: moodFor,
    lines: lines,
    stats: stats,
    /* exposed for tests and the admin card */
    _similar: similar,
    _remember: remember
  };
})(window);

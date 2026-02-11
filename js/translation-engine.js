/**
 * translation-engine.js
 * Maps audio features to animal-specific phrases.
 */

const ANIMALS = [
    { id: 'dog', emoji: '🐶', name: 'Dog' },
    { id: 'cat', emoji: '🐱', name: 'Cat' },
    { id: 'bird', emoji: '🐦', name: 'Bird' },
    { id: 'horse', emoji: '🐴', name: 'Horse' },
    { id: 'cow', emoji: '🐄', name: 'Cow' },
    { id: 'frog', emoji: '🐸', name: 'Frog' },
    { id: 'pig', emoji: '🐷', name: 'Pig' },
    { id: 'elephant', emoji: '🐘', name: 'Elephant' },
    { id: 'lion', emoji: '🦁', name: 'Lion' },
    { id: 'sheep', emoji: '🐑', name: 'Sheep' },
];

const MOODS = {
    low: { label: 'Calm', emoji: '😴' },
    mid: { label: 'Chatty', emoji: '😊' },
    high: { label: 'Excited', emoji: '🤯' },
};

const RHYTHM_LABELS = {
    steady: { label: 'Steady', emoji: '🎵' },
    rhythmic: { label: 'Rhythmic', emoji: '🥁' },
    irregular: { label: 'Irregular', emoji: '🎶' },
    erratic: { label: 'Erratic', emoji: '⚡' },
};

/**
 * Phrase pools per animal, keyed by energy level:
 *   low   = quiet / short
 *   mid   = moderate
 *   high  = loud / long
 */
const PHRASES = {
    dog: {
        low: [
            "I'm just relaxing here... maybe a belly rub?",
            "I heard a noise. Probably nothing... probably.",
            "Is that food? No? Okay, I'll nap then.",
            "You're my favourite human. Don't tell the others.",
            "I had a dream about squirrels. It was amazing.",
        ],
        mid: [
            "Hey! HEY! Someone's at the door!",
            "Let's go outside! Outside! OUTSIDE!",
            "I love you. Also, I love treats. Related topics.",
            "Throw the ball! Throw it! Why isn't it flying yet?!",
            "I just want you to know: I am a VERY good boy.",
        ],
        high: [
            "SQUIRREL!! SQUIRREL ON THE FENCE!! CODE RED!!!",
            "THE MAILMAN IS BACK. THIS IS NOT A DRILL.",
            "I AM SO HAPPY RIGHT NOW I COULD EXPLODE!!!",
            "SOMEONE SAID W-A-L-K AND I HEARD IT!!!",
            "THERE'S A DOG ACROSS THE STREET AND I HAVE OPINIONS!!!",
        ],
    },
    cat: {
        low: [
            "I'll allow you to exist in my presence. For now.",
            "This sunbeam is mine. Everything is mine.",
            "*slow blink* ... You're tolerable.",
            "Feed me or face the consequences.",
            "I knocked your glass off the table. On purpose.",
        ],
        mid: [
            "Excuse me? My bowl is HALF empty. Unacceptable.",
            "I sat on your keyboard because your work is less important than me.",
            "I brought you a gift. You're welcome. It was alive recently.",
            "Pet me. No, not there. Not there either. Okay, I'll bite you.",
            "I stared at the wall for 20 minutes. You wouldn't understand.",
        ],
        high: [
            "IT IS 3 AM AND I MUST SING THE SONG OF MY PEOPLE!!!",
            "THE RED DOT! THE RED DOT! I WILL CATCH IT THIS TIME!!!",
            "I DEMAND WET FOOD. THE EXPENSIVE KIND.",
            "SOMETHING MOVED UNDER THE BLANKET AND I ATTACKED!!!",
            "OPEN THE DOOR! NOW CLOSE IT. OPEN IT AGAIN. CLOSE IT.",
        ],
    },
    bird: {
        low: [
            "*soft chirp* ... What a lovely branch this is.",
            "I'll just preen my feathers for the next hour.",
            "Shh... I'm pretending to be a leaf.",
            "The worm can wait. I'm enjoying the sunrise.",
            "*gentle tweet* ... Life is beautiful from up here.",
        ],
        mid: [
            "This is MY tree! I called dibs!",
            "I see seeds! SEEDS! This changes everything!",
            "Good morning! Good morning! Have you heard the news?!",
            "I'll sing you a song. Key of B-flat. Ready? READY?!",
            "I can see your cat through the window. Nice try.",
        ],
        high: [
            "DAWN HAS ARRIVED AND EVERYONE MUST KNOW!!!",
            "A HAWK! FLY! FLY! SCATTER! MAYDAY!!!",
            "I AM THE GREATEST SINGER IN THIS ENTIRE FOREST!!!",
            "WORM!! WORM SPOTTED!! DEPLOYING BEAK!!!",
            "TERRITORY BREACH! ALL BIRDS RALLY! TWEET TWEET TWEET!!!",
        ],
    },
    horse: {
        low: [
            "*soft nicker* ... Got any apples?",
            "I'll just stand here and look majestic. It's what I do.",
            "That grass over there looks slightly greener. I must investigate.",
            "I love a good scratch behind the ears. Just saying.",
            "*tail swish* ... The flies are mildly annoying today.",
        ],
        mid: [
            "I could run if I wanted to. I just don't want to. Yet.",
            "Is that a carrot? Because I will do anything for a carrot.",
            "The barn is nice, but have you considered: an open field?",
            "I heard the feed bucket rattle. Do NOT play games with me.",
            "Let's gallop! Feel the wind! Be free! ... After my snack.",
        ],
        high: [
            "GALLOP TIME!!! FREEDOM!!! WIND IN MY MANE!!!",
            "A PLASTIC BAG!!! IT'S DEFINITELY A PREDATOR!!!",
            "THE GATE IS OPEN AND I HAVE MADE MY CHOICE!!!",
            "THUNDER?! NOPE NOPE NOPE I DON'T LIKE IT!!!",
            "I AM THE FASTEST CREATURE ALIVE RIGHT NOW!!!",
        ],
    },
    cow: {
        low: [
            "*gentle moo* ... This grass is acceptable.",
            "I've been chewing this cud for a while now. No complaints.",
            "The field is quiet. I like quiet.",
            "I see the other cows standing over there. I'll join them... eventually.",
            "*slow blink* ... Moo.",
        ],
        mid: [
            "Hey! Hey farmer! The water trough is getting low!",
            "I followed the herd but I have no idea where we're going.",
            "That's my spot under the tree. I was there first. Moooove.",
            "I heard the grain truck. This is not a drill.",
            "New cow in the field? I'll just stare for 45 minutes.",
        ],
        high: [
            "MOOOOOOO!!! IT'S FEEDING TIME AND I'M READY!!!",
            "THE GATE TO THE FRESH PASTURE IS OPEN!!!",
            "SOMETHING STARTLED ME AND NOW WE'RE ALL RUNNING!!!",
            "I DEMAND ATTENTION FROM THE FARMER RIGHT NOW!!!",
            "THE HAY BALE HAS ARRIVED! BEST. DAY. EVER!!!",
        ],
    },
};

const PHRASES_EXTRA = {
    frog: {
        low: [
            "*ribbit* ... This lily pad is premium real estate.",
            "I'm just sitting here. Being green. It's not easy.",
            "The pond is peaceful tonight. No complaints.",
            "I caught a fly earlier. Highlight of the day.",
            "*blink* ... Did you know I can see almost 360 degrees?",
        ],
        mid: [
            "RIBBIT! There's a really nice puddle over here!",
            "It's raining! This is basically a holiday for me!",
            "I just jumped super far. Did anyone see? Anyone?!",
            "Another frog is on MY lily pad. The audacity.",
            "The mosquitoes are out tonight. Open buffet!",
        ],
        high: [
            "IT'S MATING SEASON AND I MUST SERENADE EVERYONE!!!",
            "RAIN! GLORIOUS RAIN! PUDDLES EVERYWHERE!!!",
            "A HERON! DIVE DIVE DIVE! UNDER THE LILY PAD!!!",
            "I JUST JUMPED HIGHER THAN EVER BEFORE!!!",
            "THE ENTIRE POND IS SINGING AND SO AM I!!!",
        ],
    },
    pig: {
        low: [
            "*snort* ... This mud bath is divine.",
            "I'm smarter than you think. I'm just choosing to nap.",
            "The trough was satisfactory. I give it 3 out of 5 oinks.",
            "I found a truffle once. I'm basically a chef.",
            "*content oink* ... Life is good in the pen.",
        ],
        mid: [
            "Is that FOOD? Where?! SHOW ME THE FOOD!",
            "I rolled in fresh mud today. I look INCREDIBLE.",
            "Scratch my belly! No, lower. LOWER. Perfect.",
            "The other pigs are boring. I need intellectual stimulation.",
            "I nudged the gate open again. They never learn.",
        ],
        high: [
            "SLOP TIME!!! SLOP TIME!!! MOVE ASIDE!!!",
            "I ESCAPED THE PEN AND I REGRET NOTHING!!!",
            "FRESH MUD PUDDLE ALERT!!! THIS IS THE BEST DAY!!!",
            "SOMEONE DROPPED AN APPLE AND IT'S MINE!!!",
            "I AM THE SMARTEST ANIMAL HERE AND I WANT SNACKS!!!",
        ],
    },
    elephant: {
        low: [
            "*low rumble* ... I remember this place from 40 years ago.",
            "I'll just stand here and be magnificent, if you don't mind.",
            "The watering hole is pleasant today. Very serene.",
            "I gave the baby a dust bath. I'm such a good aunt.",
            "*ear flap* ... The breeze is lovely.",
        ],
        mid: [
            "I smell water. It's 3 miles away. Let's GO.",
            "The acacia trees are in bloom! Trunk snacks!",
            "I remember you. You gave me a peanut in 2019.",
            "The herd says go left, but I think right is better.",
            "I'll just casually knock this tree over for a snack.",
        ],
        high: [
            "WATERHOLE PARTY!!! EVERYONE IN!!!",
            "A BABY WAS BORN!!! THE WHOLE HERD IS CELEBRATING!!!",
            "WHO DARES APPROACH MY FAMILY?! I WILL CHARGE!!!",
            "THUNDER! I MUST TRUMPET BACK TO ASSERT DOMINANCE!!!",
            "THE MIGRATION HAS BEGUN!!! FOLLOW ME!!!",
        ],
    },
    lion: {
        low: [
            "*yawn* ... I've slept 18 hours today. Productive.",
            "I'll hunt later. The shade is too comfortable.",
            "The gazelles are safe... for now.",
            "Being king is exhausting. All this lying around.",
            "*purr* ... Yes, lions can purr. Don't tell anyone.",
        ],
        mid: [
            "I see the zebras getting comfortable. Big mistake.",
            "My mane looks FANTASTIC today. I can feel it.",
            "The cubs are chewing on my tail again. Cute but annoying.",
            "Another lion is encroaching. Time for a stare-down.",
            "The lionesses did all the hunting. I'll take first dibs anyway.",
        ],
        high: [
            "ROAAAAR!!! THIS IS MY TERRITORY!!!",
            "HUNT FORMATION!!! EVERYONE IN POSITION!!!",
            "AN INTRUDER!!! I WILL DEFEND MY PRIDE!!!",
            "THE WILDEBEEST ARE CROSSING THE RIVER!!! GO GO GO!!!",
            "I AM THE KING AND EVERYONE WILL HEAR ME TONIGHT!!!",
        ],
    },
    sheep: {
        low: [
            "*soft baa* ... This grass is quite nice, actually.",
            "I'll just follow everyone else. Seems safe.",
            "My wool is very fluffy today. Just saying.",
            "The shepherd brought us to a new field. How exciting... I guess.",
            "*chew chew* ... I've been eating this same patch for an hour.",
        ],
        mid: [
            "BAA! Where is everyone going? Wait for me!",
            "I see the border collie. I will pretend I don't.",
            "Someone got sheared today. They look ridiculous. I look great.",
            "The lamb keeps headbutting me. Kids these days.",
            "There's a gap in the fence. Should I? Shouldn't I?",
        ],
        high: [
            "THE DOG IS COMING!!! RUN!!! NO WAIT, GROUP UP!!!",
            "SHEARING DAY?! NOT TODAY!!! SCATTER!!!",
            "FRESH PASTURE!!! STAMPEDE!!! BAAAAAAA!!!",
            "SOMETHING LOUD HAPPENED AND NOW WE'RE ALL PANICKING!!!",
            "THE GATE IS OPEN AND I DON'T KNOW WHAT TO DO!!!",
        ],
    },
};

// Merge extra phrases into PHRASES
Object.assign(PHRASES, PHRASES_EXTRA);

/**
 * Classify energy level from audio features (now rhythm-aware).
 * @param {{ rms: number, zeroCrossings: number, duration: number, rhythm?: object }} features
 * @returns {'low'|'mid'|'high'}
 */
function classifyEnergy(features) {
    const { rms, zeroCrossings, duration, rhythm } = features;
    // Weighted score from 0–1
    const rmsScore = Math.min(rms / 0.15, 1);
    const zcrScore = Math.min(zeroCrossings / 3000, 1);
    const durScore = Math.min(duration / 8, 1);
    // Rhythm boosts energy if many onsets detected
    const rhythmBoost = rhythm ? Math.min((rhythm.onsetCount || 0) / 20, 1) * 0.15 : 0;
    const energy = rmsScore * 0.45 + zcrScore * 0.25 + durScore * 0.15 + rhythmBoost;

    if (energy < 0.33) return 'low';
    if (energy < 0.66) return 'mid';
    return 'high';
}

/**
 * Compute a pseudo-confidence percentage (rhythm-aware).
 */
function confidence(features) {
    const base = 60;
    const bonus = Math.min(features.rms * 200, 30);
    const durationBonus = Math.min(features.duration * 2, 10);
    // Rhythmic sounds = more 'clear' communication = higher confidence
    const rhythmBonus = features.rhythm ? Math.round(features.rhythm.rhythmStrength * 8) : 0;
    return Math.min(99, Math.round(base + bonus + durationBonus + rhythmBonus));
}

/**
 * Translate audio features for the given animal.
 * @param {string} animalId
 * @param {{ rms, zeroCrossings, dominantFreq, duration }} features
 * @returns {{ text: string, confidence: number, energy: string }}
 */
function translate(animalId, features) {
    const pool = PHRASES[animalId] || PHRASES.dog;
    const energy = classifyEnergy(features);
    const phrases = pool[energy];
    // Deterministic-ish: seed from dominant frequency + duration + rhythm
    const rhythmSeed = features.rhythm ? features.rhythm.bpm : 0;
    const index = Math.floor((features.dominantFreq + features.duration * 100 + rhythmSeed) % phrases.length);
    return {
        text: phrases[index],
        confidence: confidence(features),
        energy,
        rhythm: features.rhythm || { bpm: 0, rhythmStrength: 0, onsetCount: 0, rhythmPattern: 'steady' },
    };
}

export { ANIMALS, MOODS, RHYTHM_LABELS, translate };

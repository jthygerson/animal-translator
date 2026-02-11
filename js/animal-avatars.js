/**
 * animal-avatars.js
 * Animated SVG avatars for each animal, rendered into containers.
 * Each avatar has idle + active (talking/excited) animations.
 */

const AVATAR_DEFS = {
    dog: {
        color: '#D4A056',
        accentColor: '#8B6914',
        bodyPath: 'M50,75 C30,75 15,60 15,45 C15,25 30,10 50,10 C70,10 85,25 85,45 C85,60 70,75 50,75Z',
        earPath: 'M20,30 C15,10 25,5 32,20Z M80,30 C85,10 75,5 68,20Z',
        eyeL: { cx: 38, cy: 38 },
        eyeR: { cx: 62, cy: 38 },
        nose: { cx: 50, cy: 50, r: 4 },
        mouthIdle: 'M40,56 Q50,62 60,56',
        mouthActive: 'M38,54 Q50,68 62,54',
        extras: '',
    },
    cat: {
        color: '#A0A0A0',
        accentColor: '#666666',
        bodyPath: 'M50,75 C28,75 15,58 15,42 C15,22 30,10 50,10 C70,10 85,22 85,42 C85,58 72,75 50,75Z',
        earPath: 'M18,32 L12,5 L35,22Z M82,32 L88,5 L65,22Z',
        eyeL: { cx: 36, cy: 40 },
        eyeR: { cx: 64, cy: 40 },
        nose: { cx: 50, cy: 50, r: 3 },
        mouthIdle: 'M42,55 Q50,58 58,55',
        mouthActive: 'M40,53 Q50,64 60,53',
        extras: '<line x1="15" y1="48" x2="30" y2="46" stroke-width="1" opacity="0.4"/><line x1="15" y1="52" x2="30" y2="52" stroke-width="1" opacity="0.4"/><line x1="70" y1="46" x2="85" y2="48" stroke-width="1" opacity="0.4"/><line x1="70" y1="52" x2="85" y2="52" stroke-width="1" opacity="0.4"/>',
    },
    bird: {
        color: '#4BA3E3',
        accentColor: '#2E7AB8',
        bodyPath: 'M50,75 C30,75 18,58 18,42 C18,24 32,12 50,12 C68,12 82,24 82,42 C82,58 70,75 50,75Z',
        earPath: '',
        eyeL: { cx: 38, cy: 36 },
        eyeR: { cx: 62, cy: 36 },
        nose: { cx: 50, cy: 47, r: 0 },
        mouthIdle: 'M42,48 L50,54 L58,48',
        mouthActive: 'M40,46 L50,58 L60,46',
        extras: '<polygon points="42,48 50,54 58,48" fill="#F0A030" class="avatar-beak"/>',
    },
    horse: {
        color: '#B07840',
        accentColor: '#7A5020',
        bodyPath: 'M50,80 C30,80 18,62 18,42 C18,18 32,5 50,5 C68,5 82,18 82,42 C82,62 70,80 50,80Z',
        earPath: 'M25,18 C22,5 30,2 35,14Z M75,18 C78,5 70,2 65,14Z',
        eyeL: { cx: 36, cy: 34 },
        eyeR: { cx: 64, cy: 34 },
        nose: { cx: 50, cy: 58, r: 0 },
        mouthIdle: 'M38,62 Q50,66 62,62',
        mouthActive: 'M36,60 Q50,72 64,60',
        extras: '<ellipse cx="42" cy="56" rx="3" ry="2" fill="#333" opacity="0.4"/><ellipse cx="58" cy="56" rx="3" ry="2" fill="#333" opacity="0.4"/>',
    },
    cow: {
        color: '#F5F5F0',
        accentColor: '#333333',
        bodyPath: 'M50,78 C28,78 15,58 15,42 C15,20 30,8 50,8 C70,8 85,20 85,42 C85,58 72,78 50,78Z',
        earPath: 'M15,30 C5,25 5,35 18,36Z M85,30 C95,25 95,35 82,36Z',
        eyeL: { cx: 36, cy: 36 },
        eyeR: { cx: 64, cy: 36 },
        nose: { cx: 50, cy: 55, r: 0 },
        mouthIdle: 'M40,60 Q50,64 60,60',
        mouthActive: 'M38,58 Q50,70 62,58',
        extras: '<ellipse cx="50" cy="56" rx="12" ry="8" fill="#FFD0CA" opacity="0.6"/><circle cx="44" cy="55" r="2" fill="#333" opacity="0.3"/><circle cx="56" cy="55" r="2" fill="#333" opacity="0.3"/><ellipse cx="35" cy="24" rx="8" ry="6" fill="#333" opacity="0.15"/><ellipse cx="68" cy="28" rx="6" ry="5" fill="#333" opacity="0.15"/>',
    },
    frog: {
        color: '#5BC75B',
        accentColor: '#2E8B2E',
        bodyPath: 'M50,78 C25,78 12,58 12,45 C12,25 28,12 50,12 C72,12 88,25 88,45 C88,58 75,78 50,78Z',
        earPath: '',
        eyeL: { cx: 32, cy: 24 },
        eyeR: { cx: 68, cy: 24 },
        nose: { cx: 50, cy: 48, r: 0 },
        mouthIdle: 'M30,56 Q50,62 70,56',
        mouthActive: 'M28,54 Q50,72 72,54',
        extras: '<circle cx="32" cy="22" r="10" fill="#7EE87E" /><circle cx="68" cy="22" r="10" fill="#7EE87E" />',
    },
    pig: {
        color: '#FFB6C1',
        accentColor: '#FF6B8A',
        bodyPath: 'M50,78 C28,78 15,58 15,42 C15,22 30,10 50,10 C70,10 85,22 85,42 C85,58 72,78 50,78Z',
        earPath: 'M20,28 C10,15 22,8 30,22Z M80,28 C90,15 78,8 70,22Z',
        eyeL: { cx: 38, cy: 36 },
        eyeR: { cx: 62, cy: 36 },
        nose: { cx: 50, cy: 52, r: 0 },
        mouthIdle: 'M42,60 Q50,64 58,60',
        mouthActive: 'M40,58 Q50,70 60,58',
        extras: '<ellipse cx="50" cy="52" rx="10" ry="7" fill="#FF8DAA"/><circle cx="46" cy="51" r="2" fill="#CC5070"/><circle cx="54" cy="51" r="2" fill="#CC5070"/>',
    },
    elephant: {
        color: '#9CAAB8',
        accentColor: '#6B7D8D',
        bodyPath: 'M50,80 C25,80 10,60 10,42 C10,18 28,5 50,5 C72,5 90,18 90,42 C90,60 75,80 50,80Z',
        earPath: 'M10,40 C-5,25 -2,55 12,50Z M90,40 C105,25 102,55 88,50Z',
        eyeL: { cx: 35, cy: 34 },
        eyeR: { cx: 65, cy: 34 },
        nose: { cx: 50, cy: 55, r: 0 },
        mouthIdle: 'M44,62 Q50,66 56,62',
        mouthActive: 'M42,60 Q50,72 58,60',
        extras: '<path d="M50,50 Q48,65 44,78 Q50,80 56,78 Q52,65 50,50" fill="#8899A8" class="avatar-trunk"/>',
    },
    lion: {
        color: '#E8A838',
        accentColor: '#C47F1A',
        bodyPath: 'M50,75 C30,75 18,58 18,42 C18,22 32,10 50,10 C68,10 82,22 82,42 C82,58 70,75 50,75Z',
        earPath: 'M22,26 C18,14 28,10 32,22Z M78,26 C82,14 72,10 68,22Z',
        eyeL: { cx: 38, cy: 38 },
        eyeR: { cx: 62, cy: 38 },
        nose: { cx: 50, cy: 50, r: 4 },
        mouthIdle: 'M40,56 Q50,60 60,56',
        mouthActive: 'M36,54 Q50,68 64,54',
        extras: '<circle cx="50" cy="44" r="38" fill="none" stroke="#C47F1A" stroke-width="6" opacity="0.3" stroke-dasharray="4 3" class="avatar-mane"/>',
    },
    sheep: {
        color: '#F5F0E8',
        accentColor: '#D0C8B8',
        bodyPath: 'M50,78 C28,78 15,58 15,42 C15,22 30,10 50,10 C70,10 85,22 85,42 C85,58 72,78 50,78Z',
        earPath: 'M18,36 C8,30 8,42 20,40Z M82,36 C92,30 92,42 80,40Z',
        eyeL: { cx: 38, cy: 38 },
        eyeR: { cx: 62, cy: 38 },
        nose: { cx: 50, cy: 52, r: 3 },
        mouthIdle: 'M42,58 Q50,62 58,58',
        mouthActive: 'M40,56 Q50,68 60,56',
        extras: '<circle cx="30" cy="18" r="6" fill="#F5F0E8" opacity="0.8"/><circle cx="42" cy="12" r="7" fill="#F5F0E8" opacity="0.8"/><circle cx="58" cy="12" r="7" fill="#F5F0E8" opacity="0.8"/><circle cx="70" cy="18" r="6" fill="#F5F0E8" opacity="0.8"/><circle cx="50" cy="8" r="6" fill="#F5F0E8" opacity="0.8"/>',
    },
};

/**
 * Generate an animated SVG avatar for a given animal.
 * @param {string} animalId
 * @param {'idle'|'talking'|'excited'} state
 * @returns {string} SVG markup
 */
function renderAvatar(animalId, state = 'idle') {
    const def = AVATAR_DEFS[animalId] || AVATAR_DEFS.dog;
    const isActive = state !== 'idle';
    const mouth = isActive ? def.mouthActive : def.mouthIdle;
    const eyeSize = isActive && state === 'excited' ? 5 : 3.5;
    const bodyAnim = state === 'excited' ? 'avatar-bounce' :
        state === 'talking' ? 'avatar-talk' : 'avatar-idle';

    return `
    <svg viewBox="0 0 100 90" xmlns="http://www.w3.org/2000/svg" class="animal-avatar animal-avatar--${state}">
      <g class="${bodyAnim}">
        ${def.extras}
        <path d="${def.earPath}" fill="${def.accentColor}" class="avatar-ears"/>
        <path d="${def.bodyPath}" fill="${def.color}" class="avatar-body"/>
        <circle cx="${def.eyeL.cx}" cy="${def.eyeL.cy}" r="${eyeSize}" fill="#333" class="avatar-eye avatar-eye--left">
          ${state === 'talking' ? '<animate attributeName="r" values="3.5;1;3.5" dur="3s" repeatCount="indefinite"/>' : ''}
        </circle>
        <circle cx="${def.eyeR.cx}" cy="${def.eyeR.cy}" r="${eyeSize}" fill="#333" class="avatar-eye avatar-eye--right">
          ${state === 'talking' ? '<animate attributeName="r" values="3.5;1;3.5" dur="3s" begin="0.1s" repeatCount="indefinite"/>' : ''}
        </circle>
        ${def.nose.r > 0 ? `<circle cx="${def.nose.cx}" cy="${def.nose.cy}" r="${def.nose.r}" fill="#333"/>` : ''}
        <path d="${mouth}" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round" class="avatar-mouth">
          ${isActive ? `<animate attributeName="d" values="${def.mouthIdle};${def.mouthActive};${def.mouthIdle}" dur="0.6s" repeatCount="indefinite"/>` : ''}
        </path>
      </g>
    </svg>`;
}

/**
 * Inject an animated avatar into a container element.
 */
function setAvatar(container, animalId, state = 'idle') {
    container.innerHTML = renderAvatar(animalId, state);
}

export { renderAvatar, setAvatar, AVATAR_DEFS };

/**
 * share-image.js
 * Generate a shareable card image using Canvas API.
 */

/**
 * @param {{
 *   animalEmoji: string,
 *   animalName: string,
 *   text: string,
 *   mood: string,
 *   moodEmoji: string,
 *   confidence: number,
 * }} data
 * @returns {Promise<Blob>} PNG image blob
 */
async function generateShareImage(data) {
    const W = 600;
    const H = 400;
    const canvas = document.createElement('canvas');
    canvas.width = W * 2;  // 2x for retina
    canvas.height = H * 2;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    // ── Background gradient ──
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#0f0f1a');
    bgGrad.addColorStop(0.5, '#1e1040');
    bgGrad.addColorStop(1, '#0f0f1a');
    ctx.fillStyle = bgGrad;
    roundRect(ctx, 0, 0, W, H, 0);
    ctx.fill();

    // ── Glass card ──
    ctx.fillStyle = 'rgba(30, 30, 55, 0.7)';
    roundRect(ctx, 30, 30, W - 60, H - 60, 20);
    ctx.fill();

    // Card border
    ctx.strokeStyle = 'rgba(124, 92, 252, 0.3)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, 30, 30, W - 60, H - 60, 20);
    ctx.stroke();

    // ── Accent glow circle behind emoji ──
    const glowGrad = ctx.createRadialGradient(W / 2, 95, 0, W / 2, 95, 50);
    glowGrad.addColorStop(0, 'rgba(124, 92, 252, 0.25)');
    glowGrad.addColorStop(1, 'rgba(124, 92, 252, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(W / 2, 95, 50, 0, Math.PI * 2);
    ctx.fill();

    // ── Animal emoji ──
    ctx.font = '48px serif';
    ctx.textAlign = 'center';
    ctx.fillText(data.animalEmoji, W / 2, 110);

    // ── Quote marks ──
    ctx.font = 'bold 36px Outfit, system-ui, sans-serif';
    ctx.fillStyle = '#9b7dff';
    ctx.fillText('"', W / 2 - getTextWidth(ctx, data.text, 'italic 18px Outfit, system-ui, sans-serif') / 2 - 14, 168);

    // ── Translation text ──
    ctx.font = 'italic 18px Outfit, system-ui, sans-serif';
    ctx.fillStyle = '#eaeaff';
    const lines = wrapText(data.text, 440, ctx);
    let textY = 160;
    for (const line of lines) {
        ctx.fillText(line, W / 2, textY);
        textY += 26;
    }

    // Closing quote
    ctx.font = 'bold 36px Outfit, system-ui, sans-serif';
    ctx.fillStyle = '#9b7dff';
    if (lines.length > 0) {
        const lastLine = lines[lines.length - 1];
        const lastW = getTextWidth(ctx, lastLine, 'italic 18px Outfit, system-ui, sans-serif');
        ctx.fillText('"', W / 2 + lastW / 2 + 10, textY - 26 + 4);
    }

    // ── Badges row ──
    const badgeY = Math.min(textY + 20, H - 100);

    // Mood badge
    ctx.font = '600 12px Outfit, system-ui, sans-serif';
    const moodText = `${data.moodEmoji} ${data.mood}`;
    const moodW = ctx.measureText(moodText).width + 20;
    ctx.fillStyle = 'rgba(92, 255, 160, 0.15)';
    roundRect(ctx, W / 2 - moodW / 2 - 50, badgeY - 12, moodW, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#5cffa0';
    ctx.fillText(moodText, W / 2 - 50, badgeY + 4);

    // Confidence badge
    const confText = `${data.confidence}% confidence`;
    const confW = ctx.measureText(confText).width + 20;
    ctx.fillStyle = 'rgba(124, 92, 252, 0.35)';
    roundRect(ctx, W / 2 - confW / 2 + 60, badgeY - 12, confW, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#9b7dff';
    ctx.fillText(confText, W / 2 + 60, badgeY + 4);

    // ── Footer ──
    ctx.font = '600 13px Outfit, system-ui, sans-serif';
    const footGrad = ctx.createLinearGradient(W / 2 - 80, 0, W / 2 + 80, 0);
    footGrad.addColorStop(0, '#9b7dff');
    footGrad.addColorStop(1, '#ff7eb3');
    ctx.fillStyle = footGrad;
    ctx.fillText('🐾 Animal Translator', W / 2, H - 50);

    // ── Export ──
    return new Promise((resolve) => {
        canvas.toBlob((blob) => resolve(blob), 'image/png');
    });
}

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

function wrapText(text, maxWidth, ctx) {
    const words = text.split(' ');
    const lines = [];
    let current = '';
    for (const word of words) {
        const test = current ? current + ' ' + word : word;
        if (ctx.measureText(test).width > maxWidth && current) {
            lines.push(current);
            current = word;
        } else {
            current = test;
        }
    }
    if (current) lines.push(current);
    return lines;
}

function getTextWidth(ctx, text, font) {
    const prevFont = ctx.font;
    ctx.font = font;
    const w = ctx.measureText(text).width;
    ctx.font = prevFont;
    return w;
}

export { generateShareImage };

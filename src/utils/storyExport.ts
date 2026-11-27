import type {WeddingInstantConfig} from '../weddingConfig';

export interface StoryExportParams {
  config: WeddingInstantConfig;
  guestName?: string;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = async () => {
      try {
        if (typeof img.decode === 'function') {
          await img.decode();
        }
      } catch {
        // Proceed if decode throws on already-decoded image
      }
      resolve(img);
    };
    img.onerror = () => reject(new Error(`Could not load image: ${src}`));
    img.src = src;
  });
}

/**
 * تصدير الدعوة كصورة PNG بمقاس ستوري 1080×1920 تجمع صورة يوسف وساره والأسامي والميعاد والقاعة
 */
export async function exportWeddingStoryPng({
  config,
  guestName,
}: StoryExportParams): Promise<Blob> {
  if (typeof document !== 'undefined' && document.fonts) {
    await Promise.all([
      document.fonts.ready,
      document.fonts.load('400 72px "Aref Ruqaa"').catch(() => {}),
      document.fonts.load('400 36px "IBM Plex Sans Arabic"').catch(() => {}),
      document.fonts.load('600 40px "IBM Plex Sans Arabic"').catch(() => {}),
      document.fonts.load('700 44px "IBM Plex Sans Arabic"').catch(() => {}),
    ]);
  }

  const photo = await loadImageElement(config.couplePhotoPath.trim());

  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable');
  }

  // Deep burgundy radial backdrop
  const bgGrad = ctx.createRadialGradient(W / 2, H * 0.36, 80, W / 2, H * 0.45, H * 0.72);
  bgGrad.addColorStop(0, '#6B1728');
  bgGrad.addColorStop(0.55, '#4B0E1A');
  bgGrad.addColorStop(1, '#2D070F');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle matte grain on story backdrop
  for (let i = 0; i < 2400; i++) {
    const gx = (i * 193) % W;
    const gy = (i * 317) % H;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(252,249,242,0.025)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(gx, gy, 2, 2);
  }

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';

  // Top optional guest welcome line above the Polaroid
  const cleanGuest = guestName?.trim();
  if (cleanGuest) {
    ctx.fillStyle = '#F3EAD4';
    ctx.font = '600 36px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(`يا ${cleanGuest}، مستنيينك في فرحنا`, W / 2, 130);
  } else {
    ctx.fillStyle = '#E8DCC3';
    ctx.font = '500 32px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText('مستنيينك في فرحنا', W / 2, 130);
  }

  // Polaroid Frame Dimensions (preserving natural aspect ratio of photo completely)
  const cardWidth = 820;
  const sidePad = 42;
  const topPad = 42;
  const bottomPad = 195;

  const innerPhotoMaxW = cardWidth - sidePad * 2;
  const aspect = photo.naturalHeight / photo.naturalWidth;
  // Clamp photo height cleanly so details below have ample breathing space
  const maxPhotoH = 980;
  let drawPhotoW = innerPhotoMaxW;
  let drawPhotoH = Math.round(drawPhotoW * aspect);
  if (drawPhotoH > maxPhotoH) {
    drawPhotoH = maxPhotoH;
    drawPhotoW = Math.round(drawPhotoH / aspect);
  }

  const cardHeight = topPad + drawPhotoH + bottomPad;
  const cardCenterX = W / 2;
  const cardTopY = 185;
  const cardCenterY = cardTopY + cardHeight / 2;

  ctx.save();
  ctx.translate(cardCenterX, cardCenterY);
  ctx.rotate((-1.5 * Math.PI) / 180);

  // Drop shadow behind Polaroid
  ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 24;

  // Warm white Polaroid card
  ctx.fillStyle = '#FCF9F2';
  ctx.fillRect(-cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight);

  // Clear shadow before drawing photo & text
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Photo inner aperture background
  const photoX = -drawPhotoW / 2;
  const photoY = -cardHeight / 2 + topPad;
  ctx.fillStyle = '#EFE7D6';
  ctx.fillRect(photoX - 2, photoY - 2, drawPhotoW + 4, drawPhotoH + 4);

  // Draw full couple photo preserving original faces & aspect ratio
  ctx.drawImage(photo, photoX, photoY, drawPhotoW, drawPhotoH);

  // Subtle inner frame hairline
  ctx.strokeStyle = 'rgba(75, 14, 26, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(photoX, photoY, drawPhotoW, drawPhotoH);

  // Couple Signature on wide bottom Polaroid margin
  ctx.fillStyle = '#3B0B15';
  ctx.font = '400 74px "Aref Ruqaa", serif';
  ctx.fillText(
    config.coupleNames,
    0,
    -cardHeight / 2 + topPad + drawPhotoH + 122
  );

  ctx.restore();

  // Wedding Details cleanly positioned below Polaroid
  let detailY = cardTopY + cardHeight + 92;

  const dateLine = [
    config.weddingDayLabel.trim(),
    config.weddingDateDisplay.trim(),
  ]
    .filter(Boolean)
    .join(' · ');
  const timeLine = config.weddingTime.trim();
  const venueLine = [config.venueName.trim(), config.venueAddress.trim()]
    .filter(Boolean)
    .join(' — ');

  if (dateLine || timeLine || venueLine) {
    // Subtle hairline divider
    ctx.strokeStyle = 'rgba(243, 234, 212, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 140, detailY - 46);
    ctx.lineTo(W / 2 + 140, detailY - 46);
    ctx.stroke();

    if (dateLine) {
      ctx.fillStyle = '#FCF9F2';
      ctx.font = '700 42px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(dateLine, W / 2, detailY);
      detailY += 62;
    }

    if (timeLine) {
      ctx.fillStyle = '#EBDDC2';
      ctx.font = '500 36px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(`الساعة ${timeLine}`, W / 2, detailY);
      detailY += 64;
    }

    if (venueLine) {
      ctx.fillStyle = '#FCF9F2';
      ctx.font = '600 38px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(venueLine, W / 2, detailY);
    }
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('Failed to generate PNG story'));
      }
    }, 'image/png');
  });
}

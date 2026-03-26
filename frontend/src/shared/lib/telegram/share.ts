import WebApp from '@twa-dev/sdk';
import { WorkoutShareCard } from '../../../entities/workout/model/types';

function canUseTelegramShare(): boolean {
  return typeof WebApp !== 'undefined' && typeof WebApp.openTelegramLink === 'function';
}

async function svgToPngFile(svg: string, fileName: string): Promise<File | null> {
  if (typeof window === 'undefined') {
    return null;
  }

  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Не удалось загрузить SVG карточку'));
      image.src = objectUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = img.width || 1200;
    canvas.height = img.height || 630;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return null;
    }

    ctx.drawImage(img, 0, 0);

    const pngBlob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((result) => resolve(result), 'image/png');
    });

    if (!pngBlob) {
      return null;
    }

    return new File([pngBlob], fileName, { type: 'image/png' });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function shareWorkoutToTelegram(card: WorkoutShareCard): Promise<'telegram' | 'share' | 'copied'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    const imageFile = await svgToPngFile(card.imageSvg, `workout-${card.workoutDate}.png`);
    if (imageFile && navigator.canShare?.({ files: [imageFile] })) {
      try {
        await navigator.share({
          text: card.telegramText,
          files: [imageFile],
        });
        return 'share';
      } catch {
        // Continue to other fallbacks.
      }
    }
  }

  if (canUseTelegramShare()) {
    try {
      WebApp.openTelegramLink(card.telegramShareUrl);
      return 'telegram';
    } catch {
      // Continue to browser fallbacks.
    }
  }

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        text: card.telegramText,
      });
      return 'share';
    } catch {
      // Continue to clipboard fallback.
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(card.telegramText);
    return 'copied';
  }

  throw new Error('Не удалось открыть или скопировать результат тренировки');
}

import { describe, expect, it } from 'vitest';
import { MUSIC_RELEASES } from '@/lib/music-catalog';

describe('Music release matching', () => {
  it.each([
    ['yanyabmizda', 'Kadirov Bobur', 'De6Yoq1hflF'],
    ['u-gozal-toshkenli', 'Asadbek Khusanov', 'De8oSn3BVnJ'],
    ['oh-sevaman-yor', 'Kadirov Bobur', 'De3x_XshxIh'],
  ])('%s is matched to %s and its own reel', (id, artist, reel) => {
    const release = MUSIC_RELEASES.find(track => track.id === id);
    expect(release?.artist).toBe(artist);
    expect(release?.reel).toContain(`/reel/${reel}/`);
    expect(release?.premiered).toBe(true);
    expect(release?.audio).toMatch(/\.mp3$/);
  });
  it('Aura Band has a teaser but no premiere audio yet', () => {
    const release = MUSIC_RELEASES.find(track => track.id === 'ayt-nega');
    expect(release?.artist).toBe('Aura Band');
    expect(release?.premiered).toBe(false);
    expect(release?.audio).toBeNull();
    expect(release?.reel).toContain('/reel/Df6tKXixGtT/');
  });
});
import yanyabmizda from '@/assets/yanyabmizda.mp3';
import toshkenli from '@/assets/u-gozal-toshkenli.mp3';
import sevaman from '@/assets/oh-sevaman-yor.mp3';

export const MUSIC_RELEASES = [
  { id: 'yanyabmizda', title: 'Yanyabmizda', artist: 'Kadirov Bobur', audio: yanyabmizda, premiered: true, reel: 'https://www.instagram.com/reel/De6Yoq1hflF/?cnvx=bW1nYnQxb3R0aHVw' },
  { id: 'u-gozal-toshkenli', title: 'U go‘zal Toshkenli', artist: 'Asadbek Khusanov', audio: toshkenli, premiered: true, reel: 'https://www.instagram.com/reel/De8oSn3BVnJ/?bqrl=dmEwc2hscGlqZHo5' },
  { id: 'oh-sevaman-yor', title: 'Oh sevaman yor', artist: 'Kadirov Bobur', audio: sevaman, premiered: true, reel: 'https://www.instagram.com/reel/De3x_XshxIh/?dmpr=dGVkZmg3c3h0azZv' },
  { id: 'ayt-nega', title: 'Ayt nega', artist: 'Aura Band', audio: null, premiered: false, reel: 'https://www.instagram.com/reel/Df6tKXixGtT/?evlk=aTNwaWwwaWRkZzky' },
] as const;
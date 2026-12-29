import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parsePageFromHash,
  sanitizarUrl,
  sanitizarImagenUrl,
  normalizarNumeroWa,
  construirEmbedGoogleMaps,
  construirMensajeContratacion,
  construirUrlWhatsApp,
  extraerIdYouTube,
  construirUrlEmbedYouTube,
  construirUrlWatchYouTube,
  formatDateUy,
  mergeConDefecto,
  DEFAULT_SITE_CONFIG,
} from './siteLogic';

test('parsePageFromHash resolves all 5 valid routes and defaults to inicio', () => {
  assert.equal(parsePageFromHash('#inicio'), 'inicio');
  assert.equal(parsePageFromHash('#proximo-show'), 'proximo-show');
  assert.equal(parsePageFromHash('#/la-banda'), 'la-banda');
  assert.equal(parsePageFromHash('#musica-redes'), 'musica-redes');
  assert.equal(parsePageFromHash('#contrataciones'), 'contrataciones');
  assert.equal(parsePageFromHash('#pagina-inexistente'), 'inicio');
  assert.equal(parsePageFromHash(''), 'inicio');
});

test('sanitizarUrl allows https and rejects unsafe schemes', () => {
  assert.equal(
    sanitizarUrl('https://www.instagram.com/consecuenciaoficialok/', 'https://fallback.uy'),
    'https://www.instagram.com/consecuenciaoficialok/'
  );
  assert.equal(sanitizarUrl('javascript:alert(1)', 'https://fallback.uy'), 'https://fallback.uy');
  assert.equal(sanitizarUrl('', 'https://fallback.uy'), 'https://fallback.uy');
});

test('normalizarNumeroWa strips formatting and preserves fallback when invalid', () => {
  assert.equal(normalizarNumeroWa('+598 93 850 052'), '59893850052');
  assert.equal(normalizarNumeroWa('093 850 052'), '093850052');
  assert.equal(normalizarNumeroWa('1234'), DEFAULT_SITE_CONFIG.contact.phoneWa);
});

test('construirEmbedGoogleMaps extracts iframe src or generates embed URL', () => {
  const fromIframe = '<iframe src="https://www.google.com/maps/embed?pb=!1m18"></iframe>';
  assert.equal(
    construirEmbedGoogleMaps(fromIframe, 'Plaza', 'Sarandí', 'Maldonado'),
    'https://www.google.com/maps/embed?pb=!1m18'
  );
  const generated = construirEmbedGoogleMaps('', 'Plaza San Fernando', 'Sarandí', 'Maldonado');
  assert.ok(generated.startsWith('https://maps.google.com/maps?q='));
  assert.ok(generated.includes('output=embed'));
});

test('formatDateUy and construirMensajeContratacion format WhatsApp inquiry properly', () => {
  assert.equal(formatDateUy('2026-02-14'), '14/02/2026');
  const msg = construirMensajeContratacion({
    eventType: 'Casamiento',
    date: '2026-02-14',
    city: 'Punta del Este',
    name: 'Lucía Rodríguez',
  });
  assert.ok(msg.includes('14/02/2026'));
  assert.ok(msg.includes('Casamiento'));
  assert.ok(msg.includes('contratación'));
  const waUrl = construirUrlWhatsApp('59893850052', msg);
  assert.ok(waUrl.startsWith('https://wa.me/59893850052?text='));
});

test('mergeConDefecto handles partial or corrupted state safely', () => {
  const merged = mergeConDefecto({
    hero: { enabled: false, mode: 'other' },
    nextConcert: { venue: '  Teatro Cantegril  ' },
    contact: { youtube: 'javascript:evil()' },
  });
  assert.equal(merged.hero.enabled, false);
  assert.equal(merged.hero.mode, 'concert');
  assert.equal(merged.nextConcert.venue, 'Teatro Cantegril');
  assert.equal(merged.nextConcert.city, DEFAULT_SITE_CONFIG.nextConcert.city);
  assert.equal(merged.contact.youtube, DEFAULT_SITE_CONFIG.contact.youtube);
  assert.equal(merged.upcomingShows.length, 3);
  assert.equal(merged.members.length, 6);
});

test('sanitizarImagenUrl allows relative /assets, https, and safe base64 image uploads while rejecting unsafe schemes', () => {
  assert.equal(sanitizarImagenUrl('/assets/aistudio/foto.png'), '/assets/aistudio/foto.png');
  assert.equal(sanitizarImagenUrl('https://cdn.ejemplo.uy/foto.jpg'), 'https://cdn.ejemplo.uy/foto.jpg');
  assert.equal(
    sanitizarImagenUrl('data:image/webp;base64,UklGRh4AAABXRUJQVlA4'),
    'data:image/webp;base64,UklGRh4AAABXRUJQVlA4'
  );
  assert.equal(sanitizarImagenUrl('data:image/svg+xml;base64,PHN2Zz4='), null);
  assert.equal(sanitizarImagenUrl('data:text/html;base64,PGh0bWw+'), null);
  assert.equal(sanitizarImagenUrl('   '), null);
  assert.equal(sanitizarImagenUrl(null), null);
  assert.equal(sanitizarImagenUrl('javascript:alert(1)'), null);
  assert.equal(sanitizarImagenUrl('//evil.com/x.png'), null);
});

test('mergeConDefecto preserves edited members, hero texts, backgrounds, and gallery safely', () => {
  const custom = mergeConDefecto({
    hero: { headlinePrefix: 'Cumbia en vivo en', headlineHighlight: 'Uruguay.', subtitle: 'Show completo' },
    band: { bio: 'Bio editada', groupPhoto: null },
    backgrounds: { homeNextShow: null },
    members: [
      { id: 'm1', name: 'Patricia Pérez', role: 'Vocalista', description: 'Voz líder', imageUrl: 'https://x.uy/p.jpg' },
      { id: 'm2', name: 'Nuevo', role: 'Guitarra', description: 'Arreglos', imageUrl: '' },
    ],
    gallery: [{ id: 'g1', src: 'data:image/webp;base64,AAAA', alt: 'Vivo', caption: 'Maldonado' }],
  });
  assert.equal(custom.hero.headlinePrefix, 'Cumbia en vivo en');
  assert.equal(custom.hero.headlineHighlight, 'Uruguay.');
  assert.equal(custom.band.bio, 'Bio editada');
  assert.equal(custom.band.groupPhoto, null);
  assert.equal(custom.backgrounds.homeNextShow, null);
  assert.equal(custom.backgrounds.homeBooking, DEFAULT_SITE_CONFIG.backgrounds.homeBooking);
  assert.equal(custom.members.length, 2);
  assert.equal(custom.members[0].imageUrl, 'https://x.uy/p.jpg');
  assert.equal(custom.members[1].imageUrl, null);
  assert.equal(custom.gallery.length, 1);
  assert.equal(custom.gallery[0].src, 'data:image/webp;base64,AAAA');

  const empty = mergeConDefecto({ members: [], gallery: [] });
  assert.equal(empty.members.length, 6);
  assert.equal(empty.members[0].name, 'Patricia Pérez');
  assert.equal(empty.gallery.length, DEFAULT_SITE_CONFIG.gallery.length);
  assert.equal(empty.videos.length, 11);
});

test('extraerIdYouTube parses IDs from watch, youtu.be, shorts, embed, and raw IDs', () => {
  assert.equal(extraerIdYouTube('9E5pS7njlNw'), '9E5pS7njlNw');
  assert.equal(extraerIdYouTube('https://www.youtube.com/watch?v=9E5pS7njlNw&t=12s'), '9E5pS7njlNw');
  assert.equal(extraerIdYouTube('https://youtu.be/7rjP5ogB3UY?si=abc'), '7rjP5ogB3UY');
  assert.equal(extraerIdYouTube('https://www.youtube.com/shorts/Ap_82mezuwk'), 'Ap_82mezuwk');
  assert.equal(extraerIdYouTube('https://www.youtube.com/embed/47r8nw1pHpo'), '47r8nw1pHpo');
  assert.equal(extraerIdYouTube('https://evil.example/video'), null);
  assert.equal(extraerIdYouTube(''), null);

  assert.equal(
    construirUrlEmbedYouTube('9E5pS7njlNw', true),
    'https://www.youtube.com/embed/9E5pS7njlNw?rel=0&modestbranding=1&autoplay=1'
  );
  assert.equal(
    construirUrlWatchYouTube('9E5pS7njlNw'),
    'https://www.youtube.com/watch?v=9E5pS7njlNw'
  );
});

test('mergeConDefecto normalizes custom videos and filters invalid IDs', () => {
  const merged = mergeConDefecto({
    videos: [
      { id: 'https://youtu.be/9E5pS7njlNw', title: 'Tema 1', duration: '4:25', tag: 'Oficial' },
      { id: 'invalido', title: 'Inválido' },
    ],
  });
  assert.equal(merged.videos.length, 1);
  assert.equal(merged.videos[0].id, '9E5pS7njlNw');
  assert.equal(merged.videos[0].title, 'Tema 1');
});

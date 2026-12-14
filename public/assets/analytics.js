/* Google Analytics for the company site (property brillianttiger.io, G-PKM6YMSG66).
   Loads only on the live hosts listed in data-hosts; a local preview and automated browsers are not counted.
   Advertising signals stay off. Besides page views (and GA's enhanced measurement), it counts what visitors do:
   menu and in-page links, language change, theme change, product and GitHub links, email, and each section seen. */
(function () {
  'use strict';
  var tag = document.currentScript;
  var id = tag ? tag.getAttribute('data-id') : '';
  var hosts = ((tag && tag.getAttribute('data-hosts')) || '').split(' ');
  if (!/^G-[A-Z0-9]+$/.test(id || '') || hosts.indexOf(location.hostname) < 0 || navigator.webdriver) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false });
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
  document.head.appendChild(s);

  var lang = document.documentElement.lang || 'en';
  function send(name, params) {
    var p = params || {};
    p.page_lang = lang;
    gtag('event', name, p);
  }
  function clean(text) { return (text || '').replace(/\s+/g, ' ').trim().slice(0, 80); }

  function start() {
    document.addEventListener('click', function (event) {
      var el = event.target && event.target.closest ? event.target.closest('a, button') : null;
      if (!el) return;
      var label = clean(el.getAttribute('aria-label') || el.textContent);
      var box = el.closest('[id], header, footer');
      var section = box ? (box.id || box.tagName.toLowerCase()) : 'page';
      if (el.tagName === 'BUTTON') {
        if (/theme/i.test(el.className + ' ' + (el.getAttribute('aria-label') || '') + ' ' + Object.keys(el.dataset).join(' '))) {
          send('theme_change', { section: section });
        } else {
          send('button_click', { label: label, section: section });
        }
        return;
      }
      var href = el.getAttribute('href') || '';
      var card = el.closest('[data-product], .card');
      if (el.hasAttribute('hreflang')) {
        send('language_change', { to_lang: el.getAttribute('hreflang'), section: section });
      } else if (/^mailto:/.test(href)) {
        send('email_click', { section: section });
      } else if (el.hostname && el.hostname !== location.hostname) {
        var params = { label: label, target: el.hostname + el.pathname, section: section };
        if (card) params.product = card.getAttribute('data-product') || card.id || '';
        send(/(^|\.)github\.com$/.test(el.hostname) ? 'github_click' : 'outbound_click', params);
      } else if (href.charAt(0) === '#') {
        send('nav_click', { label: label, target: href, section: section });
      }
    });
    if (!('IntersectionObserver' in window)) return;
    var seen = {};
    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var name = entry.target.id;
        if (!entry.isIntersecting || seen[name]) return;
        seen[name] = true;
        watcher.unobserve(entry.target);
        send('section_view', { section: name });
      });
    }, { threshold: 0.35 });
    Array.prototype.slice.call(document.querySelectorAll('section[id]')).forEach(function (el) { watcher.observe(el); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

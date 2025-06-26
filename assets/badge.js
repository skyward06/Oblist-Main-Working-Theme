(function () {
  const script = document.currentScript;
  const artistId = script.getAttribute('data-oblist-id');
  const theme = (script.getAttribute('data-theme') || 'light').toLowerCase();
  const size = (script.getAttribute('data-size') || 'small').toLowerCase();

  const refHost = window.location.hostname.replace(/^www\./, '');
  const baseUrl = "https://oblist.com";
  const path = artistId ? `/collections/${artistId}` : '';
  const fullUrl = `${baseUrl}${path}?utm_source=${refHost}&utm_medium=badge&utm_campaign=artist-badge`;

  const svgMap = {
    "small_light": "https://cdn.shopify.com/s/files/1/0671/5290/4457/files/small_badge_white.svg?v=1742915778",
    "small_dark": "https://cdn.shopify.com/s/files/1/0671/5290/4457/files/small_badge_black.svg?v=1742915778",
    "large_light": "https://cdn.shopify.com/s/files/1/0671/5290/4457/files/large_badge_white.svg?v=1742915778",
    "large_dark": "https://cdn.shopify.com/s/files/1/0671/5290/4457/files/large_badge_black.svg?v=1742915778"
  };

  const key = `${size}_${theme}`;
  const badgeSrc = svgMap[key] || svgMap["small_light"];

  const link = document.createElement('a');
  link.href = fullUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';

  const img = document.createElement('img');
  img.src = badgeSrc;
  img.alt = 'Curated Artist on The Oblist';
  img.style.display = 'inline-block';
  img.width = size === 'large' ? 200 : 160;
  img.height = size === 'large' ? 60 : 48;

  link.appendChild(img);
  script.parentNode.insertBefore(link, script.nextSibling);
})();

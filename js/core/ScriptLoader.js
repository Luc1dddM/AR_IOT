/** @type {Map<string, Promise<void>>} */
const _cache = new Map();

/**
 * Inject a `<script>` tag and return a Promise that resolves on load.
 * Duplicate calls for the same URL share the same Promise.
 *
 * @param {string} src — absolute URL of the script
 * @returns {Promise<void>}
 */
export function loadScript(src) {
  if (_cache.has(src)) return _cache.get(src);

  const promise = new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src;
    el.onload  = () => resolve();
    el.onerror = () => reject(new Error(`Failed to load script: ${src}`));
    document.head.appendChild(el);
  });

  _cache.set(src, promise);
  return promise;
}

import DOMPurify from 'dompurify';

const ALLOWED_TAGS = ['h3', 'p', 'ul', 'li', 'strong'];

export function sanitizeProductHtml(dirtyHtml) {
  if (!dirtyHtml) return '';
  return DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS,
    ALLOWED_ATTR: [],
  });
}

// Configuration for sanitize-html, suitable for typical TinyMCE output.
// Adjust allowed tags and attributes as needed for your use case.

export const sanitizeOptions = {
  allowedTags: [
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'p', 'a', 'ul', 'ol', 'nl',
    'li', 'b', 'i', 'strong', 'em', 'strike', 'code', 'hr', 'br', 'div',
    'table', 'thead', 'caption', 'tbody', 'tr', 'th', 'td', 'pre', 'img', 'span'
  ],
  allowedAttributes: {
    a: ['href', 'name', 'target', 'class'],
    img: ['src', 'srcset', 'alt', 'title', 'width', 'height', 'loading', 'class', 'style'],
    // Allow 'class' and 'style' attributes on all tags
    '*': ['class', 'style'] 
  },
  // Additional security settings
  selfClosing: ['img', 'br', 'hr', 'area', 'base', 'basefont', 'input', 'link', 'meta'],
  // Automatically add target="_blank" and rel="noopener noreferrer" to all links
  transformTags: {
    'a': function(tagName, attribs) {
        return {
            tagName: 'a',
            attribs: {
                ...attribs,
                target: '_blank',
                rel: 'noopener noreferrer'
            }
        };
    },
  },
  // Filter out dangerous URL schemes (e.g., javascript:)
  allowedSchemes: ['http', 'https', 'ftp', 'mailto', 'tel'],
  allowedSchemesByTag: {},
  allowedSchemesAppliedToAttributes: ['href', 'src', 'cite'],
  allowProtocolRelative: true,
  enforceHtmlBoundary: true,
}; 
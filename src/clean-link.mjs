const trackingParameters = new Set([
  'dclid', 'fbclid', 'gbraid', 'gclid', 'igsh', 'igshid', 'li_fat_id',
  'mc_cid', 'mc_eid', 'msclkid', 'ttclid', 'twclid', 'wbraid',
]);

const sensitiveParameters = new Set([
  'access_token', 'api_key', 'apikey', 'auth_token', 'authorization',
  'client_secret', 'id_token', 'key-pair-id', 'mcp_token', 'oauth_token',
  'password', 'refresh_token', 'sig', 'signature', 'token',
  'x-amz-credential', 'x-amz-security-token', 'x-amz-signature',
  'x-goog-credential', 'x-goog-signature',
]);

function getParameterName(pair) {
  const equals = pair.indexOf('=');
  const name = equals === -1 ? pair : pair.slice(0, equals);
  return decodeURIComponent(name.replaceAll('+', ' ')).toLowerCase();
}

export function cleanLink(input) {
  const link = input.trim();
  if (!/^https?:\/\/[^/?#]/i.test(link) || /[\s\\\u0000-\u001f\u007f]/u.test(link)) {
    return { kind: 'invalid' };
  }

  try {
    const url = new URL(link);
    if (url.username || url.password) {
      return { kind: 'sensitive' };
    }

    // Split the original text to preserve percent encoding and query order.
    const hashIndex = link.indexOf('#');
    const beforeHash = hashIndex === -1 ? link : link.slice(0, hashIndex);
    const hash = hashIndex === -1 ? '' : link.slice(hashIndex);
    const questionIndex = beforeHash.indexOf('?');
    const query = questionIndex === -1 ? '' : beforeHash.slice(questionIndex + 1);
    const pairs = query.split('&');
    const names = pairs.map(getParameterName);

    // Some redirects put tokens in the fragment or a query inside the fragment.
    const fragment = hash.slice(1);
    const hashQuestionIndex = fragment.indexOf('?');
    const fragmentParts = hashQuestionIndex === -1 ? [fragment] : [fragment, fragment.slice(hashQuestionIndex + 1)];
    const hashNames = fragmentParts.flatMap(part => part.split('&'))
      .filter(pair => pair.includes('='))
      .map(getParameterName);
    if (names.concat(hashNames).some(name => sensitiveParameters.has(name))) {
      return { kind: 'sensitive' };
    }

    const kept = pairs.filter((_, index) => {
      const name = names[index];
      return !trackingParameters.has(name) && !name.startsWith('utm_');
    });
    if (kept.length === pairs.length) {
      return { kind: 'ok', link };
    }

    const cleanedQuery = kept.join('&');
    const replacement = cleanedQuery ? `?${cleanedQuery}` : '';
    return { kind: 'ok', link: `${beforeHash.slice(0, questionIndex)}${replacement}${hash}` };
  } catch (error) {
    if (error instanceof TypeError || error instanceof URIError) {
      return { kind: 'invalid' };
    }
    throw error;
  }
}

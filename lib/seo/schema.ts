import { SITE_NAME, SITE_URL } from '@/lib/constants';

export function constructSchema(type: 'Organization' | 'WebSite' | 'Article' | 'CollectionPage', data: any) {
  const base = {
    '@context': 'https://schema.org',
    '@type': type,
  };

  if (type === 'Organization') {
    return {
      ...base,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      sameAs: [],
    };
  }

  if (type === 'WebSite') {
    return {
      ...base,
      name: SITE_NAME,
      url: SITE_URL,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    };
  }

  if (type === 'Article') {
    return {
      ...base,
      headline: data.title,
      description: data.description,
      image: data.image,
      author: {
        '@type': 'Person',
        name: data.author,
      },
      datePublished: data.publishedAt,
    };
  }

  return base;
}

export const seo = ({
  title,
  description,
  keywords,
  image,
  type = 'website',
}: {
  title: string
  description?: string
  keywords?: string
  image?: string
  type?: string
}) => {
  const tags = [
    { title },
    { name: 'description', content: description },
    { name: 'keywords', content: keywords },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'og:type', content: type },
    { name: 'og:title', content: title },
    { name: 'og:description', content: description },
    { name: 'og:locale', content: 'es_EC' },
    { name: 'og:site_name', content: 'Almería Residencial' },
    ...(image
      ? [
          { name: 'twitter:image', content: image },
          { name: 'twitter:card', content: 'summary_large_image' },
          { name: 'og:image', content: image },
        ]
      : []),
  ]

  return tags
}

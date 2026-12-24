import type { Metadata } from 'next';

const photographs = {
  table: ['/images/explore-v03/set-table.webp', 'A table set for a Wine With Pete gathering'],
  wine: ['/images/explore-v03/wine-table.webp', 'Wine at the table'],
  fire: ['/images/explore-v03/from-fire.webp', 'Cooking over an open fire'],
  ingredients: ['/images/explore-v03/ingredients.webp', 'Ingredients laid out for cooking'],
  seoul: ['/images/explore-v03/hero-seoul-bowl.webp', 'The Seoul Bowl Table'],
  giscours: ['/images/tables/giscours-bottles-menu.webp', 'Château Giscours bottles beside the dinner menu'],
} as const;

// Use the page's own identity for sharing. Printable versions inherit their guide.
export function editorialMetadata(
  page: Metadata & { title: string; description: string; alternates: { canonical: string } },
  photo: keyof typeof photographs,
): Metadata {
  const { title, description } = page;
  const [url, alt] = photographs[photo];
  return {
    ...page,
    openGraph: {
      title, description, url: page.alternates.canonical, siteName: 'Wine With Pete',
      type: 'website', locale: 'en_US', images: [{ url, alt }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [{ url, alt }] },
  };
}

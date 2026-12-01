export type BlogReference = {
  id: string;
  text: string;
  href: string;
};

export type BlogSection = {
  heading: string;
  paragraphs: string[];
};

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified: string;
  sections: BlogSection[];
  related: { href: string; label: string }[];
  referenceIds: string[];
};

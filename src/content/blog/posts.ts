import { blogPosts as posts01 } from "./posts-part";
import { posts02 } from "./posts-02";
import { posts03 } from "./posts-03";
import { posts04 } from "./posts-04";
import { posts05 } from "./posts-05";
import { posts06 } from "./posts-06";
import { posts07 } from "./posts-07";
import { posts08 } from "./posts-08";
import { extraSections } from "./extras";
import { extraSectionsB } from "./extras-b";
import type { BlogPost } from "./types";

export const blogPosts: BlogPost[] = [
  ...posts01,
  ...posts02,
  ...posts03,
  ...posts04,
  ...posts05,
  ...posts06,
  ...posts07,
  ...posts08,
].map((post) => {
  const added = [extraSections[post.slug], extraSectionsB[post.slug]].filter((section) => section !== undefined);
  return added.length > 0 ? { ...post, sections: [...post.sections, ...added] } : post;
});

export function getBlogPost(slug: string) {
  return blogPosts.find((post) => post.slug === slug);
}

import { GraphQLClient } from "graphql-request";
import type { IPost, IPostResponse, IPostsConnectionResponse } from "@/types/blog.type";

const hygraph = new GraphQLClient(
  process.env.HYGRAPH_ENDPOINT || "https://eu-west-2.cdn.hygraph.com/content/cmqwhm1o2018306w35k3lkbq1/master"
);

export async function getPosts(): Promise<IPost[]> {
  try {
    const data = await hygraph.request<IPostsConnectionResponse>(
      `
      query posts {
        postsConnection(orderBy: publishedAt_DESC) {
          edges {
            node {
              id
              slug
              excerpt
              thumbnail {
                url
                mimeType
              }
              localizations(locales: [ar]) {
                excerpt
                title
                content
              }
              title
              publishedAt
              createdAt
            }
          }
        }
      }
      `
    );
    return data?.postsConnection?.edges?.map((edge) => edge.node) ?? [];
  } catch {
    return [];
  }
}

export async function getPostBySlug(slug: string): Promise<IPost | null> {
  try {
    const data = await hygraph.request<IPostResponse>(
      `
      query post($slug: String!) {
        post(where: {slug: $slug}) {
          id
          slug
          excerpt
          thumbnail {
            url
            mimeType
          }
          localizations(locales: [ar]) {
            excerpt
            title
            content
          }
          content
          title
          publishedAt
          createdAt
        }
      }
      `,
      { slug }
    );
    return data?.post ?? null;
  } catch {
    return null;
  }
}

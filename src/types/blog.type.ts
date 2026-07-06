export interface IThumbnail {
  url: string;
  mimeType: string;
}

export interface ILocalization {
  excerpt: string;
  title: string;
  content: string;
}

export interface IPost {
  id: string;
  slug: string;
  excerpt: string | null;
  thumbnail: IThumbnail | null;
  localizations: ILocalization[];
  title: string;
  publishedAt: string;
  createdAt: string;
  content?: string;
}

export interface IPostsConnectionResponse {
  postsConnection: {
    edges: Array<{
      node: IPost;
    }>;
  };
}

export interface IPostResponse {
  post: IPost | null;
}

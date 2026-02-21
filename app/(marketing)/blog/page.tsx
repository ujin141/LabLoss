import { constructMetadata } from '@/lib/seo/metadata';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import { BLOG_POSTS } from '@/lib/blog-data';
import Badge from '@/components/ui/Badge';

export const metadata = constructMetadata({
  title: 'Blog - LabLoss',
  description: 'Insights on trading psychology and research methods.',
});

export default function BlogPage() {
  return (
    <div className="space-y-8 py-8">
      <div>
        <h1 className="font-display text-4xl font-bold text-text">From the Lab</h1>
        <p className="mt-2 text-muted">Research on research.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        {BLOG_POSTS.map((post) => (
          <Card key={post.slug} className="group relative flex flex-col overflow-hidden border border-border bg-panel2 p-0 transition-all hover:border-primary/50 hover:shadow-lg">
            <Link href={`/blog/${post.slug}`} className="block aspect-video w-full overflow-hidden bg-panel">
              <div className="relative h-full w-full transition-transform duration-500 group-hover:scale-105">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.image}
                  alt={post.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </Link>
            <div className="flex flex-1 flex-col p-6">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex flex-wrap gap-2">
                  {post.tags.slice(0, 2).map((tag) => (
                    <Badge key={tag} variant="outline" className="border-border text-[10px] text-muted-foreground">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <time dateTime={post.date} className="text-xs text-muted-foreground">
                  {post.date}
                </time>
              </div>
              <Link href={`/blog/${post.slug}`} className="mb-2 block flex-1">
                <h3 className="font-display text-xl font-semibold leading-tight text-text transition-colors group-hover:text-primary">
                  {post.title}
                </h3>
                <p className="mt-3 line-clamp-3 text-sm text-muted">
                  {post.excerpt}
                </p>
              </Link>
              <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                <div className="flex items-center gap-2">
                  <div className="relative h-6 w-6 shrink-0 overflow-hidden rounded-full bg-panel">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.author.image}
                      alt={post.author.name}
                      width={24}
                      height={24}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-text">{post.author.name}</span>
                    <span className="text-[10px] text-muted-foreground">{post.author.role}</span>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{post.readTime}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

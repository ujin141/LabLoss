import Link from 'next/link';
import Card from '@/components/ui/Card';
import { constructMetadata } from '@/lib/seo/metadata';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';
import { BLOG_POSTS } from '@/lib/blog-data';
import Badge from '@/components/ui/Badge';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const post = BLOG_POSTS.find((item) => item.slug === params.slug);
  return constructMetadata({
    title: post?.title || 'Lab Notes - LabLoss',
    description: post?.excerpt || 'Research-first notes from LabLoss.',
    image: post?.image,
    path: `/blog/${params.slug}`,
  });
}

export default function BlogDetailPage({ params }: { params: { slug: string } }) {
  const locale = getServerLocale();
  const post = BLOG_POSTS.find((item) => item.slug === params.slug);

  if (!post) {
    return (
      <div className="space-y-4 py-8">
        <h1 className="font-display text-3xl font-bold text-text">{t(locale, '아티클 준비 중', 'Article coming soon')}</h1>
        <p className="text-sm text-muted">
          {t(locale, '요청한 아티클이 아직 준비되지 않아 임시 안내 페이지를 표시합니다.', 'The requested article is not available yet, so a placeholder page is shown.')}
        </p>
        <Link href="/blog" className="text-sm font-semibold text-red hover:opacity-90">
          {t(locale, '블로그 목록으로', 'Back to blog')}
        </Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-4xl space-y-8 py-8">
      <div className="space-y-4">
        <Link href="/blog" className="text-sm text-muted hover:text-text transition-colors">
          ← {t(locale, '블로그 목록', 'Blog')}
        </Link>
        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <Badge key={tag} variant="outline" className="border-border text-xs text-muted-foreground">
              {tag}
            </Badge>
          ))}
        </div>
        <h1 className="font-display text-4xl font-bold text-text leading-tight md:text-5xl">{post.title}</h1>
        <div className="flex items-center gap-4 border-b border-border pb-6">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-panel">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.author.image}
              alt={post.author.name}
              width={40}
              height={40}
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-text">{post.author.name}</span>
              <span className="text-xs text-muted-foreground">• {post.readTime}</span>
            </div>
            <p className="text-xs text-muted-foreground">{post.author.role}</p>
          </div>
          <div className="ml-auto text-sm text-muted-foreground">
            <time dateTime={post.date}>{post.date}</time>
          </div>
        </div>
      </div>

      <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-panel">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={post.image}
          alt={post.title}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="prose prose-invert max-w-none text-text">
        <p className="lead text-xl text-muted-foreground">{post.excerpt}</p>
        <div className="space-y-6">
          {post.body.map((paragraph, idx) => (
            <p key={idx} className="leading-7">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
      
      <div className="mt-12 border-t border-border pt-8">
        <h3 className="mb-4 text-lg font-semibold text-text">{t(locale, '추천 아티클', 'Recommended Reading')}</h3>
        <div className="grid gap-6 md:grid-cols-2">
           {BLOG_POSTS.filter(p => p.slug !== post.slug).slice(0, 2).map(p => (
             <Link key={p.slug} href={`/blog/${p.slug}`} className="group block rounded-lg border border-border bg-panel2 p-4 hover:border-primary/50 transition-all">
               <h4 className="font-semibold text-text group-hover:text-primary transition-colors">{p.title}</h4>
               <p className="mt-2 text-sm text-muted line-clamp-2">{p.excerpt}</p>
             </Link>
           ))}
        </div>
      </div>
    </article>
  );
}

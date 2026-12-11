import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { sanitizeHTML } from '@/lib/utils/sanitize'
import { AuthHeaderServer } from '@/components/layout/auth-header-server'
import { PageFooter } from '@/components/layout/page-footer'
import { PageIntro } from '@/components/layout/page-intro'
import { Accent, Eyebrow, container, h2Class, h3Class, section, sectionInner, textLink } from '@/components/site/brand'
import { legalProse } from '@/components/site/legal'

// Reading styles for the article body (HTML from the database): the same type as the legal pages,
// plus quotes and images.
const articleProse = `${legalProse} [&_h2]:mt-10 [&_blockquote]:mt-6 [&_blockquote]:border-l-2 [&_blockquote]:border-brand-600 [&_blockquote]:pl-4 [&_blockquote]:text-navy [&_img]:mt-6 [&_img]:rounded-[14px] [&_img]:bg-photo-empty [&>*:first-child]:mt-0`

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()

  const { data: post } = await (supabase as any)
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .single() as {
      data: {
        title: string;
        slug: string;
        excerpt: string;
        content: string;
        cover_image: string | null;
        meta_title: string | null;
        meta_description: string | null;
        meta_keywords: string[] | null;
        published_at: string;
      } | null;
      error: any;
    }

  if (!post) {
    return {
      title: 'Post Not Found',
    }
  }

  return {
    title: post.meta_title || `${post.title} | Propzuri Blog`,
    description: post.meta_description || post.excerpt,
    keywords: post.meta_keywords?.join(', '),
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: post.cover_image ? [post.cover_image] : [],
      type: 'article',
      publishedTime: post.published_at,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images: post.cover_image ? [post.cover_image] : [],
    },
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: post } = await (supabase as any)
    .from('blog_posts')
    .select(`
      *,
      author:profiles!author_id(full_name, avatar_url)
    `)
    .eq('slug', slug)
    .eq('status', 'published')
    .single() as {
      data: {
        id: string;
        title: string;
        slug: string;
        excerpt: string;
        content: string;
        cover_image: string | null;
        category_id: string | null;
        published_at: string;
        updated_at: string;
        views: number;
        reading_time_minutes: number | null;
        tags: string[] | null;
        author: { full_name: string | null; avatar_url: string | null };
      } | null;
      error: any;
    }

  if (!post) {
    notFound()
  }

  // Get category
  const { data: category } = await (supabase as any)
    .from('blog_categories')
    .select('*')
    .eq('slug', (post as any).category)
    .single()

  // Get related posts
  const { data: relatedPosts } = await (supabase as any)
    .from('blog_posts')
    .select('id, title, slug, excerpt, cover_image, published_at')
    .eq('status', 'published')
    .eq('category', (post as any).category)
    .neq('id', post.id)
    .limit(3)

  // Increment views
  await (supabase
    .from('blog_posts') as any)
    .update({ views: (post.views || 0) + 1 })
    .eq('id', post.id)

  // JSON-LD structured data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: post.cover_image,
    datePublished: post.published_at,
    dateModified: post.updated_at,
    author: {
      '@type': 'Person',
      name: post.author?.full_name || 'Propzuri Team',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Propzuri',
    },
  }

  const date = new Date(post.published_at).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="min-h-screen bg-white text-charcoal">
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <AuthHeaderServer />

      <main>
        <PageIntro eyebrow={category?.name || 'Blog'} title={post.title} text={post.excerpt || undefined}>
          <p className="text-[15px] text-graphite">
            {post.author?.full_name || 'Propzuri Team'}
            <span aria-hidden="true"> · </span>
            {date}
            {post.reading_time_minutes && (
              <>
                <span aria-hidden="true"> · </span>
                {post.reading_time_minutes} min read
              </>
            )}
          </p>
        </PageIntro>

        {/* Cover Image */}
        {post.cover_image && (
          <div className={container}>
            <div className="relative aspect-[16/9] max-w-[960px] overflow-hidden rounded-[14px] bg-photo-empty">
              <Image
                src={post.cover_image}
                alt={post.title}
                fill
                sizes="(min-width: 1024px) 960px, 100vw"
                className="object-cover"
                priority
              />
            </div>
          </div>
        )}

        {/* Content */}
        <article className={`${container} py-12 md:py-16`}>
          {/* Content - Sanitized to prevent XSS attacks */}
          <div
            className={`max-w-[720px] ${articleProse}`}
            dangerouslySetInnerHTML={{ __html: sanitizeHTML(post.content) }}
          />

          {post.tags && post.tags.length > 0 && (
            <p className="mt-10 max-w-[720px] border-t border-hairline pt-6 text-[15px] text-graphite">
              Tags: {post.tags.join(', ')}
            </p>
          )}

          <Link href="/blog" className={`mt-6 inline-flex min-h-[44px] items-center ${textLink}`}>
            All articles
          </Link>
        </article>

        {/* Related Posts */}
        {relatedPosts && relatedPosts.length > 0 && (
          <section className={section}>
            <div className={sectionInner}>
              <Eyebrow>Keep reading</Eyebrow>
              <h2 className={`mt-4 ${h2Class}`}>
                Related <Accent>articles.</Accent>
              </h2>
              <ul className="mt-10 grid gap-0 md:grid-cols-3 md:gap-10">
                {relatedPosts.map((related: any) => (
                  <li key={related.id} className="border-t border-hairline py-6 md:border-t-2 md:border-navy">
                    <Link href={`/blog/${related.slug}`} className="group block">
                      {related.cover_image && (
                        <div className="relative mb-4 aspect-[4/3] overflow-hidden rounded-[14px] bg-photo-empty">
                          <Image
                            src={related.cover_image}
                            alt=""
                            fill
                            sizes="(min-width: 768px) 360px, 100vw"
                            className="object-cover"
                          />
                        </div>
                      )}
                      <h3 className={`line-clamp-2 underline-offset-4 group-hover:underline ${h3Class}`}>
                        {related.title}
                      </h3>
                      {related.excerpt && (
                        <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-graphite">{related.excerpt}</p>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>

      <PageFooter />
    </div>
  )
}

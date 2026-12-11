import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { AuthHeaderServer } from '@/components/layout/auth-header-server'
import { PageFooter } from '@/components/layout/page-footer'
import { PageIntro } from '@/components/layout/page-intro'
import { Accent, bodyClass, container, h3Class, textLink } from '@/components/site/brand'

export const metadata: Metadata = {
  title: 'Blog | Propzuri - Real Estate Tips & Insights',
  description: 'Expert advice on buying, selling, and investing in real estate. Market insights, legal tips, and success stories.',
  keywords: 'real estate blog, property tips, buying guide, selling tips, market insights',
}

function formatDate(value: string | null | undefined) {
  if (!value) return null
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()

  // Get categories
  const { data: categories } = await (supabase as any)
    .from('blog_categories')
    .select('*')
    .order('name')

  // Get blog posts
  let query = (supabase as any)
    .from('blog_posts')
    .select(`
      *,
      author:profiles!author_id(full_name, avatar_url)
    `)
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(20)

  if (params.category) {
    query = query.eq('category', params.category)
  }

  const { data: posts } = await query

  const filterClass = (active: boolean) =>
    `inline-flex min-h-[44px] items-center text-[15px] underline-offset-4 transition-colors ${
      active ? 'font-semibold text-navy underline decoration-2 decoration-brand-600' : 'text-graphite hover:text-navy'
    }`

  return (
    <div className="min-h-screen bg-white text-charcoal">
      <AuthHeaderServer />

      <main>
        <PageIntro
          eyebrow="Blog"
          title={
            <>
              Propzuri <Accent>Blog</Accent>
            </>
          }
          text="Expert insights, tips, and stories from the world of commission-free real estate"
        />

        <section className="border-t border-hairline">
          <div className={`${container} py-10 md:py-14`}>
            {/* Categories */}
            {categories && categories.length > 0 && (
              <nav aria-label="Categories" className="flex flex-wrap gap-x-6 border-b border-hairline pb-2">
                <Link href="/blog" className={filterClass(!params.category)} aria-current={!params.category ? 'page' : undefined}>
                  All posts
                </Link>
                {categories.map((category: any) => (
                  <Link
                    key={category.id}
                    href={`/blog?category=${category.slug}`}
                    className={filterClass(params.category === category.slug)}
                    aria-current={params.category === category.slug ? 'page' : undefined}
                  >
                    {category.name}
                  </Link>
                ))}
              </nav>
            )}

            {/* Posts */}
            {posts && posts.length > 0 ? (
              <ul className="max-w-[960px]">
                {posts.map((post: any) => {
                  const category = categories?.find((c: any) => c.slug === post.category)
                  const date = formatDate(post.published_at)

                  return (
                    <li key={post.id} className="border-b border-hairline last:border-b-0">
                      <Link
                        href={`/blog/${post.slug}`}
                        className={`group grid gap-5 py-8 ${post.cover_image ? 'md:grid-cols-[280px_1fr] md:gap-8' : ''}`}
                      >
                        {post.cover_image && (
                          <div className="relative aspect-[4/3] overflow-hidden rounded-[14px] bg-photo-empty">
                            <Image
                              src={post.cover_image}
                              alt=""
                              fill
                              sizes="(min-width: 768px) 280px, 100vw"
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          {category && (
                            <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-brand-700">
                              {category.name}
                            </p>
                          )}
                          <h2 className="mt-2 text-[22px] font-semibold leading-snug tracking-[-0.015em] text-navy underline-offset-4 group-hover:underline md:text-[26px]">
                            {post.title}
                          </h2>
                          {post.excerpt && <p className={`mt-3 line-clamp-2 ${bodyClass}`}>{post.excerpt}</p>}
                          <p className="mt-4 text-[14px] text-graphite">
                            {post.author?.full_name || 'Propzuri Team'}
                            {date && <> · {date}</>}
                            {post.reading_time_minutes && <> · {post.reading_time_minutes} min read</>}
                          </p>
                        </div>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <div className="max-w-[560px] py-10">
                <h2 className={h3Class}>{params.category ? 'No posts in this category yet' : 'No posts yet'}</h2>
                <p className={`mt-2 ${bodyClass}`}>
                  We haven&apos;t published any articles here yet. Check back soon.
                </p>
                {params.category && (
                  <Link href="/blog" className={`mt-4 inline-flex min-h-[44px] items-center ${textLink}`}>
                    See all posts
                  </Link>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      <PageFooter />
    </div>
  )
}

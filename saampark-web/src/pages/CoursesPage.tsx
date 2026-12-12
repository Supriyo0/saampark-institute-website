import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, SlidersHorizontal } from 'lucide-react';
import { publicApi } from '../api/publicApi';
import { CourseCard } from '../components/CourseCard';
import { EmptyState, ErrorBanner, LoadingCards } from '../components/StateFeedback';
import type { ApiMeta, PublicCategory, PublicCourseListItem } from '../types/api';

type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'popular' | 'title_asc';

export function CoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [level, setLevel] = useState(searchParams.get('level') || '');
  const [sort, setSort] = useState<SortOption>(
    (searchParams.get('sort') as SortOption) || 'newest'
  );
  const [hasInstallments, setHasInstallments] = useState(
    searchParams.get('hasInstallments') === 'true'
  );
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [courses, setCourses] = useState<PublicCourseListItem[]>([]);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    publicApi
      .getCategories()
      .then((res) => setCategories(res.data))
      .catch(() => {});
  }, []);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await publicApi.getCourses({
        category: category || undefined,
        level: level || undefined,
        search: searchInput.trim() || undefined,
        hasInstallments: hasInstallments || undefined,
        sort,
        page,
        limit: 12,
      });
      setCourses(res.data);
      setMeta(res.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  }, [category, level, searchInput, hasInstallments, sort, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCourses();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchCourses]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (category) next.set('category', category);
    if (level) next.set('level', level);
    if (searchInput.trim()) next.set('search', searchInput.trim());
    if (hasInstallments) next.set('hasInstallments', 'true');
    if (sort !== 'newest') next.set('sort', sort);
    if (page > 1) next.set('page', String(page));
    setSearchParams(next, { replace: true });
  }, [category, level, searchInput, hasInstallments, sort, page, setSearchParams]);

  return (
    <div className="px-3 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="rounded-3xl glass-panel p-6 sm:p-8 space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#2E8B00]">
                Saampark Course Catalog
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2545] mt-1">
                All Published Courses
              </h1>
            </div>

            {/* Search Box */}
            <div className="relative w-full md:w-80">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setPage(1);
                }}
                placeholder="Search title, code, or topic..."
                className="w-full rounded-2xl bg-white/80 border border-white px-10 py-2.5 text-sm text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2E8B00]/40"
              />
            </div>
          </div>

          {/* Category Filter Pills (Horizontal scroll on mobile, wrap on desktop) */}
          <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-2 pt-1 -mx-1 px-1">
            <button
              type="button"
              onClick={() => {
                setCategory('');
                setPage(1);
              }}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                category === ''
                  ? 'bg-[#0B2545] text-white shadow-sm'
                  : 'glass-pill text-slate-700 hover:bg-white'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategory(cat.slug);
                  setPage(1);
                }}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  category === cat.slug
                    ? 'bg-[#0B2545] text-white shadow-sm'
                    : 'glass-pill text-slate-700 hover:bg-white'
                }`}
              >
                {cat.name} ({cat.publishedCoursesCount})
              </button>
            ))}
          </div>

          {/* Secondary Filters (Clean 2-col grid on mobile, inline bar on desktop) */}
          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 pt-3 border-t border-white/70">
            <label className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-[11px] sm:text-xs font-semibold text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <Filter className="h-3.5 w-3.5 text-[#2E8B00]" />
                Level
              </span>
              <select
                value={level}
                onChange={(e) => {
                  setLevel(e.target.value);
                  setPage(1);
                }}
                className="w-full sm:w-auto rounded-xl bg-white/85 border border-white px-2.5 py-2 sm:py-1.5 text-xs font-semibold text-[#0B2545]"
              >
                <option value="">All Levels</option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </label>

            <label className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-[11px] sm:text-xs font-semibold text-slate-700 sm:order-3">
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#0B2545]" />
                Sort
              </span>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as SortOption);
                  setPage(1);
                }}
                className="w-full sm:w-auto rounded-xl bg-white/85 border border-white px-2.5 py-2 sm:py-1.5 text-xs font-semibold text-[#0B2545]"
              >
                <option value="newest">Newest</option>
                <option value="popular">Most Popular</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="title_asc">Title: A–Z</option>
              </select>
            </label>

            <label className="col-span-2 sm:col-span-1 sm:order-2 inline-flex items-center justify-center sm:justify-start gap-2 rounded-xl bg-white/65 sm:bg-transparent border border-white/80 sm:border-0 px-3 py-2 sm:p-0 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={hasInstallments}
                onChange={(e) => {
                  setHasInstallments(e.target.checked);
                  setPage(1);
                }}
                className="rounded border-slate-300 text-[#2E8B00] focus:ring-[#2E8B00]"
              />
              Installment Plans Only
            </label>
          </div>
        </div>

        {/* Results */}
        {error ? (
          <ErrorBanner message={error} onRetry={fetchCourses} />
        ) : loading ? (
          <LoadingCards count={6} />
        ) : courses.length === 0 ? (
          <EmptyState
            title="No matching courses found"
            description="Try clearing your search or selecting a different category or level filter."
          />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>

            {meta && meta.totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-4">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-xl glass-pill px-4 py-2 text-xs font-bold text-[#0B2545] disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-xs font-semibold text-slate-700">
                  Page {meta.page} of {meta.totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-xl glass-pill px-4 py-2 text-xs font-bold text-[#0B2545] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

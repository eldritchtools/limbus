// temporarily disabled next cache and using LRUCache instead

// import { cacheLife, cacheTag } from "next/cache";

import { LRUCache } from "lru-cache";

import { getSupabase } from "./connection";
import { callRPC, paginateParams, withRetry } from "./supabaseTemplates";

const cache = new LRUCache({ max: 100, ttl: 1000 * 60 * 5 });
const longCache = new LRUCache({ max: 250, ttl: 1000 * 60 * 60 * 24 });

export async function getCached(key, loader) {
    const cached = cache.get(key);
    if (cached !== undefined) return cached;

    const value = await loader();
    cache.set(key, value);
    return value;
}

export async function getLongCached(key, fetchUpdatedAt, loader) {
    const cached = longCache.get(key);
    if (!cached) {
        const value = await loader();
        longCache.set(key, value);
        return value;
    }

    const updatedAt = await fetchUpdatedAt();
    if (cached.updated_at === updatedAt) return cached;

    const value = await loader();
    longCache.set(key, value);
    return value;
}

export async function getHomepagePosts() {
    // "use cache";

    // cacheLife({ stale: 300 });
    // cacheTag("homepage");

    const loader = async () => callRPC("get_homepage_posts_v7", { popular_limit: 5, newest_limit: 5, showcase_limit: 5, mdplans_limit: 5, collections_limit: 0 });
    return getCached("homepage", loader);
}

export async function getBuild(id) {
    // "use cache";

    // cacheLife({ stale: 300 });
    // cacheTag(`build:${id}`);

    const loader = async () => callRPC("get_build_v8", { p_build_id: id, p_for_edit: false, });
    const updatedLoader = async () => withRetry(async () => {
        const { data, error } = await getSupabase()
            .from("builds")
            .select("updated_at")
            .eq('id', id)
            .maybeSingle()

        if (error) throw error;
        return data?.updated_at ?? null;
    });

    return getLongCached(`build:${id}`, updatedLoader, loader);
}

export async function getActiveBuilds(page = 1, pageSize = null) {
    // "use cache";

    // cacheLife({ stale: 300 });
    // cacheTag("popular-builds");

    const loader = async () => callRPC("get_popular_builds_v6", paginateParams({}, page, pageSize ?? 24));
    return getCached("active-builds", loader);
}

export async function getMdPlan(id) {
    // "use cache";

    // cacheLife({ stale: 300 });
    // cacheTag(`mdplan:${id}`);

    const loader = async () => callRPC("get_md_plan_v6", { p_plan_id: id, });
    const updatedLoader = async () => withRetry(async () => {
        const { data, error } = await getSupabase()
            .from("md_plans")
            .select("updated_at")
            .eq('id', id)
            .maybeSingle()

        if (error) throw error;
        return data?.updated_at ?? null;
    });

    return getLongCached(`md-plan:${id}`, updatedLoader, loader);
}

export async function getActiveMdPlans(page = 1, pageSize = null) {
    // "use cache";

    // cacheLife({ stale: 300 });
    // cacheTag("popular-md-plans");

    const loader = async () => callRPC("search_md_plans_v6", paginateParams({ p_published: true, p_sort_by: "active" }, page, pageSize ?? 30));
    return getCached("active-md-plans", loader);
}
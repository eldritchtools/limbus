import { getSupabase } from "./connection";
import { withRetry } from "./supabaseTemplates";

export async function getSchemaAchievementsProgress(user, season) {
    return await withRetry(async () => {
        const { data, error } = await getSupabase()
            .from("schema_achievement_progress")
            .select("*")
            .eq('user_id', user.id)
            .eq('season_key', season)
            .maybeSingle()

        if (error) throw error;
        return data;
    });
}

export async function updateSchemaAchievementsProgress(user, season, userData) {
    return await withRetry(async () => {
        const { data, error } = await getSupabase()
            .from("schema_achievement_progress")
            .upsert({
                user_id: user.id,
                season_key: season,
                progress: userData.tracking,
                additional_points: userData.additionalPoints,
                updated_at: new Date()
            })

        if (error) throw error;
        return data;
    });
}

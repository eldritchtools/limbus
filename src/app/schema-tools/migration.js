export function getDefaultMigration(achievementsData) {
    return {
        season: achievementsData["__Season__"],
        tracking: {},
        additionalPoints: 0
    }
}

export function handleMigration(data, achievementsData) {
    if (!data) return getDefaultMigration(achievementsData);
    return data;
}

export function constructAchievementsData(tracking, additionalPoints, achievementsData) {
    return {
        season: achievementsData["__Season__"],
        tracking: tracking,
        additionalPoints: additionalPoints
    }
}

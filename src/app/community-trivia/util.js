import { normalizeString } from "../lib/filter";

export const TRIVIA_REPORT_REASONS = {
    "incorrect_answer": "Incorrect Answer",
    "ambiguous": "Ambiguous",
    "inappropriate": "Inappropriate",
    "duplicate": "Duplicate",
    "outdated": "Outdated",
    "other": "Other"
};

export const TRIVIA_CATEGORIES = {
    lob: { label: "Lobotomy Corporation" },
    lor: { label: "Library of Ruina" },
    lim: { label: "Limbus Company" },
    mix: { label: "Mixed", tooltip: "Requires knowledge across multiple games, other media (Leviathan, Distortion Detective), or PM in general." }
}

export const defaultSettings = {
    mode: "standard",
    rounds: 10,
    curated: true,
    categories: [...Object.keys(TRIVIA_CATEGORIES)]
};

export const defaultQuestion = {
    answerType: "short_answer",
    question: "",
    answer: "",
    otherAnswers: [],
    explanation: "",
    categories: []
};

export function remapQuestion(question) {
    return {
        id: question.id ?? question.question_id,
        answerType: question.answer_type,
        question: question.question ?? question.question_text,
        answer: question.answer,
        otherAnswers: question.other_answers,
        explanation: question.explanation,
        categories: question.categories,
        status: question.status ?? question.question_status,
        username: question.username,
        reportId: question.report_id,
        reporter: question.reporter,
        reason: question.reason,
        details: question.details,
    }
}

function levenshteinDistance(a, b) {
    if (a.length < b.length) {
        [a, b] = [b, a];
    }

    let previous = Array.from({ length: b.length + 1 }, (_, i) => i);

    for (let i = 1; i <= a.length; i++) {
        const current = [i];

        for (let j = 1; j <= b.length; j++) {
            current[j] = Math.min(
                current[j - 1] + 1,
                previous[j] + 1,
                previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
            );
        }

        previous = current;
    }

    return previous[b.length];
}

function getMaxEditDistance(answer) {
    if (answer.length <= 4) return 0;
    if (answer.length <= 8) return 1;
    return 2;
}

function tokenize(str) {
    return str.match(/[a-z]+|\d+/gi) ?? [];
}

function hasDifferentNumbers(a, b) {
    const romanRegex = /^(?=[MDCLXVI])M*(C[MD]|D?C{0,3})(X[CL]|L?X{0,3})(I[XV]|V?I{0,3})$/i;
    const arabicRegex = /^\d+$/;

    const extractNumbers = (str) => tokenize(str)
        .map(token => token.toUpperCase())
        .filter(token => arabicRegex.test(token) || romanRegex.test(token));

    const tokensA = extractNumbers(a);
    const tokensB = extractNumbers(b);

    return JSON.stringify(tokensA) !== JSON.stringify(tokensB);
}

export function checkAnswer(answer, question) {
    if (question.answerType === "multiple_choice") return answer === question.answer;

    const submitted = normalizeString(answer);
    if (!submitted) return false;

    const acceptedAnswers = [question.answer, ...(question.otherAnswers ?? [])].map(normalizeString).filter(Boolean);
    if (acceptedAnswers.some(answer => answer === submitted)) return true;

    if (/^\d+$/.test(submitted)) return false;

    return acceptedAnswers.some(answer => {
        if (hasDifferentNumbers(answer, submitted)) return false;
        if (/^\d+$/.test(answer)) return false;

        if (Math.abs(answer.length - submitted.length) > getMaxEditDistance(answer)) return false;
        return levenshteinDistance(submitted, answer) <= getMaxEditDistance(answer);
    });
}
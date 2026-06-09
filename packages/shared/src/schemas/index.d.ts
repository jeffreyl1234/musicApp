import { z } from 'zod';
export declare const moodRequestSchema: z.ZodObject<{
    mood: z.ZodString;
}, "strip", z.ZodTypeAny, {
    mood: string;
}, {
    mood: string;
}>;
export declare const savePlaylistSchema: z.ZodObject<{
    tracks: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        id: string;
    }, {
        id: string;
    }>, "many">;
    name: z.ZodString;
    mood: z.ZodString;
}, "strip", z.ZodTypeAny, {
    mood: string;
    name: string;
    tracks: {
        id: string;
    }[];
}, {
    mood: string;
    name: string;
    tracks: {
        id: string;
    }[];
}>;
export type MoodRequestInput = z.infer<typeof moodRequestSchema>;
export type SavePlaylistInput = z.infer<typeof savePlaylistSchema>;

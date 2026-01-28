// Predefined GIFs for chat reactions
export const CHAT_GIFS = [
    {
        id: 'money-rain',
        name: 'Money Rain',
        url: '/resources/chat_gifs/Scrooge_McDuck_swimming.gif',
        category: 'money',
    },
    {
        id: 'walter-white',
        name: 'I Am The One Who Splits',
        url: '/resources/chat_gifs/walter-white-breaking-bad.gif',
        category: 'remind',
    },
    {
        id: 'wheres-money',
        name: "Where's My Money",
        url: '/resources/chat_gifs/wheres-my-money.gif',
        category: 'remind',
    },
    {
        id: 'wait-no',
        name: 'Wait Wait Wait',
        url: '/resources/chat_gifs/the-punisher-wait-wait-wait-no-no-no.gif',
        category: 'reaction',
    },
] as const;

export type GifId = typeof CHAT_GIFS[number]['id'];

export function getGifById(id: string) {
    return CHAT_GIFS.find((g) => g.id === id);
}

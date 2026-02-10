export const fixEncoding = (text: string) => {
    if (!text) return text;
    try {
        return decodeURIComponent(escape(text));
    } catch {
        return text;
    }
};

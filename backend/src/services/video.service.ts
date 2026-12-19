
export const processVideoService = (videoUrl: string) => {

    let url: URL;

    try {
        url = new URL(videoUrl);
    } catch {
        throw new Error("Invalid URL");
    }

    const hostname = url.hostname.replace(/^www\./, "");

    if (hostname !== "youtube.com" &&
        hostname !== "m.youtube.com" &&
        hostname !== "youtu.be") {
        throw new Error("Please provide a valid YouTube URL");
    }

    let videoId = "";

    if (hostname === "youtu.be") {
        videoId = url.pathname.slice(1);
    } else {
        videoId = url.searchParams.get("v") || "";
    }

    if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
        throw new Error("Invalid YouTube video ID");
    }

    return {
        videoId,
        videoUrl
    };
};

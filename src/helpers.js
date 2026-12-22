export const showDate = (time) =>
  new Date(time).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export const newId = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

// A video matches when every word is somewhere in its title, channel or description
export const searchVideos = (videos, text) => {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  return videos.filter((video) => {
    const all = `${video.title} ${video.channel} ${video.description}`.toLowerCase();
    return words.every((word) => all.includes(word));
  });
};

// Takes a picture from near the start of a video file, for its thumbnail
export const takePoster = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    const finish = (done, value) => {
      clearTimeout(timer);
      URL.revokeObjectURL(url);
      video.removeAttribute("src");
      done(value);
    };
    const timer = setTimeout(
      () => finish(reject, new Error("The video took too long to open")),
      20000
    );
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.onerror = () =>
      finish(reject, new Error("This browser can't play the video"));
    video.onloadeddata = () => {
      video.currentTime = Math.min(1, (video.duration || 0) / 2);
    };
    video.onseeked = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 640;
      canvas.height = Math.round((640 * video.videoHeight) / video.videoWidth) || 360;
      canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
      finish(resolve, canvas.toDataURL("image/jpeg", 0.8));
    };
    video.src = url;
    video.load();
  });
